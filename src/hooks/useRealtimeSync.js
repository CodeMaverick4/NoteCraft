import { useEffect, useRef, useCallback } from "react";
import { ref, onValue, update, off } from "firebase/database";
import { db } from "../firebase";
import { useBoardStore } from "../store/boardStore";
import { useAuthStore } from "../store/authStore";

export function useRealtimeSync() {
  const { user } = useAuthStore();
  const {
    boardId,
    currentBoard,
    setLines,
    setShapes,
    setTexts,
    lines,
    shapes,
    texts,
    isDrawing,
    setIsLiveMode,
  } = useBoardStore();

  const isUpdatingFromFirebase = useRef(false);
  const syncTimeoutRef = useRef(null);
  const lastSyncedState = useRef({ lines: [], shapes: [], texts: [] });
  const boardRefCache = useRef(null);

  // Memoized state comparison
  const hasStateChanged = useCallback(() => {
    return (
      JSON.stringify(lines) !== JSON.stringify(lastSyncedState.current.lines) ||
      JSON.stringify(shapes) !== JSON.stringify(lastSyncedState.current.shapes) ||
      JSON.stringify(texts) !== JSON.stringify(lastSyncedState.current.texts)
    );
  }, [lines, shapes, texts]);

  // Listen to board changes in real-time
  useEffect(() => {
    if (!boardId || !user) return;

    const ownerUid = currentBoard?.owner || user.uid;
    const boardRef = ref(db, `notecraft/userBoards/${ownerUid}/${boardId}`);
    boardRefCache.current = boardRef;

    const unsubscribe = onValue(
      boardRef,
      (snapshot) => {
        const data = snapshot.val();
        if (!data) return;

        // Only update if changes are from another user AND we're not currently drawing
        if (data.lastUpdatedBy !== user.uid && !isDrawing) {
          isUpdatingFromFirebase.current = true;

          // Batch state updates
          requestAnimationFrame(() => {
            setLines(data.lines || []);
            setShapes(data.shapes || []);
            setTexts(data.texts || []);

            lastSyncedState.current = {
              lines: data.lines || [],
              shapes: data.shapes || [],
              texts: data.texts || [],
            };

            isUpdatingFromFirebase.current = false;
          });
        }
      },
      (error) => {
        console.error("Realtime sync error:", error);
        setIsLiveMode(false);
      }
    );

    setIsLiveMode(true);

    return () => {
      off(boardRef);
      setIsLiveMode(false);
      if (syncTimeoutRef.current) {
        clearTimeout(syncTimeoutRef.current);
      }
    };
  }, [boardId, user, currentBoard, setLines, setShapes, setTexts, setIsLiveMode, isDrawing]);

  // Optimized auto-save with shorter debounce
  useEffect(() => {
    if (
      !boardId ||
      !user ||
      isUpdatingFromFirebase.current ||
      !boardRefCache.current ||
      !hasStateChanged()
    ) {
      return;
    }

    // Clear existing timeout
    if (syncTimeoutRef.current) {
      clearTimeout(syncTimeoutRef.current);
    }

    // Immediate sync while drawing, debounced otherwise
    const delay = isDrawing ? 100 : 500;

    syncTimeoutRef.current = setTimeout(() => {
      const ownerUid = currentBoard?.owner || user.uid;
      const boardRef = ref(db, `notecraft/userBoards/${ownerUid}/${boardId}`);

      update(boardRef, {
        lines,
        shapes,
        texts,
        lastUpdatedBy: user.uid,
        updatedAt: Date.now(),
      })
        .then(() => {
          lastSyncedState.current = { lines, shapes, texts };
        })
        .catch((err) => {
          console.error("Auto-save error:", err);
        });
    }, delay);

    return () => {
      if (syncTimeoutRef.current) {
        clearTimeout(syncTimeoutRef.current);
      }
    };
  }, [lines, shapes, texts, boardId, user, currentBoard, isDrawing, hasStateChanged]);

  return { isLiveMode: useBoardStore.getState().isLiveMode };
}
