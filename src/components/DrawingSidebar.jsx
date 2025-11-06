import React from 'react';
import { CiEdit } from 'react-icons/ci';
import { FaTrash } from 'react-icons/fa';

export default function DrawingSidebar({
  setSidebarOpen,
  createNewBoard,
  ownedBoards,
  sharedBoards,
  loadBoard,
  deleteBoard,
  renameBoard
}) {

  
  return (
    <div className="fixed top-0 left-0 h-full w-80 bg-white shadow-2xl border-r z-40 flex flex-col">
      <div className="p-4 border-b font-bold flex justify-between items-center">
        Boards
        <button className="text-lg px-2" onClick={() => setSidebarOpen(false)}>×</button>
      </div>
      <button
        className="m-4 px-4 py-2 bg-blue-600 text-white font-bold rounded shadow"
        onClick={createNewBoard}
      >+ New Drawing Space</button>
      <div className="p-4 border-t flex-1 overflow-auto">
        <div className="font-semibold mb-2">Your Saved Drawings</div>
        {ownedBoards.length === 0
          ? <div className="text-sm text-gray-400">No saved boards</div>
          : ownedBoards.map(b => (
            <SidebarBoard
              key={b.id}
              board={b}
              loadBoard={loadBoard}
              renameBoard={renameBoard}
              deleteBoard={deleteBoard}
            />
          ))}
        {sharedBoards && sharedBoards.length > 0 && (
          <>
            <div className="font-semibold mt-5 mb-2">Shared With You</div>
            {sharedBoards.map(b => (
              <SidebarBoard
                key={b.id}
                board={b}
                loadBoard={loadBoard}
                // Don't show rename/delete buttons for shared boards
              />
            ))}
          </>
        )}
      </div>
    </div>
  );
}

function SidebarBoard({ board, loadBoard, renameBoard, deleteBoard }) {
  return (
    <div
      className="p-2 my-1 rounded flex items-center hover:bg-gray-100 group"
    >
      <div
        className="flex-1 cursor-pointer"
        onClick={() => loadBoard(board)}
        title={board.name}
      >
        <div className="font-medium">{board.name || <span className="text-gray-400">Untitled</span>}</div>
        <div className="text-xs text-gray-500">{board.id}</div>
      </div>
      {/* Only show edit/delete for owned boards */}
      {renameBoard && (
        <button
          title="Rename"
          className="ml-2 text-xs text-blue-700 opacity-80 group-hover:opacity-100 cursor-pointer"
          onClick={() => renameBoard(board.id, board.name)}
        ><CiEdit size={20}/></button>
      )}
      {deleteBoard && (
        <button
          title="Delete"
          className="ml-1 text-xs text-red-600 opacity-80 group-hover:opacity-100 cursor-pointer"
          onClick={() => deleteBoard(board.id)}
        ><FaTrash /></button>
      )}
    </div>
  );
}
