import React, { useState } from "react";
import { FaUserPlus, FaCopy, FaCheck, FaTimes, FaTrash } from "react-icons/fa";

export default function CollaboratorsDropdown({
  currentBoard,
  user,
  boardId,
  addCollaborator,
  removeCollaborator,
  onClose
}) {
  const [newCollabUid, setNewCollabUid] = useState("");
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(user.uid);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const handleAddCollaborator = () => {
    if (newCollabUid.trim() && newCollabUid.trim() !== user.uid) {
      addCollaborator(boardId, newCollabUid.trim());
      setNewCollabUid("");
    }
  };

  const isOwner = currentBoard?.owner === user?.uid;

  // Helper function to handle both array and object formats
  const getCollaboratorsList = (collaborators) => {
    if (!collaborators) return [];

    // Handle array format
    if (Array.isArray(collaborators)) {
      return collaborators;
    }

    // Handle object format (from Firebase)
    if (typeof collaborators === 'object') {
      return Object.keys(collaborators).filter(uid => collaborators[uid] === true);
    }

    return [];
  };

  const collaboratorsList = getCollaboratorsList(currentBoard?.collaborators);

  return (
    <>
      {/* Mobile overlay */}
      <div
        className="fixed inset-0 bg-black bg-opacity-30 z-40 sm:hidden"
        onClick={onClose}
      />

      {/* Dropdown */}
      <div className="fixed sm:absolute top-1/2 left-1/2 sm:top-12 sm:left-auto sm:right-0 -translate-x-1/2 -translate-y-1/2 sm:translate-x-0 sm:translate-y-0 bg-white rounded-lg shadow-xl p-4 border border-gray-200 w-[90vw] max-w-[400px] sm:w-auto sm:min-w-[320px] z-50 max-h-[80vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-4 pb-3 border-b">
          <h3 className="font-semibold text-base flex items-center gap-2">
            <FaUserPlus className="text-indigo-600" />
            Collaborators
          </h3>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded transition-colors"
            aria-label="Close"
          >
            <FaTimes className="text-gray-500" />
          </button>
        </div>

        {/* Your UID Section */}
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-xs text-blue-700 font-medium mb-2">Your User ID</p>
          <div className="flex items-center justify-between gap-2">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-mono bg-white px-2 py-1 rounded border border-blue-200 truncate">
                {user.uid}
              </p>
              <p className="text-xs text-gray-600 mt-1">Share this ID with others to collaborate</p>
            </div>
            <button
              onClick={handleCopy}
              className={`flex-shrink-0 p-2 rounded transition-all ${
                copied
                  ? "bg-green-100 text-green-600"
                  : "bg-white hover:bg-gray-100 text-gray-600 border border-gray-300"
              }`}
              title="Copy to clipboard"
            >
              {copied ? <FaCheck size={16} /> : <FaCopy size={16} />}
            </button>
          </div>
        </div>

        {/* Current Collaborators List */}
        <div className="mb-4">
          <p className="text-xs text-gray-600 font-medium mb-2">
            Current Collaborators ({collaboratorsList.length})
          </p>

          {collaboratorsList.length > 0 ? (
            <div className="space-y-2 max-h-[200px] overflow-y-auto">
              {collaboratorsList.map((collabUid) => (
                <div
                  key={collabUid}
                  className="flex items-center justify-between p-2 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-semibold flex-shrink-0">
                      {collabUid === user.uid ? "You" : collabUid.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate">
                        {collabUid === user.uid ? "You" : `User ${collabUid.slice(0, 8)}...`}
                      </p>
                      <p className="text-xs text-gray-500 font-mono truncate">{collabUid}</p>
                    </div>
                  </div>

                  {isOwner && collabUid !== user.uid && collabUid !== currentBoard.owner && (
                    <button
                      onClick={() => removeCollaborator(boardId, collabUid)}
                      className="ml-2 p-1.5 text-red-600 hover:bg-red-100 rounded transition-colors"
                      title="Remove collaborator"
                    >
                      <FaTrash size={12} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-gray-400 text-sm py-4">
              <p>No collaborators yet</p>
            </div>
          )}
        </div>

        {/* Add Collaborator (Owner Only) */}
        {isOwner && (
          <div className="border-t pt-4">
            <label className="block text-xs font-medium text-gray-700 mb-2">
              Add Collaborator by User ID
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Paste User ID here"
                value={newCollabUid}
                onChange={(e) => setNewCollabUid(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleAddCollaborator();
                  }
                }}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-mono"
              />
              <button
                onClick={handleAddCollaborator}
                disabled={!newCollabUid.trim()}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700 whitespace-nowrap font-medium transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                Add
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Ask the user to copy their User ID from this dropdown and share it with you
            </p>
          </div>
        )}

        {!isOwner && (
          <div className="border-t pt-4">
            <p className="text-xs text-gray-600 text-center">
              Only the board owner can add collaborators
            </p>
          </div>
        )}
      </div>
    </>
  );
}
