"use client";

import React from "react";
import { X, Trash2, Save } from "lucide-react";
import { isTempId } from "./canvasService"; // adjust import path if different

export function SettingsPanel({
  selectedNode,
  isDirty,
  onUpdateNode, // local-only updater
  onSaveNode, // hits backend
  onDeleteNode,
  onClose,
}) {
  if (!selectedNode) return null;

  const { id, data } = selectedNode;
  const disabled = isTempId(id); // prevent saving while still temp (brief)

  return (
    <div className="w-96 bg-white border-l border-gray-200 shadow-xl flex flex-col">
      {/* Header */}
      <div className="p-4 border-b flex items-center justify-between">
        <h2 className="text-lg font-semibold">Node Settings</h2>
        <button
          onClick={onClose}
          className="p-2 rounded hover:bg-gray-100 text-gray-600"
          title="Close"
        >
          <X size={18} />
        </button>
      </div>

      {/* Body */}
      <div className="p-4 space-y-4 overflow-auto">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Title
          </label>
          <input
            className="w-full rounded border border-gray-300 p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={data?.title ?? ""}
            onChange={(e) => onUpdateNode(id, { title: e.target.value })}
            placeholder="Untitled"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          <textarea
            rows={6}
            className="w-full rounded border border-gray-300 p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={data?.description ?? ""}
            onChange={(e) => onUpdateNode(id, { description: e.target.value })}
            placeholder="Write something..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Color (optional)
          </label>
          <input
            type="text"
            className="w-full rounded border border-gray-300 p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={data?.color ?? ""}
            onChange={(e) =>
              onUpdateNode(id, { color: e.target.value || null })
            }
            placeholder="#AABBCC or any CSS color"
          />
        </div>

        {disabled && (
          <div className="text-xs text-gray-500">
            This node is still being created. You can edit now; press Save once
            it’s ready.
          </div>
        )}
        {!disabled && !isDirty && (
          <div className="text-xs text-gray-500">No unsaved changes.</div>
        )}
      </div>

      {/* Footer actions */}
      <div className="p-4 border-t flex items-center justify-between gap-2">
        <button
          onClick={() => onDeleteNode(id)}
          className="flex items-center gap-2 px-3 py-2 rounded bg-red-50 text-red-600 hover:bg-red-100"
        >
          <Trash2 size={16} />
          Delete
        </button>

        <button
          onClick={onSaveNode}
          disabled={disabled || !isDirty}
          className={`flex items-center gap-2 px-4 py-2 rounded-md ${
            disabled || !isDirty
              ? "bg-gray-300 text-white cursor-not-allowed"
              : "bg-blue-600 text-white hover:bg-blue-700"
          }`}
        >
          <Save size={16} />
          Save
        </button>
      </div>
    </div>
  );
}

export default SettingsPanel;
