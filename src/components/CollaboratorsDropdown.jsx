import React, { useState } from "react";
import {
  getDatabase, ref, query, orderByChild, startAt, endAt, limitToFirst, get
} from "firebase/database";

export default function CollaboratorsDropdown({
  currentBoard,
  user,
  boardId,
  addCollaborator,
  removeCollaborator,
  onClose
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loadingSearch, setLoadingSearch] = useState(false);

  // Search users as you type (no UID shown)
  async function handleSearch(e) {
    const name = e.target.value;
    setSearchTerm(name);
    if (name.length < 2) {
      setSearchResults([]);
      return;
    }
    setLoadingSearch(true);
    const db = getDatabase();
    const usersRef = ref(db, "notecraft/users");
    const usersQuery = query(
      usersRef,
      orderByChild("displayName"),
      startAt(name),
      endAt(name + "\uf8ff"),
      limitToFirst(7)
    );
    const snap = await get(usersQuery);
    const result = [];
    snap.forEach(child => {
      const userData = { uid: child.key, ...child.val() };
      // Ignore self, ignore anyone already a collaborator
      if (
        userData.uid !== user.uid &&
        (!currentBoard.collaborators || !currentBoard.collaborators.includes(userData.uid))
      ) {
        result.push(userData);
      }
    });
    setSearchResults(result);
    setLoadingSearch(false);
  }

  if (!currentBoard || !boardId) return null;

  return (
    <div className="absolute top-16 right-4 z-50 bg-white border rounded-lg shadow-lg p-4 min-w-[280px]">
      <div className="flex justify-between items-center">
        <span className="font-bold mb-1">Collaborators</span>
        <button onClick={onClose} className="text-lg px-2 -mt-2 -mr-2">&times;</button>
      </div>

      {/* List of Collaborators */}
      <div className="mb-3">
        <div className="text-xs text-gray-500 mb-2">Current Collaborators:</div>
        {currentBoard.collaborators && currentBoard.collaborators.length > 0 ? (
          currentBoard.collaborators.map(collabUid => (
            <CollaboratorEntry
              key={collabUid}
              collabUid={collabUid}
              currentUser={user}
              canRemove={currentBoard.owner === user.uid && collabUid !== user.uid}
              removeCollaborator={() => removeCollaborator(boardId, collabUid)}
            />
          ))
        ) : (
          <div className="text-gray-400 text-xs py-1">No collaborators yet.</div>
        )}
      </div>

      {/* Add Collaborator, Only shown for owner */}
      {currentBoard.owner === user.uid && (
        <div>
          <input
            type="text"
            value={searchTerm}
            onChange={handleSearch}
            placeholder="Search users by name"
            className="border px-2 py-1 rounded w-full"
          />
          {loadingSearch && <div className="text-xs mt-1 text-blue-500">Searching...</div>}
          {searchResults.length > 0 && (
            <div className="mt-2 rounded border bg-gray-50 divide-y">
              {searchResults.map(u => (
                <div
                  key={u.uid}
                  className="flex items-center justify-between py-1 px-2"
                >
                  <div>
                    <span className="font-semibold">{u.displayName}</span>
                    <span className="ml-2 text-xs text-gray-500">({u.email})</span>
                  </div>
                  <button
                    className="bg-blue-600 text-white px-2 py-1 rounded text-xs ml-2"
                    onClick={() => {
                      addCollaborator(boardId, u.uid);
                      setSearchTerm('');
                      setSearchResults([]);
                    }}
                  >
                    Add
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Loads and displays user info for a collaborator in the list
function CollaboratorEntry({ collabUid, currentUser, canRemove, removeCollaborator }) {
  const [profile, setProfile] = useState(null);

  React.useEffect(() => {
    if (collabUid === currentUser.uid) {
      setProfile({ displayName: "You", email: currentUser.email });
      return;
    }
    const db = getDatabase();
    get(ref(db, `notecraft/users/${collabUid}`)).then(snap => {
      if (snap.exists()) setProfile(snap.val());
      else setProfile({ displayName: "Unknown", email: "" });
    });
  }, [collabUid, currentUser]);

  return (
    <div className="flex items-center justify-between py-1">
      <span>
        {profile ? (
          <>
            <span className="font-semibold">{profile.displayName}</span>
            {profile.email && <span className="ml-2 text-xs text-gray-400">({profile.email})</span>}
          </>
        ) : (
          <span className="italic text-gray-400">Loading...</span>
        )}
      </span>
      {canRemove && (
        <button
          className="text-xs text-red-500 ml-2"
          onClick={removeCollaborator}
        >
          Remove
        </button>
      )}
    </div>
  );
}
