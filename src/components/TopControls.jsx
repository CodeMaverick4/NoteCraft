import React from "react";
import { CiSaveDown1 } from "react-icons/ci";
import { FaFileImport, FaFolderOpen } from "react-icons/fa";
import { useBoardStore } from "../store/boardStore";
import { useAuthStore } from "../store/authStore";
import { useBoardActions } from "../hooks/useBoardActions";

export default function TopControls() {
  const { saving, setSidebarOpen } = useBoardStore();
  const { user } = useAuthStore();
  const { handleSave, handleImport } = useBoardActions();

  return (
    <div className="absolute top-3 left-2 flex items-center gap-1 sm:gap-2 z-20">
      {user && (
        <button
          onClick={() => setSidebarOpen(true)}
          className="flex items-center justify-center gap-2 p-2.5 rounded-lg bg-blue-600 shadow-lg text-white hover:bg-blue-700 transition-colors h-10"
          title="Open Boards Sidebar"
          aria-label="Open Boards Sidebar"
        >
          <FaFolderOpen className="text-base sm:text-lg " />
          <span className="hidden sm:inline whitespace-nowrap text-sm">My Drawings</span>
        </button>
      )}

      <label
        className="flex items-center justify-center gap-2 rounded-lg bg-black shadow-lg cursor-pointer text-white hover:bg-gray-800 transition-colors h-10 px-2.5"
        title="Import Board"
        aria-label="Import Board"
      >
        <input
          type="file"
          accept=".json,application/json"
          style={{ display: "none" }}
          onChange={handleImport}
        />
        <FaFileImport className="text-base sm:text-lg " />
        <span className="hidden sm:inline whitespace-nowrap text-sm">Import</span>
      </label>

      <button
        onClick={handleSave}
        className={`h-10 flex items-center justify-center gap-2 px-2.5 rounded-lg bg-purple-600 shadow-lg cursor-pointer text-white hover:bg-purple-700 transition-colors  ${
          saving ? "opacity-60 pointer-events-none" : ""
        }`}
        title="Save Board (Ctrl+S)"
        aria-label="Save Board"
        disabled={saving}
      >
        {saving ? (
          <>
            <span className="animate-spin border-2 border-white border-t-transparent rounded-full"></span>
            <span className="hidden sm:inline whitespace-nowrap text-sm">Saving...</span>
          </>
        ) : (
          <>
            <CiSaveDown1 className="text-xl sm:text-2xl " />
            <span className="hidden sm:inline whitespace-nowrap text-sm">Save</span>
          </>
        )}
      </button>
    </div>
  );
}
