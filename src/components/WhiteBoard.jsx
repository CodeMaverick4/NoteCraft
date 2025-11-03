import React, { useRef, useEffect, useState } from "react";
import { Stage, Layer, Line, Rect, Circle, Text as KonvaText } from "react-konva";
import {
  BsZoomIn,
  BsZoomOut,
} from "react-icons/bs";
import { CiSaveDown1 } from "react-icons/ci";
import { GrRedo, GrUndo } from "react-icons/gr";
import { MdTextFields } from "react-icons/md";
import { SiEraser } from "react-icons/si";
import { FaFileImport, FaPencilAlt, FaRegCircle, FaRegSquare } from "react-icons/fa";
import { GiArrowCursor } from "react-icons/gi";
import { useAuthStore } from "../store/authStore";

import { signOut } from "firebase/auth";
import { auth, db } from "../firebase";
import { onValue, ref as dbRef, remove, update } from "firebase/database";

import { updatePassword } from "firebase/auth";
import ChangePasswordModal from "./ChangePasswordModal";
import UserMenu from "./userMenu";
import { getDatabase, ref, set } from "firebase/database";
import DrawingSidebar from "./DrawingSidebar";



const TOOL_LIST = [
  { tool: "cursor", icon: <GiArrowCursor size={17} />, label: "Cursor" },
  { tool: "pencil", icon: <FaPencilAlt size={15} />, label: "Pencil" },
  { tool: "rectangle", icon: <FaRegSquare size={15} />, label: "Rectangle" },
  { tool: "ellipse", icon: <FaRegCircle size={15} />, label: "Ellipse" },
  { tool: "eraser", icon: <SiEraser size={19} />, label: "Eraser" },
  { tool: "text", icon: <MdTextFields size={18} />, label: "Text" },
];

const TEXT_FONT_FAMILY = "system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif";
const TEXT_FONT_SIZE = 20;
const TEXT_FONT_WEIGHT = 500;
const TEXT_COLOR = "#222";

