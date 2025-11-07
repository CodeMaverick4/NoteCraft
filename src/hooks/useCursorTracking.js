import { useEffect, useRef, useCallback } from "react";
import { ref, onValue, set, remove, off } from "firebase/database";
import { db } from "../firebase";
import { useBoardStore } from "../store/boardStore";
import { useAuthStore } from "../store/authStore";

const CURSOR_COLORS = [
  "#FF6B6B", "#4ECDC4", "#45B7D1", "#FFA07A", "#98D8C8",
  "#F7DC6F", "#BB8FCE", "#85C1E2", "#F8B739", "#52B788"
];

const CURSOR_UPDATE_THROTTLE = 100; // Increased from 50ms
const CURSOR_STALE_TIMEOUT = 10000; // 10 seconds
const CURSOR_CLEANUP_INTERVAL = 5000; // Check every 5 seconds

export function useCursorTracking(stageRef) {
  const { user } = useAuthStore();
  const {
    boardId,
    currentBoard,
    tool,
    scale,
    setCollaboratorCursors,
  } = useBoardStore();

  const lastCursorUpdate = useRef(0);
  const userColor = useRef(CURSOR_COLORS[Math.floor(Math.random() * CURSOR_COLORS.length)]);
  const myCursorRefCache = useRef(null);
  const cursorsUnsubscribe = useRef(null);
  const cleanupInterval = useRef(null);
  const isUnmounting = useRef(false);

  // Memoized cursor update function
  const updateCursor = useCallback(
    (x, y) => {
      const now = Date.now();
      if (now - lastCursorUpdate.current < CURSOR_UPDATE_THROTTLE) {
        return;
      }

      lastCursorUpdate.current = now;

      if (myCursorRefCache.current && !isUnmounting.current) {
        set(myCursorRefCache.current, {
          x,
          y,
          name: user.email?.split("@")[0] || user.displayName || "Anonymous",
          color: userColor.current,
          tool,
          timestamp: now,
        }).catch((err) => {
          if (!isUnmounting.current) {
            console.error("Cursor update error:", err);
          }
        });
      }
    },
    [user, tool]
  );

  // Listen to other users' cursors (optimized)
  useEffect(() => {
    if (!boardId || !user) return;

    const ownerUid = currentBoard?.owner || user.uid;
    const cursorsRef = ref(db, `notecraft/cursors/${ownerUid}/${boardId}`);

    cursorsUnsubscribe.current = onValue(
      cursorsRef,
      (snapshot) => {
        const cursors = snapshot.val() || {};

        // Filter out own cursor and stale cursors
        const now = Date.now();
        const otherCursors = Object.entries(cursors).reduce((acc, [userId, data]) => {
          if (userId !== user.uid && now - data.timestamp < CURSOR_STALE_TIMEOUT) {
            acc[userId] = data;
          }
          return acc;
        }, {});

        setCollaboratorCursors(otherCursors);
      },
      (error) => {
        console.error("Cursor tracking error:", error);
      }
    );

    return () => {
      if (cursorsUnsubscribe.current) {
        off(cursorsRef);
        cursorsUnsubscribe.current = null;
      }
    };
  }, [boardId, user, currentBoard, setCollaboratorCursors]);

  // Track mouse movement (optimized)
  useEffect(() => {
    if (!boardId || !user || !stageRef.current) return;

    const stage = stageRef.current;
    const ownerUid = currentBoard?.owner || user.uid;
    const myCursorRef = ref(db, `notecraft/cursors/${ownerUid}/${boardId}/${user.uid}`);
    myCursorRefCache.current = myCursorRef;

    let rafId = null;
    let lastPos = { x: 0, y: 0 };

    const handleMouseMove = (e) => {
      const pos = stage.getPointerPosition();
      if (!pos) return;

      const scaledX = pos.x / scale;
      const scaledY = pos.y / scale;

      // Use RAF for smooth updates
      if (rafId) {
        cancelAnimationFrame(rafId);
      }

      rafId = requestAnimationFrame(() => {
        if (Math.abs(scaledX - lastPos.x) > 5 || Math.abs(scaledY - lastPos.y) > 5) {
          lastPos = { x: scaledX, y: scaledY };
          updateCursor(scaledX, scaledY);
        }
      });
    };

    const handleMouseLeave = () => {
      if (!isUnmounting.current) {
        remove(myCursorRef).catch((err) => {
          if (!isUnmounting.current) {
            console.error("Cursor remove error:", err);
          }
        });
      }
    };

    const container = stage.container();
    container.addEventListener("mousemove", handleMouseMove, { passive: true });
    container.addEventListener("mouseleave", handleMouseLeave);

    // Set initial presence
    set(myCursorRef, {
      x: 0,
      y: 0,
      name: user.email?.split("@")[0] || user.displayName || "Anonymous",
      color: userColor.current,
      tool,
      timestamp: Date.now(),
    });

    return () => {
      isUnmounting.current = true;
      
      container.removeEventListener("mousemove", handleMouseMove);
      container.removeEventListener("mouseleave", handleMouseLeave);
      
      if (rafId) {
        cancelAnimationFrame(rafId);
      }
      
      remove(myCursorRef).catch(() => {});
      myCursorRefCache.current = null;
    };
  }, [boardId, user, currentBoard, tool, scale, stageRef, updateCursor]);

  // Cleanup stale cursors periodically
  useEffect(() => {
    if (!boardId || !user) return;

    cleanupInterval.current = setInterval(() => {
      if (isUnmounting.current) return;

      const ownerUid = currentBoard?.owner || user.uid;
      const cursorsRef = ref(db, `notecraft/cursors/${ownerUid}/${boardId}`);

      onValue(
        cursorsRef,
        (snapshot) => {
          const cursors = snapshot.val() || {};
          const now = Date.now();

          Object.entries(cursors).forEach(([userId, data]) => {
            if (now - data.timestamp > CURSOR_STALE_TIMEOUT) {
              remove(ref(db, `notecraft/cursors/${ownerUid}/${boardId}/${userId}`)).catch(
                () => {}
              );
            }
          });
        },
        { onlyOnce: true }
      );
    }, CURSOR_CLEANUP_INTERVAL);

    return () => {
      if (cleanupInterval.current) {
        clearInterval(cleanupInterval.current);
      }
    };
  }, [boardId, user, currentBoard]);
}
