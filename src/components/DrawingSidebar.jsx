import React from 'react';
import { CiEdit } from 'react-icons/ci';
import { FaTrash, FaTimes } from 'react-icons/fa';
import { useBoardStore } from '../store/boardStore';

export default function DrawingSidebar({
  createNewBoard,
  ownedBoards,
  sharedBoards,
  loadBoard,
  deleteBoard,
  renameBoard
}) {
  const { setSidebarOpen } = useBoardStore();

  return (
    <>
      {/* Overlay for mobile */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 z-30 md:hidden"
        onClick={() => setSidebarOpen(false)}
      />

      {/* Sidebar */}
      <div className="fixed top-0 left-0 h-full w-full sm:w-80 md:w-96 bg-white shadow-2xl border-r z-40 flex flex-col">
        {/* Header */}
        <div className="p-3 sm:p-4 border-b font-bold flex justify-between items-center bg-gradient-to-r from-blue-600 to-blue-700 text-white">
          <h2 className="text-base sm:text-lg">My Boards</h2>
          <button 
            className="text-2xl sm:text-3xl px-2 hover:bg-white hover:bg-opacity-20 rounded transition-colors"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <FaTimes />
          </button>
        </div>

        {/* New Drawing Button */}
        <div className="p-3 sm:p-4 border-b bg-gray-50">
          <button
            className="w-full px-3 sm:px-4 py-2 sm:py-2.5 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition-colors text-sm sm:text-base flex items-center justify-center gap-2"
            onClick={() => {
              createNewBoard();
              setSidebarOpen(false);
            }}
          >
            <span className="text-lg">+</span>
            <span>New Drawing Space</span>
          </button>
        </div>

        {/* Boards List */}
        <div className="flex-1 overflow-y-auto">
          {/* Your Saved Drawings */}
          <div className="p-3 sm:p-4">
            <div className="font-semibold text-sm sm:text-base mb-3 text-gray-700 flex items-center gap-2">
              <span className="text-lg">📁</span>
              Your Saved Drawings
              <span className="text-xs font-normal text-gray-500">({ownedBoards.length})</span>
            </div>
            
            {ownedBoards.length === 0 ? (
              <div className="text-xs sm:text-sm text-gray-400 text-center py-8 px-4">
                <div className="text-4xl mb-2">📋</div>
                <p>No saved boards yet</p>
                <p className="text-xs mt-1">Create your first drawing!</p>
              </div>
            ) : (
              <div className="space-y-1">
                {ownedBoards.map(b => (
                  <SidebarBoard
                    key={b.id}
                    board={b}
                    loadBoard={loadBoard}
                    renameBoard={renameBoard}
                    deleteBoard={deleteBoard}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Shared With You */}
          {sharedBoards && sharedBoards.length > 0 && (
            <div className="p-3 sm:p-4 border-t">
              <div className="font-semibold text-sm sm:text-base mb-3 text-gray-700 flex items-center gap-2">
                <span className="text-lg">👥</span>
                Shared With You
                <span className="text-xs font-normal text-gray-500">({sharedBoards.length})</span>
              </div>
              
              <div className="space-y-1">
                {sharedBoards.map(b => (
                  <SidebarBoard
                    key={b.id}
                    board={b}
                    loadBoard={loadBoard}
                    // Don't show rename/delete buttons for shared boards
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer (optional - shows storage info) */}
        <div className="p-3 sm:p-4 border-t bg-gray-50 text-xs text-gray-500 text-center">
          Total Boards: {ownedBoards.length + (sharedBoards?.length || 0)}
        </div>
      </div>
    </>
  );
}

function SidebarBoard({ board, loadBoard, renameBoard, deleteBoard }) {
  const { setSidebarOpen } = useBoardStore();

  const handleLoadBoard = () => {
    loadBoard(board);
    // Close sidebar on mobile after loading
    if (window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  };

  return (
    <div className="p-2 sm:p-3 my-1 rounded-lg flex items-center hover:bg-blue-50 group transition-colors border border-transparent hover:border-blue-200">
      <div
        className="flex-1 cursor-pointer min-w-0"
        onClick={handleLoadBoard}
        title={board.name}
      >
        <div className="font-medium text-sm sm:text-base truncate">
          {board.name || <span className="text-gray-400 italic">Untitled Drawing</span>}
        </div>
        <div className="text-[10px] sm:text-xs text-gray-400 truncate mt-0.5">
          ID: {board.id.slice(0, 8)}...
        </div>
        {board.updatedAt && (
          <div className="text-[10px] text-gray-400 mt-0.5">
            {new Date(board.updatedAt).toLocaleDateString('en-US', { 
              month: 'short', 
              day: 'numeric',
              year: 'numeric'
            })}
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-1 sm:gap-2 ml-2 flex-shrink-0">
        {/* Only show edit/delete for owned boards */}
        {renameBoard && (
          <button
            title="Rename board"
            className="p-1.5 sm:p-2 text-blue-600 hover:bg-blue-100 rounded transition-colors opacity-70 group-hover:opacity-100"
            onClick={(e) => {
              e.stopPropagation();
              renameBoard(board.id, board.name);
            }}
          >
            <CiEdit size={18} className="sm:w-5 sm:h-5" />
          </button>
        )}
        {deleteBoard && (
          <button
            title="Delete board"
            className="p-1.5 sm:p-2 text-red-600 hover:bg-red-100 rounded transition-colors opacity-70 group-hover:opacity-100"
            onClick={(e) => {
              e.stopPropagation();
              deleteBoard(board.id);
            }}
          >
            <FaTrash size={14} className="sm:w-4 sm:h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