function areStatesEqual(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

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

function hasNonTrivialFuture(futureArr) {
  return futureArr.some(isNonTrivialState);
}

export default function Whiteboard({ toggleAuthModal }) {
  const containerRef = useRef(null);
  const { user } = useAuthStore();
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [tool, setTool] = useState("pencil");
  const [lines, setLines] = useState([]);
  const [shapes, setShapes] = useState([]);
  const [texts, setTexts] = useState([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [scale, setScale] = useState(1);

  const [selectedShapeId, setSelectedShapeId] = useState(null);
  const [selectedTextId, setSelectedTextId] = useState(null);

  const [showChangePw, setShowChangePw] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);

  const [boardId, setBoardId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [savedBoards, setSavedBoards] = useState([]);


  const [sidebarOpen, setSidebarOpen] = useState(false);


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

  function handleLogout() {
    signOut(auth);
  }

  // Text editing state
  const [editingTextIdx, setEditingTextIdx] = useState(null);
  const [editingTextValue, setEditingTextValue] = useState("");
  const [inputPos, setInputPos] = useState({ x: 0, y: 0 });

  // Undo / Redo stacks
  const [history, setHistory] = useState([]);
  const [future, setFuture] = useState([]);
  const [boardName, setBoardName] = useState('');

  function createNewBoard() {
    setLines([]);
    setShapes([]);
    setTexts([]);
    setBoardId(null);
    setBoardName('');
    setSidebarOpen(false);
  }

  // Record a snapshot ONLY if unique and meaningful
  function recordSnapshot(newLines, newShapes, newTexts) {
    setHistory(prev => {
      const snapshot = { lines: newLines, shapes: newShapes, texts: newTexts };
      const last = prev[prev.length - 1];
      if (
        last &&
        areStatesEqual(last, snapshot)
      )
        return prev;
      if (!isNonTrivialState(snapshot)) return prev;
      const limited = prev.length > 50 ? prev.slice(1) : prev;
      return [...limited, snapshot];
    });
    setFuture([]);
  }
  function handleUndo() {
    setHistory(prev => {
      if (prev.length < 2) return prev;
      let idx = prev.length - 1;
      let last = prev[idx - 1];
      // Skip consecutive dups
      while (idx > 1 && areStatesEqual(prev[idx], last)) {
        idx--;
        last = prev[idx - 1];
      }
      const newHistory = prev.slice(0, idx);
      setFuture(f => [prev[prev.length - 1], ...f]);
      setLines(last.lines);
      setShapes(last.shapes);
      setTexts(last.texts);
      return newHistory;
    });
  }

  // Redo with skip/disable trivial states
  function handleRedo() {
    setFuture(prev => {
      if (prev.length === 0) return prev;
      let idx = 0;
      while (
        idx < prev.length &&
        (!isNonTrivialState(prev[idx]) || (history.length > 0 && areStatesEqual(history[history.length - 1], prev[idx])))
      ) {
        idx++;
      }
      if (idx >= prev.length) return []; // No valid next
      const next = prev[idx];
      const rest = prev.slice(idx + 1);
      setHistory(h => [...h, next]);
      setLines(next.lines);
      setShapes(next.shapes);
      setTexts(next.texts);
      return rest;
    });
  }

  // Zoom control with mouse
  const handleContainerWheel = (e) => {
    if (e.ctrlKey) {
      e.preventDefault();
      let newScale = scale;
      if (e.deltaY < 0) newScale = Math.min(scale + 0.1, 3);
      else newScale = Math.max(scale - 0.1, 0.3);
      setScale(newScale);
    }
  };

  const handleStageDoubleClick = (e) => {
    if (tool === "text") {
      const stage = e.target.getStage();
      const pointer = stage.getPointerPosition();
      const x = pointer.x / scale;
      const y = pointer.y / scale;
      setInputPos({ x, y });
      setEditingTextIdx(texts.length);
      setEditingTextValue("");
    }
  };

  const handleMouseDown = (e) => {
    if (tool === "cursor") return;
    setIsDrawing(true);
    const pos = e.target.getStage().getPointerPosition();

    if (tool === "pencil" || tool === "eraser") {
      setLines((prev) => [
        ...prev,
        {
          tool,
          points: [pos.x / scale, pos.y / scale],
          color: tool === "eraser" ? "#fff" : "#222",
          strokeWidth: tool === "eraser" ? 24 : 2,
        },
      ]);
    } else if (tool === "rectangle" || tool === "ellipse") {
      setShapes((prev) => [
        ...prev,
        {
          tool,
          x: pos.x / scale,
          y: pos.y / scale,
          width: 0,
          height: 0,
        },
      ]);
    }
  };


  // Drawing move
  const handleMouseMove = (e) => {
    if (tool === "cursor") return;

    if (!isDrawing) return;
    const pos = e.target.getStage().getPointerPosition();

    if (tool === "pencil" || tool === "eraser") {
      setLines((prev) => {
        const updated = [...prev];
        updated[updated.length - 1].points = updated[
          updated.length - 1
        ].points.concat([pos.x / scale, pos.y / scale]);
        return updated;
      });
    } else if (tool === "rectangle" || tool === "ellipse") {
      setShapes((prev) => {
        const updated = [...prev];
        const last = updated[updated.length - 1];
        last.width = pos.x / scale - last.x;
        last.height = pos.y / scale - last.y;
        return updated;
      });
    }
  };

  // Drawing end
  const handleMouseUp = () => {
    if (tool === "cursor") return;
    setIsDrawing(false);
    if (tool === "eraser" && lines.length) {
      const eraserStroke = lines[lines.length - 1];
      if (eraserStroke.tool === "eraser") {
        let newShapes = shapes;
        let newTexts = texts;
        const beforeShapes = newShapes.length;
        const beforeTexts = newTexts.length;
        for (let i = 0; i < eraserStroke.points.length; i += 2) {
          const point = [eraserStroke.points[i], eraserStroke.points[i + 1]];
          newShapes = newShapes.filter(s => {
            if (s.tool === "rectangle") return !isPointInRect(point, s);
            if (s.tool === "ellipse") return !isPointInEllipse(point, s);
            return true;
          });
          newTexts = newTexts.filter(t => !isPointInText(point, t));
        }
        // Only snapshot if something was erased
        if (newShapes.length !== beforeShapes || newTexts.length !== beforeTexts) {
          setShapes(newShapes);
          setTexts(newTexts);
          recordSnapshot(lines, newShapes, newTexts);
        }
        return;
      }
    }

    // Shapes
    if (tool === "rectangle" || tool === "ellipse") {
      setShapes(oldShapes => {
        const filtered = oldShapes.filter(
          (s, i) =>
            i !== oldShapes.length - 1 ||
            (Math.abs(s.width) > 3 && Math.abs(s.height) > 3)
        );
        if (filtered.length !== oldShapes.length) {
          recordSnapshot(lines, filtered, texts);
        } else {
          recordSnapshot(lines, oldShapes, texts);
        }
        return filtered;
      });
      return;
    }

    // Lines/pencil/eraser
    if ((tool === "pencil" || tool === "eraser") && lines.length > 0) {
      setLines((oldLines) => {
        const filtered = oldLines.filter(
          (l, i) =>
            i !== oldLines.length - 1 ||
            (Array.isArray(l.points) && l.points.length > 4)
        );
        if (filtered.length !== oldLines.length) {
          recordSnapshot(filtered, shapes, texts);
        } else {
          recordSnapshot(oldLines, shapes, texts);
        }
        return filtered;
      });
      return;
    }

    recordSnapshot(lines, shapes, texts);
  };

  const handleZoomIn = () => setScale((s) => Math.min(s + 0.2, 3));
  const handleZoomOut = () => setScale((s) => Math.max(s - 0.2, 0.5));

  const renderGrid = () => {
    const grid = [];
    const size = 42 * scale;
    // Render beyond (0,0) to (width,height) to cover any zoom/pan
    const numLinesX = Math.ceil(dimensions.width / size) + 10;
    const numLinesY = Math.ceil(dimensions.height / size) + 10;
    for (let ix = -5; ix < numLinesX; ix++) {
      const x = ix * size;
      grid.push(
        <Line
          key={`v-${ix}`}
          points={[x, -size * 5, x, dimensions.height + size * 5]}
          stroke="#e5e7eb"
          strokeWidth={1}
        />
      );
    }
    for (let iy = -5; iy < numLinesY; iy++) {
      const y = iy * size;
      grid.push(
        <Line
          key={`h-${iy}`}
          points={[-size * 5, y, dimensions.width + size * 5, y]}
          stroke="#e5e7eb"
          strokeWidth={1}
        />
      );
    }
    return grid;
  };


  function isPointInRect(point, rect) {
    return (
      point[0] >= rect.x &&
      point[0] <= rect.x + rect.width &&
      point[1] >= rect.y &&
      point[1] <= rect.y + rect.height
    );
  }

  function isPointInEllipse(point, ellipse) {
    const rx = Math.abs(ellipse.width / 2);
    const ry = Math.abs(ellipse.height / 2);
    const cx = ellipse.x + ellipse.width / 2;
    const cy = ellipse.y + ellipse.height / 2;
    const normX = (point[0] - cx) / rx;
    const normY = (point[1] - cy) / ry;
    return normX * normX + normY * normY <= 1;
  }

  function isPointInText(point, textObj) {
    const width = textObj.text.length * TEXT_FONT_SIZE * 0.6;
    const height = TEXT_FONT_SIZE;
    return (
      point[0] >= textObj.x &&
      point[0] <= textObj.x + width &&
      point[1] >= textObj.y &&
      point[1] <= textObj.y + height
    );
  }

  async function handleSaveToRealtimeDB() {
    let id = boardId;
    let name = boardName;

    if (!id) {
      id = (window.crypto?.randomUUID?.() || Math.random().toString(36).slice(2, 10));
      setBoardId(id);
    }
    if (!name) {
      name = prompt("Enter a name for this board:");
      if (!name) return; // User cancelled
      setBoardName(name);
    }

    const boardData = {
      lines,
      shapes,
      texts,
      updatedAt: Date.now(),
      owner: user?.uid || null,
      name
    };

    setSaving(true);
    try {
      // Save board under user's space for listing, e.g. notecraft/userBoards/userId/{boardId}
      await set(ref(getDatabase(), `notecraft/userBoards/${user.uid}/${id}`), boardData);
      setTimeout(() => setSaving(false), 400);
      alert(`Board saved!`);
      // fetchSavedBoards();
    } catch (err) {
      setSaving(false);
      alert("Error saving: " + err.message);
    }
  }


  function handleImport(event) {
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
          // Optionally: record snapshot after import
          recordSnapshot(obj.lines, obj.shapes, obj.texts);
        } else {
          alert("Invalid file format!");
        }
      } catch {
        alert("Failed to import: invalid JSON.");
      }
    };
    reader.readAsText(file);
  }

function deleteBoard(idToDelete) {
  if (!user?.uid || !window.confirm('Delete this board?')) return;
  remove(ref(getDatabase(), `notecraft/userBoards/${user.uid}/${idToDelete}`))
    .then(() => {
      // If the deleted board is loaded, clear workspace
      if (boardId === idToDelete) {
        setLines([]);
        setShapes([]);
        setTexts([]);
        setBoardId(null);
        setBoardName('');
      }
    }).catch(err => alert("Delete failed: " + err.message));
}

  function renameBoard(boardId, oldName) {
    if (!user?.uid) return;
    const newName = window.prompt('Enter new name', oldName || '');
    if (newName && newName.trim() !== '') {
      update(ref(getDatabase(), `notecraft/userBoards/${user.uid}/${boardId}`), { name: newName });
      if (boardId === boardId) setBoardName(newName);
    }
  }

  useEffect(() => {
    function onKeyDown(e) {
      if ((e.ctrlKey || e.metaKey) && e.key === "z") {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "y") {
        e.preventDefault();
        handleRedo();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [history, future, lines, shapes, texts]);

  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.offsetWidth,
          height: containerRef.current.offsetHeight,
        });
      }
    };
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  // Initial snapshot: only if actual drawing is done
  useEffect(() => {
    if (history.length === 0 && (lines.length || shapes.length || texts.length)) {
      recordSnapshot(lines, shapes, texts);
    }
  }, [lines, shapes, texts, history.length]);

  useEffect(() => {
    const preventZoom = (e) => {
      if (
        (e.ctrlKey || e.metaKey) &&
        (e.deltaY || e.key === "+" || e.key === "-" || e.key === "=")
      ) {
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

  useEffect(() => {
    function saveListener(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        handleSave();
      }
    }
    window.addEventListener("keydown", saveListener);
    return () => window.removeEventListener("keydown", saveListener);
  });

  useEffect(() => {
    function handleDelete(e) {
      // Only delete if active tool is cursor, not editing text, and a shape/text is selected
      if (
        (e.key === "Backspace" || e.key === "Delete") &&
        tool === "cursor" &&
        editingTextIdx === null
      ) {
        let didDelete = false;
        let newShapes = shapes;
        let newTexts = texts;
        if (selectedShapeId !== null) {
          newShapes = shapes.filter((_, idx) => idx !== selectedShapeId);
          setShapes(newShapes);
          setSelectedShapeId(null);
          didDelete = true;
        }
        if (selectedTextId !== null) {
          newTexts = texts.filter((_, idx) => idx !== selectedTextId);
          setTexts(newTexts);
          setSelectedTextId(null);
          didDelete = true;
        }
        if (didDelete) recordSnapshot(lines, newShapes, newTexts);
      }
    }
    window.addEventListener("keydown", handleDelete);
    return () => window.removeEventListener("keydown", handleDelete);
  }, [tool, selectedShapeId, selectedTextId, shapes, texts, editingTextIdx, lines]);


  useEffect(() => {
    if (!user?.uid) {
      setSavedBoards([]);
      return;
    }
    const boardsRef = dbRef(getDatabase(), `notecraft/userBoards/${user.uid}`);
    const unsubscribe = onValue(boardsRef, snap => {
      const boards = [];
      if (snap.exists()) {
        snap.forEach(child => {
          boards.push({ id: child.key, ...child.val() });
        });
      }
      setSavedBoards(boards.reverse());
    });
    return () => unsubscribe();
  }, [user]);


  function loadBoard(board) {
    setLines(board.lines || []);
    setShapes(board.shapes || []);
    setTexts(board.texts || []);
    setBoardId(board.id);
    setBoardName(board.name);
    setSidebarOpen(false);
  }

  return (
    <div
      ref={containerRef}
      onWheel={handleContainerWheel}
      className="relative bg-gray-100 flex flex-col w-full h-[calc(100vh-0px)] overflow-hidden"
    >

      {sidebarOpen && (
        <DrawingSidebar
          setSidebarOpen={setSidebarOpen}
          createNewBoard={createNewBoard}
          savedBoards={savedBoards}
          loadBoard={loadBoard}
          deleteBoard={deleteBoard}
          renameBoard={renameBoard}
        />

      )}

      <div className="absolute bottom-3 right-1/2 p-3 shadow-lg bg-gray-300 rounded-lg translate-x-1/2 min-w-[120px] text-center text-xs z-10">
        <h5>
          {boardName && boardName.trim() !== ''
            ? boardName
            : <span>(Untitled Drawing)</span>
          }
        </h5>
      </div>

      <ChangePasswordModal
        open={showChangePw}
        onClose={() => setShowChangePw(false)}
        onChangePassword={handleChangePassword}
        loading={pwLoading}
      />

      <div className="absolute top-3 left-2 flex items-center gap-1 z-3">
        <button
          onClick={() => setSidebarOpen(true)}
          className="flex items-center gap-2 p-2 rounded-lg bg-blue-600 shadow-lg text-white text-sm"
          title="Open Boards Sidebar"
        >
          📂 My Drawings
        </button>
        <label
          className="flex items-center gap-2 p-2 rounded-lg bg-black shadow-lg cursor-pointer text-white text-sm"
          title="Import Board"
        >
          <input
            type="file"
            accept=".json,application/json"
            style={{ display: "none" }}
            onChange={handleImport}
          />
          <FaFileImport /> Import
        </label>
        <button
          onClick={handleSaveToRealtimeDB}
          className={`flex gap-1 items-center p-2 rounded-lg bg-purple-600 shadow-lg cursor-pointer text-white text-sm relative min-w-[88px] justify-center ${saving ? "opacity-60 pointer-events-none" : ""} `}
          title="Save Board (Ctrl+S)"
          disabled={saving}
        >
          {saving ? (
            <>
              <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"></span>
              Saving...
            </>
          ) : (
            <>
              <CiSaveDown1 size={20} />
              Save
            </>
          )}
        </button>
      </div>


      {!user ? (
        <button
          onClick={toggleAuthModal}
          className="fixed top-4 right-4 z-20 shadow-lg px-3 py-2 rounded-lg bg-black text-white text-sm cursor-pointer"
        >
          Authenticate
        </button>
      ) : (
        <div className="fixed top-4 right-4 z-20 flex gap-2">
          <button
            onClick={() => alert("Collaborative board logic goes here!")}
            className="shadow-lg px-3 py-2 rounded-lg bg-green-600 text-white text-sm cursor-pointer"
          >
            Collaborate
          </button>
          <UserMenu
            email={user.email || ""}
            onLogout={handleLogout}
            onChangePassword={() => setShowChangePw(true)}
          />
        </div>
      )}


      {/* Toolbar */}
      <div
        className="fixed top-3 right-1/2 translate-x-1/2 flex flex-row items-center gap-3 bg-white px-3 py-1.5 z-10 shadow-lg border border-gray-300 rounded-lg text-xs"
        onClick={(e) => e.stopPropagation()}
      >
        {TOOL_LIST.map(({ tool: t, icon, label }) => (

          <button
            key={t}
            className={`p-2 ${tool === t ? "bg-purple-300" : ""
              } flex items-center rounded-lg cursor-pointer`}
            onClick={() => setTool(t)}
            title={label}
          >
            {icon}
          </button>
        ))}

        {/* Zoom Controls */}
        <div className="flex items-center gap-1 ">
          <button
            onClick={handleZoomOut}
            className="p-2 rounded-lg bg-gray-200 hover:bg-gray-300 cursor-pointer"
            title="Zoom Out"
          >
            <BsZoomOut size={17} />
          </button>
          <span className="mx-2 font-semibold">{Math.round(scale * 100)}%</span>
          <button
            onClick={handleZoomIn}
            className="p-2 rounded-lg bg-gray-200 hover:bg-gray-300 cursor-pointer"
            title="Zoom In"
          >
            <BsZoomIn size={17} />
          </button>
        </div>

        {/* Undo / Redo */}
        <button
          onClick={handleUndo}
          disabled={history.length < 2}
          className={`px-2 py-1 rounded-lg bg-gray-200 hover:bg-gray-300 ${history.length < 2 ? 'opacity-50 cursor-not-allowed' : ''}`}
          title="Undo (Ctrl+Z)"
        >
          <GrUndo />
        </button>
        <button
          onClick={handleRedo}
          disabled={!hasNonTrivialFuture(future)}
          className={`px-2 py-1 rounded-lg bg-gray-200 hover:bg-gray-300 ${!hasNonTrivialFuture(future) ? 'opacity-50 cursor-not-allowed' : ''}`}
          title="Redo (Ctrl+Y)"
        >
          <GrRedo />
        </button>
      </div>

      {/* Canvas */}
      <div className="flex-1 h-full w-full flex items-center justify-center overflow-hidden">
        {/* Text input overlay */}
        {editingTextIdx !== null && (
          <input
            type="text"
            autoFocus
            style={{
              position: "absolute",
              left: inputPos.x * scale,
              top: inputPos.y * scale,
              background: "transparent",
              color: TEXT_COLOR,
              outline: "none",
              border: "none",
              padding: 0,
              margin: 0,
              width: "auto",
              zIndex: 30,
              fontSize: TEXT_FONT_SIZE * scale,
              fontFamily: TEXT_FONT_FAMILY,
              fontWeight: TEXT_FONT_WEIGHT,
            }}
            value={editingTextValue}
            onChange={(e) => setEditingTextValue(e.target.value)}
            onBlur={() => {
              if (editingTextValue.trim() !== "") {
                const newTexts = [
                  ...texts,
                  { text: editingTextValue, x: inputPos.x, y: inputPos.y },
                ];
                setTexts(newTexts);
                recordSnapshot(lines, shapes, newTexts);
              }
              setEditingTextIdx(null);
              setEditingTextValue("");
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                if (editingTextValue.trim() !== "") {
                  const newTexts = [
                    ...texts,
                    { text: editingTextValue, x: inputPos.x, y: inputPos.y },
                  ];
                  setTexts(newTexts);
                  recordSnapshot(lines, shapes, newTexts);
                }
                setEditingTextIdx(null);
                setEditingTextValue("");
              }
            }}
            placeholder="Type here..."
          />
        )}

        {/* Drawing Area */}
        {dimensions.width > 0 && dimensions.height > 0 && (
          <Stage
            width={dimensions.width}
            height={dimensions.height}
            scaleX={scale}
            scaleY={scale}
            // onMouseDown={handleMouseDown}
            onMouseDown={e => {
              if (e.target === e.target.getStage()) {
                setSelectedShapeId(null);
                setSelectedTextId(null);
              }
              handleMouseDown(e);
            }}

            onMouseMove={handleMouseMove}
            onDblClick={handleStageDoubleClick}
            onMouseUp={handleMouseUp}
            className="bg-white border border-gray-300 rounded-lg shadow max-w-full max-h-full"
            style={{
              marginTop: 0,
              cursor: tool === "pencil" ? "crosshair" : "default",
            }}
          >
            <Layer>{renderGrid()}</Layer>
            <Layer>
              {lines.map((line, i) => (
                <Line
                  key={i}
                  points={line.points}
                  stroke={line.color}
                  strokeWidth={line.strokeWidth}
                  tension={0.5}
                  lineCap="round"
                  globalCompositeOperation={
                    line.tool === "eraser"
                      ? "destination-out"
                      : "source-over"
                  }
                />
              ))}

              {/* SHAPES */}
              {shapes.map((shape, i) =>
                shape.tool === "rectangle" ? (
                  <Rect
                    key={i}
                    x={shape.x}
                    y={shape.y}
                    width={shape.width}
                    height={shape.height}
                    stroke={selectedShapeId === i ? "#6f42c1" : "#222"}
                    strokeWidth={selectedShapeId === i ? 3 : 2}
                    fill="transparent"
                    draggable
                    onClick={e => {
                      setSelectedShapeId(i);
                      setSelectedTextId(null);
                      setTool("cursor");
                    }}
                    onTap={e => {
                      setSelectedShapeId(i);
                      setSelectedTextId(null);
                      setTool("cursor");
                    }}
                    onDragEnd={e => {
                      const newShapes = shapes.map((s, idx) =>
                        idx === i
                          ? { ...s, x: e.target.x(), y: e.target.y() }
                          : s
                      );
                      setShapes(newShapes);
                      recordSnapshot(lines, newShapes, texts);
                    }}
                  />
                ) : (
                  <Circle
                    key={i}
                    x={shape.x + shape.width / 2}
                    y={shape.y + shape.height / 2}
                    radius={Math.max(Math.abs(shape.width / 2), Math.abs(shape.height / 2))}
                    stroke={selectedShapeId === i ? "#6f42c1" : "#222"}
                    strokeWidth={selectedShapeId === i ? 3 : 2}
                    fill="transparent"
                    draggable
                    onClick={e => {
                      setSelectedShapeId(i);
                      setSelectedTextId(null);
                      setTool("cursor");
                    }}
                    onTap={e => {
                      setSelectedShapeId(i);
                      setSelectedTextId(null);
                      setTool("cursor");
                    }}
                    onDragEnd={e => {
                      const newShapes = shapes.map((s, idx) =>
                        idx === i
                          ? {
                            ...s,
                            x: e.target.x() - s.width / 2,
                            y: e.target.y() - s.height / 2
                          }
                          : s
                      );
                      setShapes(newShapes);
                      recordSnapshot(lines, newShapes, texts);
                    }}
                  />
                )
              )}


              {texts.map((t, i) => (
                <KonvaText
                  key={i}
                  text={t.text}
                  x={t.x}
                  y={t.y}
                  fontSize={TEXT_FONT_SIZE}
                  fontFamily={TEXT_FONT_FAMILY}
                  fontStyle="normal"
                  fontWeight={TEXT_FONT_WEIGHT}
                  fill={TEXT_COLOR}
                  draggable
                  stroke={selectedTextId === i ? "#6f42c1" : undefined}
                  strokeWidth={selectedTextId === i ? 1.5 : 0}
                  onClick={() => {
                    setSelectedTextId(i);
                    setSelectedShapeId(null);
                    setTool("cursor");
                  }}
                  onTap={() => {
                    setSelectedTextId(i);
                    setSelectedShapeId(null);
                    setTool("cursor");
                  }}
                  onDragEnd={e => {
                    const newTexts = texts.map((item, idx) =>
                      idx === i
                        ? { ...item, x: e.target.x(), y: e.target.y() }
                        : item
                    );
                    setTexts(newTexts);
                    recordSnapshot(lines, shapes, newTexts);
                  }}
                />
              ))}

            </Layer>
          </Stage>
        )}
      </div>
    </div>
  );
}
