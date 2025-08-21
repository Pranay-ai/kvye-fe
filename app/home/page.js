"use client";

import React, {
  useState,
  useCallback,
  useRef,
  useEffect,
  useMemo,
} from "react";
import ReactFlow, {
  ReactFlowProvider,
  addEdge,
  useNodesState,
  useEdgesState,
  Controls,
  Background,
  MiniMap,
  useReactFlow,
} from "reactflow";
import "reactflow/dist/style.css";
import { Settings, Save, Wifi, WifiOff, Clock } from "lucide-react";

import EdgePanel from "../canvas/EdgePanel";
import {
  CanvasService,
  genTempId,
  isTempId,
  subscribeToServiceState,
} from "../canvas/canvasService";
import { wouldCreateCycle } from "../canvas/utils/graph";
import NoteNode from "../canvas/NoteNode";
import { Sidebar } from "../canvas/Sidebar";
import { SettingsPanel } from "../canvas/SettingsPannel";

// keep nodeTypes OUTSIDE the component to avoid RF warning
const nodeTypes = { note: NoteNode };

const FlowBuilderInner = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [selectedEdges, setSelectedEdges] = useState([]);
  const [showSidebar, setShowSidebar] = useState(true);
  const [showSettings, setShowSettings] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState("idle"); // snapshot button
  const [isOnline, setIsOnline] = useState(
    typeof navigator === "undefined" ? true : navigator.onLine
  );
  const [pendingOpsCount, setPendingOpsCount] = useState(0);

  // track unsaved edits for each node id (only sent on Save)
  const [unsavedById, setUnsavedById] = useState(() => new Map());

  const reactFlowWrapper = useRef(null);
  const { screenToFlowPosition } = useReactFlow();

  // reactive pending ops badge
  useEffect(() => {
    const update = () => setPendingOpsCount(CanvasService.getPendingCount());
    update();
    const unsub = subscribeToServiceState(update);
    return unsub;
  }, []);

  // online/offline indicator
  useEffect(() => {
    const on = () => setIsOnline(true);
    const off = () => setIsOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  // service lifecycle
  useEffect(() => {
    CanvasService.start();
    return () => {
      CanvasService.flush();
      CanvasService.stop();
    };
  }, []);

  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === selectedNodeId) || null,
    [nodes, selectedNodeId]
  );

  const tempStats = useMemo(
    () => ({
      tempNodes: nodes.filter((n) => isTempId(n.id)).length,
      tempEdges: edges.filter((e) => isTempId(e.id)).length,
      pendingOps: pendingOpsCount,
    }),
    [nodes, edges, pendingOpsCount]
  );

  // initial load
  useEffect(() => {
    (async () => {
      setIsLoading(true);
      try {
        const { nodes: n, edges: e } = await CanvasService.load();
        setNodes(n || []);
        setEdges(e || []);
      } catch (err) {
        console.error("Failed to load canvas:", err);
      } finally {
        setIsLoading(false);
      }
    })();
  }, [setNodes, setEdges]);

  // selection
  const onNodeClick = useCallback((evt, node) => {
    evt.stopPropagation();
    setSelectedNodeId(node.id);
    setSelectedEdges([]);
    setShowSettings(true);
    setShowSidebar(false);
  }, []);

  const onEdgeClick = useCallback((evt, edge) => {
    evt.stopPropagation();
    setSelectedEdges([edge]);
    setSelectedNodeId(null);
    setShowSettings(false);
    setShowSidebar(false);
  }, []);

  const onSelectionChange = useCallback(({ nodes: ns, edges: es }) => {
    if (es.length > 0) {
      setSelectedEdges(es);
      setSelectedNodeId(null);
      setShowSettings(false);
    } else if (ns.length > 0) {
      setSelectedNodeId(ns[0].id);
      setSelectedEdges([]);
      setShowSettings(true);
      setShowSidebar(false);
    } else {
      setSelectedNodeId(null);
      setSelectedEdges([]);
      setShowSettings(false);
    }
  }, []);

  // create deferred edges after temp->real id resolution
  const createDeferredEdges = useCallback(
    async (oldNodeId, newNodeId) => {
      const deferred = edges.filter(
        (e) =>
          (e.source === oldNodeId || e.target === oldNodeId) && isTempId(e.id)
      );
      for (const tempEdge of deferred) {
        try {
          const updated = {
            ...tempEdge,
            source: tempEdge.source === oldNodeId ? newNodeId : tempEdge.source,
            target: tempEdge.target === oldNodeId ? newNodeId : tempEdge.target,
          };
          const realEdge = await CanvasService.edgeCreate(updated);
          if (realEdge) {
            setEdges((eds) =>
              eds.map((e) =>
                e.id === tempEdge.id
                  ? { ...realEdge, style: { ...realEdge.style, opacity: 1 } }
                  : e
              )
            );
          }
        } catch (err) {
          console.error("Failed to create deferred edge:", err);
          setEdges((eds) => eds.filter((e) => e.id !== tempEdge.id));
        }
      }
    },
    [edges, setEdges]
  );

  // connect handler
  const onConnect = useCallback(
    async (params) => {
      if (wouldCreateCycle(edges, params.source, params.target)) {
        alert("Circular connections are not allowed");
        return;
      }

      const tempEdge = {
        id: genTempId("edge"),
        ...params,
        type: "smoothstep",
        animated: true,
        style: { stroke: "#3b82f6", strokeWidth: 2, opacity: 0.7 },
      };

      setEdges((eds) => addEdge(tempEdge, eds));

      try {
        const realEdge = await CanvasService.edgeCreate(tempEdge);
        if (realEdge) {
          setEdges((eds) =>
            eds.map((e) =>
              e.id === tempEdge.id
                ? { ...realEdge, style: { ...realEdge.style, opacity: 1 } }
                : e
            )
          );
        } else {
          // involves temp nodes → will be retried when nodes resolve
          console.log("Edge creation deferred");
        }
      } catch (err) {
        console.error("Failed to create edge:", err);
        setEdges((eds) => eds.filter((e) => e.id !== tempEdge.id));
        alert("Failed to create connection. Please try again.");
      }
    },
    [edges, setEdges]
  );

  // canvas click
  const onPaneClick = useCallback(() => {
    setSelectedNodeId(null);
    setSelectedEdges([]);
    setShowSettings(false);
    if (!showSidebar) setShowSidebar(true);
  }, [showSidebar]);

  // drag+drop
  const onDragOver = useCallback((e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  }, []);

  const onDrop = useCallback(
    async (e) => {
      e.preventDefault();
      let type = e.dataTransfer.getData("application/reactflow");
      if (!type) type = "note";

      const position = screenToFlowPosition({ x: e.clientX, y: e.clientY });

      const tempNode = {
        id: genTempId("node"),
        type: "note",
        position,
        data: { title: "New note", description: "" },
        draggable: true,
        style: { opacity: 0.7 },
      };

      setNodes((nds) => nds.concat(tempNode));
      setSelectedNodeId(null);
      setShowSettings(false);
      setShowSidebar(true);

      try {
        const realNode = await CanvasService.nodeCreate(tempNode);
        setNodes((nds) =>
          nds.map((n) =>
            n.id === tempNode.id ? { ...realNode, style: { opacity: 1 } } : n
          )
        );
        await createDeferredEdges(tempNode.id, realNode.id);
      } catch (err) {
        console.error("Failed to create node:", err);
        setNodes((nds) => nds.filter((n) => n.id !== tempNode.id));
        alert("Failed to create node. Please try again.");
      }
    },
    [screenToFlowPosition, setNodes, createDeferredEdges]
  );

  // LOCAL-ONLY updates while typing
  const onUpdateNodeLocal = useCallback((nodeId, patch) => {
    setNodes((nds) =>
      nds.map((n) =>
        n.id === nodeId ? { ...n, data: { ...n.data, ...patch } } : n
      )
    );
    setUnsavedById((prev) => {
      const next = new Map(prev);
      const prevPatch = next.get(nodeId) || {};
      next.set(nodeId, { ...prevPatch, ...patch });
      return next;
    });
  }, []);

  // Save button inside SettingsPanel
  const onSaveSelectedNode = useCallback(async () => {
    const nodeId = selectedNodeId;
    if (!nodeId) return;

    const patch = unsavedById.get(nodeId) || {};
    if (Object.keys(patch).length === 0) return;

    try {
      await CanvasService.nodeUpdate(nodeId, patch);
      setUnsavedById((prev) => {
        const next = new Map(prev);
        next.delete(nodeId);
        return next;
      });
      console.log("✅ Saved node", nodeId);
    } catch (err) {
      console.error("Failed to save node changes:", err);
      alert("Failed to save. Please try again.");
    }
  }, [selectedNodeId, unsavedById]);

  // delete node
  const onDeleteNode = useCallback(
    async (nodeId) => {
      setNodes((nds) => nds.filter((n) => n.id !== nodeId));
      setEdges((eds) =>
        eds.filter((e) => e.source !== nodeId && e.target !== nodeId)
      );
      if (selectedNodeId === nodeId) {
        setSelectedNodeId(null);
        setShowSettings(false);
      }
      setUnsavedById((prev) => {
        const next = new Map(prev);
        next.delete(nodeId);
        return next;
      });

      try {
        await CanvasService.nodeDelete(nodeId);
      } catch (err) {
        console.error("Failed to delete node:", err);
      }
    },
    [setNodes, setEdges, selectedNodeId]
  );

  // delete edges
  const onEdgesDelete = useCallback(
    async (edgesToDelete) => {
      const ids = new Set(edgesToDelete.map((e) => e.id));
      setEdges((eds) => eds.filter((e) => !ids.has(e.id)));
      setSelectedEdges([]);
      for (const edge of edgesToDelete) {
        try {
          await CanvasService.edgeDelete(edge.id);
        } catch (err) {
          console.error("Failed to delete edge:", err);
        }
      }
    },
    [setEdges]
  );

  // keyboard delete → edges
  const onKeyDown = useCallback(
    (event) => {
      if (["INPUT", "TEXTAREA"].includes(event.target.tagName)) return;
      if (event.key === "Delete" || event.key === "Backspace") {
        if (selectedEdges.length > 0) {
          event.preventDefault();
          onEdgesDelete(selectedEdges);
        }
      }
    },
    [selectedEdges, onEdgesDelete]
  );

  useEffect(() => {
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onKeyDown]);

  // optional "canvas snapshot" (separate from per-node save)
  const onSaveCanvasSnapshot = useCallback(async () => {
    if (saveStatus === "saving") return;
    setSaveStatus("saving");
    try {
      await CanvasService.save(nodes, edges);
      setSaveStatus("saved");
      setTimeout(() => setSaveStatus("idle"), 1500);
    } catch (err) {
      console.error("Save failed:", err);
      setSaveStatus("error");
      setTimeout(() => setSaveStatus("idle"), 2500);
      alert("Save failed. Please try again.");
    }
  }, [nodes, edges, saveStatus]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading canvas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* MAIN */}
      <div className="flex h-screen">
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <div className="bg-white border-b border-gray-200 p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <h1 className="text-2xl font-bold text-gray-800">
                  Notes Canvas
                </h1>

                {/* Status */}
                <div className="flex items-center gap-2">
                  {isOnline ? (
                    <div className="flex items-center gap-1 text-green-600 text-sm">
                      <Wifi size={16} />
                      <span>Online</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 text-red-600 text-sm">
                      <WifiOff size={16} />
                      <span>Offline</span>
                    </div>
                  )}

                  {(tempStats.tempNodes > 0 ||
                    tempStats.tempEdges > 0 ||
                    tempStats.pendingOps > 0) && (
                    <div className="flex items-center gap-1 text-orange-600 text-sm">
                      <Clock size={16} />
                      <span>
                        {tempStats.tempNodes +
                          tempStats.tempEdges +
                          tempStats.pendingOps}{" "}
                        pending
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-4">
                {!showSidebar &&
                  !showSettings &&
                  selectedEdges.length === 0 && (
                    <button
                      onClick={() => setShowSidebar(true)}
                      className="flex items-center gap-2 px-3 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <Settings size={20} />
                      <span>Nodes</span>
                    </button>
                  )}

                {/* optional snapshot */}
                <button
                  onClick={onSaveCanvasSnapshot}
                  disabled={saveStatus === "saving"}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors shadow-md ${
                    saveStatus === "saving"
                      ? "bg-gray-400 text-white cursor-not-allowed"
                      : saveStatus === "saved"
                      ? "bg-green-500 text-white"
                      : saveStatus === "error"
                      ? "bg-red-500 text-white"
                      : "bg-blue-500 text-white hover:bg-blue-600"
                  }`}
                >
                  {saveStatus === "saving" ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Save size={20} />
                      <span>
                        {saveStatus === "saved"
                          ? "Saved!"
                          : saveStatus === "error"
                          ? "Failed"
                          : "Save Canvas"}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Canvas */}
          <div className="flex-1" ref={reactFlowWrapper}>
            <ReactFlow
              nodes={nodes}
              edges={edges}
              nodeTypes={nodeTypes}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              onNodeClick={onNodeClick}
              onEdgeClick={onEdgeClick}
              onPaneClick={onPaneClick}
              onDrop={onDrop}
              onDragOver={onDragOver}
              onEdgesDelete={onEdgesDelete}
              onSelectionChange={onSelectionChange}
              onNodeDragStop={(evt, node) => {
                // positions → batch buffer, not immediate save
                CanvasService.nodeMove(node.id, node.position);
              }}
              nodesDraggable
              nodesConnectable
              elementsSelectable
              edgesFocusable
              deleteKeyCode={null} // we handle delete manually for edges
              multiSelectionKeyCode={["Meta", "Ctrl"]}
              selectNodesOnDrag={false}
              fitView
              snapToGrid
              snapGrid={[15, 15]}
              attributionPosition="top-right"
              defaultEdgeOptions={{
                type: "smoothstep",
                animated: false,
                style: { stroke: "#3b82f6", strokeWidth: 2 },
                focusable: true,
              }}
            >
              <Background variant="dots" gap={20} size={1} />
              <Controls />
              <MiniMap
                style={{ height: 120 }}
                zoomable
                pannable
                nodeColor={(n) => {
                  if (isTempId(n.id)) return "#fbbf24"; // temp nodes = yellow
                  return n.type === "note" ? "#3b82f6" : "#ff0072";
                }}
              />
            </ReactFlow>
          </div>
        </div>

        {/* Sidebar (only when nothing selected) */}
        {showSidebar && !showSettings && selectedEdges.length === 0 && (
          <Sidebar
            isOpen={showSidebar}
            onToggle={() => setShowSidebar(false)}
          />
        )}

        {/* Node Settings Panel */}
        {showSettings && selectedNode && (
          <SettingsPanel
            selectedNode={selectedNode}
            isDirty={unsavedById.has(selectedNode.id)}
            onUpdateNode={onUpdateNodeLocal} // local-only
            onSaveNode={onSaveSelectedNode} // hits backend
            onDeleteNode={onDeleteNode}
            onClose={() => {
              setShowSettings(false);
              setSelectedNodeId(null);
              setSelectedEdges([]);
              setShowSidebar(true);
            }}
          />
        )}

        {/* Edge Panel */}
        {selectedEdges.length > 0 && (
          <EdgePanel
            edges={selectedEdges}
            onDelete={onEdgesDelete}
            onClose={() => {
              setSelectedEdges([]);
              setShowSidebar(true);
            }}
          />
        )}
      </div>

      {/* status bar */}
      <div className="bg-white border-t border-gray-200 p-2">
        <div className="flex items-center justify-between text-sm text-gray-600">
          <div className="flex items-center gap-4">
            <span>Nodes: {nodes.length}</span>
            <span>Edges: {edges.length}</span>
            {tempStats.tempNodes > 0 && (
              <span className="text-orange-600">
                Temp Nodes: {tempStats.tempNodes}
              </span>
            )}
            {tempStats.tempEdges > 0 && (
              <span className="text-orange-600">
                Temp Edges: {tempStats.tempEdges}
              </span>
            )}
          </div>

          <div className="flex items-center gap-4">
            {pendingOpsCount > 0 && (
              <span className="text-blue-600">
                Pending Operations: {pendingOpsCount}
              </span>
            )}
            <span>Positions auto-saved; node edits save on button</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const Page = () => (
  <ReactFlowProvider>
    <FlowBuilderInner />
  </ReactFlowProvider>
);

export default Page;
