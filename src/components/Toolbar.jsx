import React from "react";
import { useBoardStore } from "../store/boardStore";
import { useUndoRedo } from "../hooks/useUndoRedo";

import {
  FaPencilAlt,
  FaEraser,
  FaFont,
  FaMousePointer,
  FaSquare,
  FaCircle,
  FaUndo,
  FaRedo,
  FaSearchPlus,
  FaSearchMinus,
} from "react-icons/fa";

const tools = [
  { id: "cursor", icon: FaMousePointer, label: "Select", title: "Select (V)" },
  { id: "pencil", icon: FaPencilAlt, label: "Pencil", title: "Pencil (P)" },
  { id: "eraser", icon: FaEraser, label: "Eraser", title: "Eraser (E)" },
  { id: "text", icon: FaFont, label: "Text", title: "Text (T)" },
  { id: "rectangle", icon: FaSquare, label: "Rectangle", title: "Rectangle (R)" },
  { id: "ellipse", icon: FaCircle, label: "Circle", title: "Circle (C)" },
];

export default function Toolbar() {
  const { tool, setTool, scale, setScale } = useBoardStore();
  const { handleUndo, handleRedo } = useUndoRedo();

  const handleZoomIn = () => setScale(Math.min(scale + 0.2, 3));
  const handleZoomOut = () => setScale(Math.max(scale - 0.2, 0.5));

  return (
    <div
      className="fixed bottom-3 xl:top-3 xl:bottom-auto left-1/2 -translate-x-1/2 flex flex-row items-center gap-2 sm:gap-3 bg-white px-2 sm:px-3 py-1.5 z-10 shadow-lg border border-gray-300 rounded-lg text-xs max-w-[95vw] overflow-x-auto"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center gap-1 sm:gap-2 ">
        {/* Drawing Tools */}
        <div className="flex items-center gap-0.5 sm:gap-1 bg-gray-100 rounded-md p-0.5 sm:p-1">
          {tools.map(({ id, icon: Icon, title }) => (
            <button
              key={id}
              onClick={() => setTool(id)}
              className={`p-1.5 sm:p-2 rounded transition-colors ${
                tool === id
                  ? "bg-blue-500 text-white"
                  : "hover:bg-gray-200 text-gray-700"
              }`}
              title={title}
            >
              <Icon className="w-3 h-3 sm:w-4 sm:h-4" />
            </button>
          ))}
        </div>

        {/* Divider */}
        <div className="w-px h-6 bg-gray-300 hidden sm:block" />

        {/* Undo/Redo */}
        <div className="flex items-center gap-0.5 sm:gap-1 bg-gray-100 rounded-md p-0.5 sm:p-1">
          <button
            onClick={handleUndo}
            className="p-1.5 sm:p-2 rounded hover:bg-gray-200 text-gray-700 transition-colors"
            title="Undo (Ctrl+Z)"
          >
            <FaUndo className="w-3 h-3 sm:w-4 sm:h-4" />
          </button>
          <button
            onClick={handleRedo}
            className="p-1.5 sm:p-2 rounded hover:bg-gray-200 text-gray-700 transition-colors"
            title="Redo (Ctrl+Y)"
          >
            <FaRedo className="w-3 h-3 sm:w-4 sm:h-4" />
          </button>
        </div>

        {/* Divider */}
        <div className="w-px h-6 bg-gray-300 hidden sm:block" />

        {/* Zoom Controls */}
        <div className="flex items-center gap-1 sm:gap-2 bg-gray-100 rounded-md p-0.5 sm:p-1">
          <button
            onClick={handleZoomOut}
            className="p-1.5 sm:p-2 rounded hover:bg-gray-200 text-gray-700 transition-colors"
            title="Zoom Out"
          >
            <FaSearchMinus className="w-3 h-3 sm:w-4 sm:h-4" />
          </button>
          <span className="text-[10px] sm:text-xs font-medium text-gray-700 min-w-[35px] sm:min-w-[45px] text-center">
            {Math.round(scale * 100)}%
          </span>
          <button
            onClick={handleZoomIn}
            className="p-1.5 sm:p-2 rounded hover:bg-gray-200 text-gray-700 transition-colors"
            title="Zoom In"
          >
            <FaSearchPlus className="w-3 h-3 sm:w-4 sm:h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
