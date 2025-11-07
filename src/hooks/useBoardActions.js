import { getDatabase, ref, set, get, update, remove } from "firebase/database";
import { useBoardStore } from "../store/boardStore";
import { useAuthStore } from "../store/authStore";

export function useBoardActions() {
  const {
    lines,
    shapes,
    texts,
    boardId,
    boardName,
    currentBoard,
    setBoardId,
    setBoardName,
    setLines,
    setShapes,
    setTexts,
    setSidebarOpen,
    setCurrentBoard,
    setSaving,
    recordSnapshot,
  } = useBoardStore();

  const { user } = useAuthStore();

  const hasWorkToSave = () => {
    return (lines && lines.length > 0) || (shapes && shapes.length > 0) || (texts && texts.length > 0);
  };

  const handleSave = async () => {
    if (!user) {
      const localData = {
        lines,
        shapes,
        texts,
        name: boardName || "(Untitled Drawing)",
        updatedAt: Date.now(),
      };
      localStorage.setItem("whiteboard_unsaved", JSON.stringify(localData));
      alert("Drawing saved locally!");
      return;
    }
    await handleSaveToRealtimeDB();
  };

  const handleSaveToRealtimeDB = async () => {
  let id = boardId;
  let name = boardName;

  if (!id) {
    id = window.crypto?.randomUUID?.() || Math.random().toString(36).slice(2, 10);
    setBoardId(id);
  }
  if (!name) {
    name = prompt("Enter a name for this board:");
    if (!name) return;
    setBoardName(name);
  }

  const ownerUid = currentBoard?.owner || user.uid;

  // Convert collaborators array to object format for Firebase
  const collaboratorsObj = {};
  const collabArray = currentBoard?.collaborators || [user.uid];
  collabArray.forEach(uid => {
    collaboratorsObj[uid] = true;
  });

  const boardData = {
    lines,
    shapes,
    texts,
    updatedAt: Date.now(),
    owner: currentBoard?.owner || user.uid,
    collaborators: collaboratorsObj,
    name,
  };

  setSaving(true);
  try {
    // Save to the owner's userBoards path
    await set(ref(getDatabase(), `notecraft/userBoards/${ownerUid}/${id}`), boardData);
    localStorage.removeItem("whiteboard_unsaved");
    setTimeout(() => setSaving(false), 400);
    alert(`Board saved!`);
  } catch (err) {
    setSaving(false);
    console.error("Save error:", err);
    alert("Error saving: " + err.message);
  }
};


  const loadBoard = (board) => {
    setLines(board.lines || []);
    setShapes(board.shapes || []);
    setTexts(board.texts || []);
    setBoardId(board.id);
    setBoardName(board.name);
    setSidebarOpen(false);
    setCurrentBoard(board);
  };

  const deleteBoard = (idToDelete) => {
    if (!user?.uid || !window.confirm("Delete this board?")) return;
    remove(ref(getDatabase(), `notecraft/userBoards/${user.uid}/${idToDelete}`))
      .then(() => {
        if (boardId === idToDelete) {
          setLines([]);
          setShapes([]);
          setTexts([]);
          setBoardId(null);
          setBoardName("");
        }
      })
      .catch((err) => alert("Delete failed: " + err.message));
  };

  const renameBoard = (boardId, oldName) => {
    if (!user?.uid) return;
    const newName = window.prompt("Enter new name", oldName || "");
    if (newName && newName.trim() !== "") {
      update(ref(getDatabase(), `notecraft/userBoards/${user.uid}/${boardId}`), { name: newName });
      setBoardName(newName);
    }
  };

  const createNewBoard = () => {
    setLines([]);
    setShapes([]);
    setTexts([]);
    setBoardId(null);
    setBoardName("");
    setSidebarOpen(false);
    setCurrentBoard(null);
  };

  const handleImport = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const obj = JSON.parse(e.target.result);
        if (
          typeof obj === "object" &&
          Array.isArray(obj.lines) &&
          Array.isArray(obj.shapes) &&
          Array.isArray(obj.texts)
        ) {
          setLines(obj.lines);
          setShapes(obj.shapes);
          setTexts(obj.texts);
          recordSnapshot(obj.lines, obj.shapes, obj.texts);
        } else {
          alert("Invalid file format!");
        }
      } catch {
        alert("Failed to import: invalid JSON.");
      }
    };
    reader.readAsText(file);
  };

  const addCollaborator = async (boardId, collaboratorUid) => {
    const boardRef = ref(getDatabase(), `notecraft/userBoards/${user.uid}/${boardId}`);
    const snap = await get(boardRef);
    const board = snap.val();
    if (!board) return;
    
    // Add to collaborators object
    const updates = {};
    updates[`collaborators/${collaboratorUid}`] = true;
    
    await update(boardRef, updates);
  };

  const removeCollaborator = async (boardId, collaboratorUid) => {
    const boardRef = ref(getDatabase(), `notecraft/userBoards/${user.uid}/${boardId}`);
    
    // Remove from collaborators object
    await update(boardRef, {
      [`collaborators/${collaboratorUid}`]: null
    });
  };

  return {
    hasWorkToSave,
    handleSave,
    handleSaveToRealtimeDB,
    loadBoard,
    deleteBoard,
    renameBoard,
    createNewBoard,
    handleImport,
    addCollaborator,
    removeCollaborator,
  };
}
