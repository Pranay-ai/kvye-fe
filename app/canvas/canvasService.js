// app/components/canvas/canvasService.js
// Canvas service wired to backend endpoints with optimistic temp-id resolution.

import api from "@/app/api/ApiClient";

// ---------- helpers ----------
const LOG = (...a) => console.log("[CanvasService]", ...a);
const GROUP = (label) => console.groupCollapsed(`[CanvasService] ${label}`);
const END = () => console.groupEnd();
const ERROR = (...a) => console.error("[CanvasService ERROR]", ...a);

export function genTempId(prefix = "temp") {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
export function isTempId(id) {
  return typeof id === "string" && id.startsWith("temp-");
}

// Optional header to select workspace (if your guard supports it)
const WS_HEADER = "x-workspace-id";
let getWorkspaceId = () => null;
function withWsHeaders(extra = {}) {
  const wsId = getWorkspaceId?.();
  return {
    headers: {
      ...(extra.headers || {}),
      ...(wsId ? { [WS_HEADER]: wsId } : {}),
    },
    ...extra,
  };
}

// ---------- reactive state (badges) ----------
let stateChangeListeners = [];
const notifyStateChange = () => stateChangeListeners.forEach((cb) => cb());
export const subscribeToServiceState = (cb) => {
  stateChangeListeners.push(cb);
  return () =>
    (stateChangeListeners = stateChangeListeners.filter((x) => x !== cb));
};

// ---------- request queue ----------
class RequestQueue {
  constructor() {
    this.queue = [];
    this.isProcessing = false;
  }
  async add(op) {
    this.queue.push(op);
    notifyStateChange();
    this.process();
  }
  async process() {
    if (
      this.isProcessing ||
      (typeof navigator !== "undefined" && !navigator.onLine)
    )
      return;
    this.isProcessing = true;
    while (this.queue.length > 0) {
      const op = this.queue.shift();
      notifyStateChange();
      try {
        await op();
      } catch (err) {
        ERROR("Queue op failed:", err);
        // Optional: requeue with backoff here
      }
    }
    this.isProcessing = false;
    notifyStateChange();
  }
}

// ---------- buffered moves (batch positions) ----------
class MovesBuffer {
  constructor({ flushSize = 10, flushMs = 12000 } = {}) {
    this.flushSize = flushSize;
    this.flushMs = flushMs;
    this.map = new Map(); // realId -> { id, position, ts }
    this.timer = null;

    this.handleVis = this.handleVis.bind(this);
    this.handleUnload = this.handleUnload.bind(this);
  }
  start() {
    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", this.handleVis);
      window.addEventListener("beforeunload", this.handleUnload);
    }
  }
  stop() {
    if (typeof document !== "undefined") {
      document.removeEventListener("visibilitychange", this.handleVis);
      window.removeEventListener("beforeunload", this.handleUnload);
    }
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
  }
  handleVis() {
    if (document.visibilityState === "hidden") this.flush();
  }
  handleUnload() {
    this.flush();
  }
  push(realId, position) {
    this.map.set(realId, { id: realId, position, ts: Date.now() });
    notifyStateChange();
    if (this.map.size >= this.flushSize) this._schedule(0);
    else this._schedule(this.flushMs);
  }
  _schedule(delay) {
    if (this.timer) return;
    this.timer = setTimeout(() => {
      this.timer = null;
      this.flush();
    }, delay);
  }
  async flush() {
    const moves = Array.from(this.map.values());
    if (!moves.length) return;

    // Clear first to keep UI snappy
    this.map.clear();
    notifyStateChange();
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }

    GROUP(`positions.batch (${moves.length})`);
    try {
      await api.post(
        "/workspaces/me/positions/batch",
        { moves },
        withWsHeaders()
      );
      LOG("✅ positions.batch ok");
    } catch (err) {
      ERROR("positions.batch failed:", err);
      await requestQueue.add(() =>
        api.post("/workspaces/me/positions", { moves }, withWsHeaders())
      );
    } finally {
      END();
    }
  }
}

const moves = new MovesBuffer({ flushSize: 10, flushMs: 12000 });
const requestQueue = new RequestQueue();

// ---------- optimistic temp-id handling ----------
/**
 * Map tempId -> realId once backend returns.
 */
const idMap = new Map();
/**
 * While node is temp, stash edits here (title/description/color).
 * tempId -> mergedPatch
 */
const pendingEdits = new Map();
/**
 * While node is temp, stash the last known position.
 * tempId -> { x, y }
 */
const pendingMoves = new Map();

/**
 * Resolve a temp id to its real id if available.
 */
function realIdFor(id) {
  return idMap.get(id) || id;
}

