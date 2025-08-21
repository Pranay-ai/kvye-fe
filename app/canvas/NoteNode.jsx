"use client";
import React from "react";
import { Handle, Position } from "reactflow";

export default function NoteNode({ data, selected }) {
  return (
    <div
      className={[
        "w-[220px] rounded-xl border bg-white shadow-sm",
        selected ? "border-sky-400 ring-2 ring-sky-200" : "border-slate-200",
      ].join(" ")}
    >
      <div className="px-3 py-2 border-b bg-sky-50 rounded-t-xl">
        <div className="text-sm font-semibold text-slate-800 truncate">
          {data.title || "Untitled note"}
        </div>
      </div>

      {data.description ? (
        <div className="px-3 py-2 text-xs text-slate-600 whitespace-pre-wrap">
          {data.description}
        </div>
      ) : (
        <div className="px-3 py-2 text-xs text-slate-600 whitespace-pre-wrap">
          Provide a description to help others understand this note.
        </div>
      )}

      <Handle
        type="target"
        position={Position.Left}
        className="!bg-slate-400"
      />
      <Handle type="source" position={Position.Right} className="!bg-sky-500" />
    </div>
  );
}
