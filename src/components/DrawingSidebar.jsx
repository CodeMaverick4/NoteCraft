import React from 'react';
import { CiEdit } from 'react-icons/ci';
import { FaTrash } from 'react-icons/fa';

export default function DrawingSidebar({ setSidebarOpen, createNewBoard, savedBoards, loadBoard ,deleteBoard,renameBoard}) {
  console.log(savedBoards)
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
        {savedBoards.length === 0
          ? <div className="text-sm text-gray-400">No saved boards</div>
          : savedBoards.map(b => (
            <div
              key={b.id}
              className="p-2 my-1 rounded flex items-center hover:bg-gray-100 group"
            >
              <div
                className="flex-1 cursor-pointer"
                onClick={() => loadBoard(b)}
                title={b.name}
              >
                <div className="font-medium">{b.name || <span className="text-gray-400">Untitled</span>}</div>
                <div className="text-xs text-gray-500">{b.id}</div>
              </div>
              <button
                title="Rename"
                className="ml-2 text-xs text-blue-700 opacity-80 group-hover:opacity-100 cursor-pointer"
                onClick={() => renameBoard(b.id, b.name)}
              ><CiEdit size={20}/></button>
              <button
                title="Delete"
                className="ml-1 text-xs text-red-600 opacity-80 group-hover:opacity-100 cursor-pointer"
                onClick={(e) => deleteBoard(b.id)}
              ><FaTrash /></button>
            </div>
          ))}
      </div>
    </div>
  );
}