/**
 * Called when backend returns the real node id after creation.
 * Flush any pending edits/moves that happened while temp.
 */
async function resolveTempNode(tempId, realId) {
  if (!isTempId(tempId)) return;

  idMap.set(tempId, realId);

  // Flush pending edits (if UI called nodeUpdate with temp id; if not, this is a no-op)
  const edit = pendingEdits.get(tempId);
  if (edit && Object.keys(edit).length > 0) {
    try {
      await api.patch(
        `/workspaces/me/nodes/${encodeURIComponent(realId)}`,
        edit,
        withWsHeaders()
      );
      LOG("✅ flushed pending edits for", realId);
    } catch (err) {
      ERROR("flush pending edits failed:", err);
      await requestQueue.add(() =>
        api.patch(
          `/workspaces/me/nodes/${encodeURIComponent(realId)}`,
          edit,
          withWsHeaders()
        )
      );
    } finally {
      pendingEdits.delete(tempId);
    }
  }

  // Flush pending move (send through buffer)
  const pos = pendingMoves.get(tempId);
  if (pos) {
    moves.push(realId, pos);
    pendingMoves.delete(tempId);
    LOG("✅ flushed pending move for", realId, pos);
  }

  notifyStateChange();
}

// ---------- mappers (API <-> ReactFlow) ----------
function mapApiNoteToNode(n) {
  return {
    id: n.id,
    type: "note",
    position: { x: Number(n.x) || 0, y: Number(n.y) || 0 },
    data: {
      title: n.title ?? "Untitled",
      description: n.description ?? "",
      color: n.color ?? null,
    },
    draggable: true,
  };
}
function mapApiLinkToEdge(l) {
  const id = l.id ?? l.e?.id;
  const source = l.sourceId ?? l.source ?? l.s?.id;
  const target = l.targetId ?? l.target ?? l.t?.id;
  return {
    id: id ?? `${source}->${target}`,
    source,
    target,
    type: "smoothstep",
    animated: false,
    style: { stroke: "#3b82f6", strokeWidth: 2 },
  };
}

