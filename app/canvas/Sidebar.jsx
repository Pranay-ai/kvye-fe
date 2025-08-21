"use client";
import React from "react";
import { SquarePlus, X } from "lucide-react";

const DND_TYPE = "application/reactflow";

export const Sidebar = ({ isOpen = true, onToggle }) => {
  const onDragStart = (event) => {
    // We only pass the type; page.js will create a {title, description} note
    event.dataTransfer.setData(DND_TYPE, "note");
    event.dataTransfer.effectAllowed = "move";
  };

  if (!isOpen) return null;

  return (
    <aside className="w-64 border-l md:border-r border-gray-200 bg-white/95 backdrop-blur">
      <div className="flex items-center justify-between px-4 py-3 border-b">
        <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
          Palette
        </h2>
        <button
          onClick={onToggle}
          className="p-1 rounded hover:bg-gray-100"
          aria-label="Close palette"
          title="Close"
        >
          <X className="w-4 h-4 text-gray-500" />
        </button>
      </div>

      <div className="p-4 space-y-3">
        <div
          draggable
          onDragStart={onDragStart}
          className="flex cursor-grab items-center gap-3 rounded-lg border border-gray-200 bg-white p-3 shadow-sm transition hover:bg-gray-50 active:cursor-grabbing"
          title="Drag onto the canvas to create a note"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-50">
            <SquarePlus className="h-5 w-5 text-sky-600" />
          </div>
          <div>
            <div className="text-sm font-medium text-gray-800">Note</div>
            <div className="text-xs text-gray-500">Drag to create</div>
          </div>
        </div>

        <div className="rounded-md border border-dashed border-gray-200 bg-gray-50 p-3 text-xs text-gray-600">
          Tip: You can connect notes by dragging from the right handle to
          another note’s left handle. Cycles are disabled.
        </div>
      </div>
    </aside>
  );
};
