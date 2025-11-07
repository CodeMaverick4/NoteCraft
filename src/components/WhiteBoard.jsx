import React, { useRef, useEffect, useState } from "react";
import { signOut } from "firebase/auth";
// import { auth, getDatabase, ref, onValue } from "../firebase";
import { getDatabase, ref, onValue } from "firebase/database";
import { auth, db } from "../firebase";

import { updatePassword } from "firebase/auth";
import { useBoardStore } from "../store/boardStore";
import { useAuthStore } from "../store/authStore";
import { useBoardActions } from "../hooks/useBoardActions";
import { useUndoRedo } from "../hooks/useUndoRedo";
import DrawingCanvas from "./DrawingCanvas";
import DrawingSidebar from "./DrawingSidebar";
import ChangePasswordModal from "./ChangePasswordModal";
import { AuthToolbar } from "./AuthToolbar";
import Toolbar from "./Toolbar";
import TopControls from "./TopControls";

export default function Whiteboard({ toggleAuthModal }) {
  const { user } = useAuthStore();
  const {
    sidebarOpen,
    boardName,
    boardId,
    allBoards,
    setAllBoards,
    setCurrentBoard,
    resetOnLogout,
    tool,
    editingTextIdx,
  } = useBoardStore();

  const { hasWorkToSave, handleSaveToRealtimeDB, loadBoard, deleteBoard, renameBoard, createNewBoard, addCollaborator, removeCollaborator } = useBoardActions();
  const { handleUndo, handleRedo } = useUndoRedo();

  const [showChangePw, setShowChangePw] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);
  const [showCollaborate, setShowCollaborate] = useState(false);

  const didRestoreLocal = useRef(false);

  async function handleChangePassword(newPassword, showError) {
    setPwLoading(true);
    try {
      if (auth.currentUser) {
        await updatePassword(auth.currentUser, newPassword);
        setShowChangePw(false);
        alert("Password updated!");
      }
    } catch (err) {
      showError && showError(err.message);
    } finally {
      setPwLoading(false);
    }
  }

  async function handleLogout() {
    if (hasWorkToSave() && user && window.confirm("You have unsaved work. Save before logout?")) {
      await handleSaveToRealtimeDB();
    }
    await signOut(auth);
    resetOnLogout();
    setShowCollaborate(false);
  }

  // Restore local storage on mount
  useEffect(() => {
    if (!user && !didRestoreLocal.current) {
      const data = localStorage.getItem("whiteboard_unsaved");
      if (data) {
        try {
          const obj = JSON.parse(data);
          useBoardStore.getState().setLines(obj.lines || []);
          useBoardStore.getState().setShapes(obj.shapes || []);
          useBoardStore.getState().setTexts(obj.texts || []);
          useBoardStore.getState().setBoardName(obj.name || "");
        } catch { }
      }
      didRestoreLocal.current = true;
    }
  }, [user]);

  // Listen to all boards
  useEffect(() => {
    if (!user?.uid) return;
    const userBoardsRoot = ref(getDatabase(), "notecraft/userBoards");
    const unsubscribe = onValue(userBoardsRoot, (snap) => {
      const allBoards = [];
      snap.forEach((userSnap) => {
        userSnap.forEach((boardSnap) => {
          allBoards.push({ id: boardSnap.key, ...boardSnap.val() });
        });
      });
      console.log(allBoards);
      setAllBoards(allBoards);
    });
    return () => unsubscribe();
  }, [user, setAllBoards]);

  // Update current board
  useEffect(() => {
    if (!boardId) return;
    const realBoard = allBoards.find((b) => b.id === boardId);
    setCurrentBoard(realBoard || null);
  }, [allBoards, boardId, setCurrentBoard]);

  // Keyboard shortcuts
  useEffect(() => {
    function handleKey(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        useBoardActions().handleSave();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "z") {
        e.preventDefault();
        e.shiftKey ? handleRedo() : handleUndo();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "y") {
        e.preventDefault();
        handleRedo();
      }
      // Delete selected shape/text
      if ((e.key === "Backspace" || e.key === "Delete") && tool === "cursor" && editingTextIdx === null) {
        const { selectedShapeId, selectedTextId, shapes, texts, lines, setShapes, setTexts, recordSnapshot } =
          useBoardStore.getState();
        if (selectedShapeId !== null) {
          const newShapes = shapes.filter((_, i) => i !== selectedShapeId);
          setShapes(newShapes);
          recordSnapshot(lines, newShapes, texts);
          useBoardStore.getState().setSelectedShapeId(null);
        } else if (selectedTextId !== null) {
          const newTexts = texts.filter((_, i) => i !== selectedTextId);
          setTexts(newTexts);
          recordSnapshot(lines, shapes, newTexts);
          useBoardStore.getState().setSelectedTextId(null);
        }
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [handleUndo, handleRedo, tool, editingTextIdx]);

  // Prevent browser zoom
  useEffect(() => {
    const preventZoom = (e) => {
      if ((e.ctrlKey || e.metaKey) && (e.deltaY || e.key === "+" || e.key === "-" || e.key === "=")) {
        e.preventDefault();
      }
    };
    window.addEventListener("wheel", preventZoom, { passive: false });
    window.addEventListener("keydown", preventZoom);
    return () => {
      window.removeEventListener("wheel", preventZoom);
      window.removeEventListener("keydown", preventZoom);
    };
  }, []);

  // Board reset on logout
  useEffect(() => {
    if (!user && !didRestoreLocal.current) {
      resetOnLogout();
    }
  }, [user, resetOnLogout]);

  // Initial snapshot
  useEffect(() => {
    const { history, lines, shapes, texts, recordSnapshot } = useBoardStore.getState();
    if (history.length === 0 && (lines.length || shapes.length || texts.length)) {
      recordSnapshot(lines, shapes, texts);
    }
  }, []);

  // const ownedBoards = allBoards.filter((b) => b.owner === user?.uid);
  // const sharedBoards = allBoards.filter(
  //   (b) => b.owner !== user?.uid && b.collaborators && Array.isArray(b.collaborators) && b.collaborators.includes(user?.uid)
  // );
  console.log(allBoards)
  const ownedBoards = allBoards.filter((b) => b.owner === user?.uid);

  const sharedBoards = allBoards.filter((b) => {
    // Skip if this is your own board
    if (b.owner === user?.uid) return false;

    // Check if collaborators exists
    if (!b.collaborators) return false;

    // Handle array format
    if (Array.isArray(b.collaborators)) {
      return b.collaborators.includes(user?.uid);
    }

    // Handle object format (from Firebase)
    if (typeof b.collaborators === 'object') {
      return b.collaborators[user?.uid] === true;
    }

    return false;
  });

  return (
    <div className="relative bg-gray-100 flex flex-col w-full h-[calc(100vh-0px)] overflow-hidden">
      {sidebarOpen && (
        <DrawingSidebar
          createNewBoard={createNewBoard}
          loadBoard={loadBoard}
          deleteBoard={deleteBoard}
          renameBoard={renameBoard}
          ownedBoards={ownedBoards}
          sharedBoards={sharedBoards}
        />
      )}

      {/* <div className="absolute bottom-3 left-1/2 -translate-x-1/2 p-2 sm:p-3 shadow-lg bg-gray-300 rounded-lg min-w-[100px] sm:min-w-[120px] max-w-[calc(100vw-32px)] text-center text-xs z-10 truncate">
        <h5 className="truncate">
          {boardName && boardName.trim() !== "" ? boardName : <span>(Untitled Drawing)</span>}
        </h5>
      </div> */}
      <div className="absolute top-3 sm:bottom-3 sm:top-auto left-1/2 -translate-x-1/3 p-2 sm:p-3 shadow-lg bg-gray-300 rounded-lg min-w-[100px] sm:min-w-[120px] max-w-[calc(100vw-32px)] text-center text-xs z-10 truncate">
        <h5 className="truncate">
          {boardName && boardName.trim() !== "" ? boardName : <span>(Untitled Drawing)</span>}
        </h5>
      </div>

      <ChangePasswordModal
        open={showChangePw}
        onClose={() => setShowChangePw(false)}
        onChangePassword={handleChangePassword}
        loading={pwLoading}
      />

      <TopControls />

      <AuthToolbar
        setShowChangePw={setShowChangePw}
        currentBoard={useBoardStore.getState().currentBoard}
        boardId={boardId}
        addCollaborator={addCollaborator}
        removeCollaborator={removeCollaborator}
        handleLogout={handleLogout}
        showCollaborate={showCollaborate}
        setShowCollaborate={setShowCollaborate}
        toggleAuthModal={toggleAuthModal}
      />

      <Toolbar />
      <DrawingCanvas />
    </div>
  );
}