// ---------- public service ----------
export const CanvasService = {
  configure(opts = {}) {
    if (typeof opts.getWorkspaceId === "function") {
      getWorkspaceId = opts.getWorkspaceId;
    }
  },

  // lifecycle
  start() {
    moves.start();
    LOG("✅ Canvas service started");
  },
  stop() {
    moves.stop();
    LOG("⏹️ Canvas service stopped");
  },
  async flush() {
    await moves.flush();
    await requestQueue.process();
    LOG("🔄 Service flushed");
  },

  // status
  isOnline() {
    return typeof navigator === "undefined" ? true : navigator.onLine;
  },
  getPendingCount() {
    return (
      moves.map.size +
      requestQueue.queue.length +
      pendingEdits.size +
      pendingMoves.size
    );
  },
  getStats() {
    return {
      pendingMoves: moves.map.size + pendingMoves.size,
      queuedRequests: requestQueue.queue.length,
      pendingEdits: pendingEdits.size,
      isOnline: this.isOnline(),
    };
  },

  // load full canvas
  async load() {
    try {
      const { data } = await api.get("/workspaces/me/canvas", withWsHeaders());
      const notes = data?.nodes || data?.notes || [];
      const links = data?.edges || data?.links || [];
      const nodes = notes.map(mapApiNoteToNode);
      const edges = links.map(mapApiLinkToEdge);
      LOG(`✅ load → ${nodes.length} nodes, ${edges.length} edges`);
      return { nodes, edges };
    } catch (err) {
      ERROR("load failed:", err);
      return { nodes: [], edges: [] };
    }
  },

  // optional snapshot (noop unless you add an endpoint)
  async save(nodes, edges) {
    GROUP("save snapshot");
    try {
      const realNodes = nodes
        .filter((n) => !isTempId(n.id))
        .map((n) => ({
          id: n.id,
          title: n.data?.title ?? "Untitled",
          description: n.data?.description ?? "",
          color: n.data?.color ?? null,
          x: n.position?.x ?? 0,
          y: n.position?.y ?? 0,
        }));
      const realEdges = edges
        .filter((e) => !isTempId(e.id))
        .map((e) => ({
          id: e.id,
          sourceId: realIdFor(e.source),
          targetId: realIdFor(e.target),
        }));

      // If you add POST /workspaces/me/canvas/snapshot, call it here.
      LOG(
        "✅ snapshot (noop or posted) — nodes:",
        realNodes.length,
        "edges:",
        realEdges.length
      );
      END();
      return true;
    } catch (err) {
      ERROR("save snapshot failed:", err);
      END();
      throw err;
    }
  },

  // -------- Nodes --------

  /**
   * Create a node on the backend from a temp node (optimistic UI already added it).
   * Automatically resolves temp->real and flushes queued edits/moves.
   */
  async nodeCreate(tempNode) {
    const payload = {
      title: tempNode.data?.title ?? "New note",
      description: tempNode.data?.description ?? "",
      color: tempNode.data?.color ?? null,
      x: Number(tempNode.position?.x ?? 0),
      y: Number(tempNode.position?.y ?? 0),
    };

    const { data } = await api.post(
      "/workspaces/me/nodes",
      payload,
      withWsHeaders()
    );
    const real = mapApiNoteToNode(data?.note ?? data);

    await resolveTempNode(tempNode.id, real.id);
    return real;
  },

  /**
   * Update a node. If id is temp, queue the patch until real id is known.
   */
  async nodeUpdate(id, patch) {
    if (isTempId(id)) {
      const prev = pendingEdits.get(id) || {};
      pendingEdits.set(id, { ...prev, ...patch });
      notifyStateChange();
      LOG("queued node.update for temp:", id, patch);
      return; // pretend success; will flush on resolve
    }

    // Only send editable fields (positions go via batch)
    const payload = {
      ...(patch.title !== undefined ? { title: patch.title } : {}),
      ...(patch.description !== undefined
        ? { description: patch.description }
        : {}),
      ...(patch.color !== undefined ? { color: patch.color } : {}),
    };
    if (Object.keys(payload).length === 0) return;

    try {
      await api.patch(
        `/workspaces/me/nodes/${encodeURIComponent(id)}`,
        payload,
        withWsHeaders()
      );
      LOG("✅ node.update ok:", id);
    } catch (err) {
      ERROR("node.update failed:", err);
      await requestQueue.add(() =>
        api.patch(
          `/workspaces/me/nodes/${encodeURIComponent(id)}`,
          payload,
          withWsHeaders()
        )
      );
      throw err;
    }
  },

  async nodeDelete(id) {
    // Clear any temp queues
    if (isTempId(id)) {
      pendingEdits.delete(id);
      pendingMoves.delete(id);
      LOG("⏭️ skip delete for temp node (cleared queues):", id);
      notifyStateChange();
      return;
    }
    try {
      await api.delete(
        `/workspaces/me/nodes/${encodeURIComponent(id)}`,
        withWsHeaders()
      );
      LOG("✅ node.delete ok:", id);
    } catch (err) {
      ERROR("node.delete failed:", err);
      await requestQueue.add(() =>
        api.delete(
          `/workspaces/me/nodes/${encodeURIComponent(id)}`,
          withWsHeaders()
        )
      );
      throw err;
    }
  },

  /**
   * Node move: if id is temp, store last position; if real, buffer for batching.
   */
  nodeMove(id, position) {
    if (isTempId(id)) {
      pendingMoves.set(id, { x: position?.x ?? 0, y: position?.y ?? 0 });
      notifyStateChange();
      LOG("queued move for temp:", id, position);
      return;
    }
    moves.push(id, { x: position?.x ?? 0, y: position?.y ?? 0 });
  },

  // -------- Links --------

  /**
   * Create link; if either endpoint is still temp and we don't know real id yet,
   * return null so the UI keeps it optimistic until resolution.
   * If temp has already been resolved, translate before calling backend.
   */
  async edgeCreate(tempEdge) {
    LOG("edge.create (optimistic):", tempEdge.id);
    const source = realIdFor(tempEdge.source);
    const target = realIdFor(tempEdge.target);

    if (isTempId(source) || isTempId(target)) {
      LOG("⏭️ defer edge (temp endpoints remain)", { source, target });
      return null;
    }

    const payload = { sourceId: source, targetId: target };
    try {
      const { data } = await api.post(
        "/workspaces/me/links",
        payload,
        withWsHeaders()
      );
      const realEdge = mapApiLinkToEdge(data?.link ?? data);
      LOG("✅ edge.create →", realEdge.id);
      return realEdge;
    } catch (err) {
      ERROR("edge.create failed:", err);
      throw err;
    }
  },

  async edgeDelete(edgeId) {
    if (isTempId(edgeId)) {
      LOG("⏭️ skip delete for temp edge:", edgeId);
      return;
    }
    try {
      await api.delete(
        `/workspaces/me/links/${encodeURIComponent(edgeId)}`,
        withWsHeaders()
      );
      LOG("✅ edge.delete ok:", edgeId);
    } catch (err) {
      ERROR("edge.delete failed:", err);
      await requestQueue.add(() =>
        api.delete(
          `/workspaces/me/links/${encodeURIComponent(edgeId)}`,
          withWsHeaders()
        )
      );
      throw err;
    }
  },
};
