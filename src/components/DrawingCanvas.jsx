import React, { useRef, useEffect, useState } from "react";
import { Stage, Layer, Line, Rect, Circle, Text as KonvaText } from "react-konva";
import { ref, onValue } from "firebase/database";
import { db } from "../firebase";
import { useBoardStore } from "../store/boardStore";
import { renderGrid } from "../utils/grid";
import { useDrawingHandlers } from "../hooks/useDrawingHandlers";
import { useCursorTracking } from "../hooks/useCursorTracking";
import { useRealtimeSync } from "../hooks/useRealtimeSync";
import CollaboratorCursors from "./CollaboratorCursors";
import { TEXT_FONT_FAMILY, TEXT_FONT_SIZE, TEXT_FONT_WEIGHT, TEXT_COLOR } from "../utils/helpers";

export default function DrawingCanvas() {
  const {
    dimensions,
    setDimensions,
    lines,
    shapes,
    texts,
    tool,
    scale,
    setScale,
    selectedShapeId,
    setSelectedShapeId,
    selectedTextId,
    setSelectedTextId,
    editingTextIdx,
    editingTextValue,
    setEditingTextIdx,
    setEditingTextValue,
    inputPos,
    setTexts,
    setShapes,
    recordSnapshot,
    setTool,
    isLiveMode,
  } = useBoardStore();

  const containerRef = useRef(null);
  const stageRef = useRef(null);
  const [connectionStatus, setConnectionStatus] = useState("connected");

  const { handleMouseDown, handleMouseMove, handleMouseUp, handleStageDoubleClick, handleStageClick } =
    useDrawingHandlers();

  // Enable real-time sync
  useRealtimeSync();
  
  // Enable cursor tracking
  useCursorTracking(stageRef);

  // Monitor Firebase connection
  useEffect(() => {
    const connectedRef = ref(db, ".info/connected");
    const unsubscribe = onValue(connectedRef, (snap) => {
      if (snap.val() === true) {
        setConnectionStatus("connected");
      } else {
        setConnectionStatus("disconnected");
      }
    });
    return () => unsubscribe();
  }, []);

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
  }, [setDimensions]);

  const handleContainerWheel = (e) => {
    if (e.ctrlKey) {
      e.preventDefault();
      let newScale = scale;
      if (e.deltaY < 0) newScale = Math.min(scale + 0.1, 3);
      else newScale = Math.max(scale - 0.1, 0.3);
      setScale(newScale);
    }
  };

  const handleTextInputBlur = () => {
    if (editingTextValue.trim() !== "") {
      const newTexts = [...texts, { text: editingTextValue, x: inputPos.x, y: inputPos.y }];
      setTexts(newTexts);
      recordSnapshot(lines, shapes, newTexts);
    }
    setEditingTextIdx(null);
    setEditingTextValue("");
  };

  const handleTextInputKeyDown = (e) => {
    if (e.key === "Enter") {
      if (editingTextValue.trim() !== "") {
        const newTexts = [...texts, { text: editingTextValue, x: inputPos.x, y: inputPos.y }];
        setTexts(newTexts);
        recordSnapshot(lines, shapes, newTexts);
      }
      setEditingTextIdx(null);
      setEditingTextValue("");
    }
  };

  return (
    <div
      ref={containerRef}
      onWheel={handleContainerWheel}
      className="flex-1 h-full w-full flex items-center justify-center overflow-hidden relative"
    >
      {/* Connection Status - OUTSIDE Stage */}
      {connectionStatus === "disconnected" && (
        <div className="absolute top-2 left-2 z-30 bg-red-500 text-white px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-2 shadow-lg">
          <span className="w-2 h-2 bg-white rounded-full animate-pulse"></span>
          Reconnecting...
        </div>
      )}

      {/* Live indicator - OUTSIDE Stage */}
      {isLiveMode && connectionStatus === "connected" && (
        <div className="absolute top-2 left-2 z-30 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-2 shadow-lg">
          <span className="w-2 h-2 bg-white rounded-full animate-pulse"></span>
          Live
        </div>
      )}

      {/* Text editing input - OUTSIDE Stage */}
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
          onBlur={handleTextInputBlur}
          onKeyDown={handleTextInputKeyDown}
          placeholder="Type here..."
        />
      )}

      {/* Konva Stage - Canvas only */}
      {dimensions.width > 0 && dimensions.height > 0 && (
        <Stage
          ref={stageRef}
          width={dimensions.width}
          height={dimensions.height}
          scaleX={scale}
          scaleY={scale}
          onMouseDown={(e) => {
            handleStageClick(e);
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
          {/* Grid Layer */}
          <Layer>{renderGrid(scale, dimensions)}</Layer>

          {/* Drawing Layer */}
          <Layer>
            {/* Lines */}
            {lines.map((line, i) => (
              <Line
                key={i}
                points={line.points}
                stroke={line.color}
                strokeWidth={line.strokeWidth}
                tension={0.5}
                lineCap="round"
                globalCompositeOperation={line.tool === "eraser" ? "destination-out" : "source-over"}
              />
            ))}

            {/* Shapes */}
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
                  onClick={() => {
                    setSelectedShapeId(i);
                    setSelectedTextId(null);
                    setTool("cursor");
                  }}
                  onTap={() => {
                    setSelectedShapeId(i);
                    setSelectedTextId(null);
                    setTool("cursor");
                  }}
                  onDragEnd={(e) => {
                    const newShapes = shapes.map((s, idx) =>
                      idx === i ? { ...s, x: e.target.x(), y: e.target.y() } : s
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
                  onClick={() => {
                    setSelectedShapeId(i);
                    setSelectedTextId(null);
                    setTool("cursor");
                  }}
                  onTap={() => {
                    setSelectedShapeId(i);
                    setSelectedTextId(null);
                    setTool("cursor");
                  }}
                  onDragEnd={(e) => {
                    const newShapes = shapes.map((s, idx) =>
                      idx === i
                        ? {
                            ...s,
                            x: e.target.x() - s.width / 2,
                            y: e.target.y() - s.height / 2,
                          }
                        : s
                    );
                    setShapes(newShapes);
                    recordSnapshot(lines, newShapes, texts);
                  }}
                />
              )
            )}

            {/* Texts */}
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
                onDragEnd={(e) => {
                  const newTexts = texts.map((item, idx) =>
                    idx === i ? { ...item, x: e.target.x(), y: e.target.y() } : item
                  );
                  setTexts(newTexts);
                  recordSnapshot(lines, shapes, newTexts);
                }}
              />
            ))}

            {/* Collaborator Cursors - INSIDE Stage */}
            <CollaboratorCursors />
          </Layer>
        </Stage>
      )}
    </div>
  );
}
