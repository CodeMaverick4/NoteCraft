import { create } from "zustand";

export const useBoardStore = create((set, get) => ({
  // Drawing state
  lines: [],
  shapes: [],
  texts: [],
  tool: "pencil",
  scale: 1,
  isDrawing: false,

  // Collaboration state
  collaboratorCursors: {}, // { userId: { x, y, name, color, tool } }
  isLiveMode: false,
  isDrawing: false,
  // Selection state
  selectedShapeId: null,
  selectedTextId: null,

  // Text editing state
  editingTextIdx: null,
  editingTextValue: "",
  inputPos: { x: 0, y: 0 },

  // History state (Undo/Redo)
  history: [],
  future: [],

  // Board management state
  boardId: null,
  boardName: '',
  currentBoard: null,
  allBoards: [],

  // UI state
  sidebarOpen: false,
  showCollaborate: false,
  saving: false,

  // Dimensions
  dimensions: { width: 0, height: 0 },

  // Setters
  setLines: (lines) => set({ lines }),
  setShapes: (shapes) => set({ shapes }),
  setTexts: (texts) => set({ texts }),
  setTool: (tool) => set({ tool }),
  setScale: (scale) => set({ scale }),
  setIsDrawing: (isDrawing) => set({ isDrawing }),
  setSelectedShapeId: (id) => set({ selectedShapeId: id }),
  setSelectedTextId: (id) => set({ selectedTextId: id }),
  setEditingTextIdx: (idx) => set({ editingTextIdx: idx }),
  setEditingTextValue: (value) => set({ editingTextValue: value }),
  setInputPos: (pos) => set({ inputPos: pos }),
  setHistory: (history) => set({ history }),
  setFuture: (future) => set({ future }),
  setBoardId: (id) => set({ boardId: id }),
  setBoardName: (name) => set({ boardName: name }),
  setCurrentBoard: (board) => set({ currentBoard: board }),
  setAllBoards: (boards) => set({ allBoards: boards }),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setShowCollaborate: (show) => set({ showCollaborate: show }),
  setSaving: (saving) => set({ saving: saving }),
  setDimensions: (dimensions) => set({ dimensions }),

  // Complex actions
  recordSnapshot: (newLines, newShapes, newTexts) => {
    const { history } = get();
    set((state) => {
      const snapshot = { lines: newLines, shapes: newShapes, texts: newTexts };
      const last = state.history[state.history.length - 1];

      if (last && JSON.stringify(last) === JSON.stringify(snapshot)) {
        return state;
      }

      if (!isNonTrivialState(snapshot)) return state;

      const limited = state.history.length > 50 ? state.history.slice(1) : state.history;
      return {
        history: [...limited, snapshot],
        future: []
      };
    });
  },

  clearBoard: () => set({
    lines: [],
    shapes: [],
    texts: [],
    boardId: null,
    boardName: '',
    history: [],
    future: [],
    selectedShapeId: null,
    selectedTextId: null,
  }),
  setIsDrawing: (isDrawing) => set({ isDrawing }),

  resetOnLogout: () => set({
    lines: [],
    shapes: [],
    texts: [],
    boardId: null,
    boardName: '',
    sidebarOpen: false,
    showCollaborate: false,
    currentBoard: null,
    allBoards: [],
    history: [],
    future: [],
  }),

  setCollaboratorCursors: (cursors) => set({ collaboratorCursors: cursors }),
  updateCollaboratorCursor: (userId, cursorData) =>
    set((state) => ({
      collaboratorCursors: {
        ...state.collaboratorCursors,
        [userId]: cursorData,
      },
    })),
  removeCollaboratorCursor: (userId) =>
    set((state) => {
      const { [userId]: removed, ...rest } = state.collaboratorCursors;
      return { collaboratorCursors: rest };
    }),
  setIsLiveMode: (isLive) => set({ isLiveMode: isLive }),
}));

// Helper function
function isNonTrivialState(state) {
  const hasRealLine = state.lines.some(
    l => Array.isArray(l.points) && l.points.length > 4
  );
  const hasRealShape = state.shapes.some(
    s => Math.abs(s.width) > 3 && Math.abs(s.height) > 3
  );
  const hasText = state.texts.length > 0;
  return hasRealLine || hasRealShape || hasText;
}
