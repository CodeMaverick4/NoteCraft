import React, { useState } from "react";
import { FaUsers, FaLock, FaSignOutAlt, FaSignInAlt } from "react-icons/fa";
import { useAuthStore } from "../store/authStore";
import { useBoardStore } from "../store/boardStore";
import CollaboratorsDropdown from "./CollaboratorsDropdown";

export function AuthToolbar({
  setShowChangePw,
  currentBoard,
  boardId,
  addCollaborator,
  removeCollaborator,
  handleLogout,
  toggleAuthModal,
}) {
  const { user } = useAuthStore();
  const [showCollaborate, setShowCollaborate] = useState(false);

  return (
    <div className="absolute top-3 right-2 flex items-center gap-1 sm:gap-2 z-20">
      {user ? (
        <>
          {boardId && (
            <button
              onClick={() => setShowCollaborate(!showCollaborate)}
              className="flex items-center justify-center gap-2 p-2.5 rounded-lg bg-indigo-600 text-white shadow-lg hover:bg-indigo-700 transition-colors w-10 h-10 sm:w-auto sm:h-auto sm:px-4"
              title="Collaborate"
              aria-label="Collaborate"
            >
              <FaUsers className="text-base sm:text-lg flex-shrink-0" />
              <span className="hidden sm:inline whitespace-nowrap text-sm">Collaborate</span>
            </button>
          )}

          <button
            onClick={() => setShowChangePw(true)}
            className="flex items-center justify-center gap-2 p-2.5 rounded-lg bg-gray-700 text-white shadow-lg hover:bg-gray-800 transition-colors w-10 h-10 sm:w-auto sm:h-auto sm:px-4"
            title="Change Password"
            aria-label="Change Password"
          >
            <FaLock className="text-base sm:text-lg flex-shrink-0" />
            <span className="hidden sm:inline whitespace-nowrap text-sm">Password</span>
          </button>

          <button
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 p-2.5 rounded-lg bg-red-600 text-white shadow-lg hover:bg-red-700 transition-colors w-10 h-10 sm:w-auto sm:h-auto sm:px-4"
            title="Logout"
            aria-label="Logout"
          >
            <FaSignOutAlt className="text-base sm:text-lg flex-shrink-0" />
            <span className="hidden sm:inline whitespace-nowrap text-sm">Logout</span>
          </button>
        </>
      ) : (
        <button
          onClick={toggleAuthModal}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg shadow-lg hover:bg-blue-700 transition-colors text-sm"
        >
          <FaSignInAlt className="text-base flex-shrink-0" />
          <span className="whitespace-nowrap">Login / Sign Up</span>
        </button>
      )}

      {/* Collaboration Modal */}
      {showCollaborate && boardId && (
        <CollaboratorsDropdown
          currentBoard={currentBoard}
          user={user}
          boardId={boardId}
          addCollaborator={addCollaborator}
          removeCollaborator={removeCollaborator}
          onClose={() => setShowCollaborate(false)}
        />
      )}
    </div>
  );
}
