"use client";

import React from "react";
import { X, Trash2, Link2 } from "lucide-react";

export default function EdgePanel({ edges, onDelete, onClose }) {
  const count = edges?.length || 0;
  return (
    <div className="w-80 bg-white border-l border-gray-200 shadow-xl flex flex-col">
      <div className="p-4 border-b flex items-center justify-between">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Link2 size={18} /> {count} {count === 1 ? "Edge" : "Edges"}
        </h2>
        <button
          onClick={onClose}
          className="p-2 rounded hover:bg-gray-100 text-gray-600"
          title="Close"
        >
          <X size={18} />
        </button>
      </div>

      <div className="p-3 text-xs text-gray-600 border-b">
        Tip: Press <kbd className="px-1 py-0.5 bg-gray-100 rounded">⌫</kbd> /{" "}
        <kbd className="px-1 py-0.5 bg-gray-100 rounded">Delete</kbd> to delete
        selected edges, or use the button below.
      </div>

      <div className="p-3 flex-1 overflow-auto">
        {edges.map((e) => (
          <div
            key={e.id}
            className="border rounded p-2 mb-2 text-sm text-gray-700"
          >
            <div className="font-medium break-all">{e.id}</div>
            <div className="text-gray-500">
              {e.source} → {e.target}
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 border-t">
        <button
          onClick={() => onDelete(edges)}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded bg-red-50 text-red-600 hover:bg-red-100"
        >
          <Trash2 size={16} />
          Delete {count} {count === 1 ? "edge" : "edges"}
        </button>
      </div>
    </div>
  );
}
