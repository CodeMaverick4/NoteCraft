import { useBoardStore } from "../store/boardStore";
import { isPointInRect, isPointInEllipse, isPointInText, areStatesEqual, isNonTrivialState } from "../utils/helpers";

export function useDrawingHandlers() {
  const {
    tool,
    scale,
    lines,
    shapes,
    texts,
    history,
    future,
    setLines,
    setShapes,
    setTexts,
    setIsDrawing,
    setInputPos,
    setEditingTextIdx,
    setEditingTextValue,
    setSelectedShapeId,
    setSelectedTextId,
    recordSnapshot,
    setHistory,
    setFuture,
    
  } = useBoardStore();

  const handleMouseDown = (e) => {
    if (tool === "cursor") return;
    setIsDrawing(true);
    const pos = e.target.getStage().getPointerPosition();

    if (tool === "pencil" || tool === "eraser") {
      setLines([
        ...lines,
        {
          tool,
          points: [pos.x / scale, pos.y / scale],
          color: tool === "eraser" ? "#fff" : "#222",
          strokeWidth: tool === "eraser" ? 24 : 2,
        },
      ]);
    } else if (tool === "rectangle" || tool === "ellipse") {
      setShapes([
        ...shapes,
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

  const handleMouseMove = (e) => {
    if (tool === "cursor" || !useBoardStore.getState().isDrawing) return;
    const pos = e.target.getStage().getPointerPosition();

    if (tool === "pencil" || tool === "eraser") {
      const currentLines = useBoardStore.getState().lines;
      const updated = [...currentLines];
      updated[updated.length - 1].points = updated[updated.length - 1].points.concat([
        pos.x / scale,
        pos.y / scale,
      ]);
      setLines(updated);
    } else if (tool === "rectangle" || tool === "ellipse") {
      const currentShapes = useBoardStore.getState().shapes;
      const updated = [...currentShapes];
      const last = updated[updated.length - 1];
      last.width = pos.x / scale - last.x;
      last.height = pos.y / scale - last.y;
      setShapes(updated);
    }
  };

  const handleMouseUp = () => {
    if (tool === "cursor") return;
    setIsDrawing(false);

    const currentLines = useBoardStore.getState().lines;
    const currentShapes = useBoardStore.getState().shapes;
    const currentTexts = useBoardStore.getState().texts;

    if (tool === "eraser" && currentLines.length) {
      const eraserStroke = currentLines[currentLines.length - 1];
      if (eraserStroke.tool === "eraser") {
        let newShapes = currentShapes;
        let newTexts = currentTexts;
        const beforeShapes = newShapes.length;
        const beforeTexts = newTexts.length;

        for (let i = 0; i < eraserStroke.points.length; i += 2) {
          const point = [eraserStroke.points[i], eraserStroke.points[i + 1]];
          newShapes = newShapes.filter((s) => {
            if (s.tool === "rectangle") return !isPointInRect(point, s);
            if (s.tool === "ellipse") return !isPointInEllipse(point, s);
            return true;
          });
          newTexts = newTexts.filter((t) => !isPointInText(point, t));
        }

        if (newShapes.length !== beforeShapes || newTexts.length !== beforeTexts) {
          setShapes(newShapes);
          setTexts(newTexts);
          recordSnapshot(currentLines, newShapes, newTexts);
        }
        return;
      }
    }

    if (tool === "rectangle" || tool === "ellipse") {
      const filtered = currentShapes.filter(
        (s, i) =>
          i !== currentShapes.length - 1 || (Math.abs(s.width) > 3 && Math.abs(s.height) > 3)
      );
      if (filtered.length !== currentShapes.length) {
        setShapes(filtered);
        recordSnapshot(currentLines, filtered, currentTexts);
      } else {
        recordSnapshot(currentLines, currentShapes, currentTexts);
      }
      return;
    }

    if ((tool === "pencil" || tool === "eraser") && currentLines.length > 0) {
      const filtered = currentLines.filter(
        (l, i) =>
          i !== currentLines.length - 1 || (Array.isArray(l.points) && l.points.length > 4)
      );
      if (filtered.length !== currentLines.length) {
        setLines(filtered);
        recordSnapshot(filtered, currentShapes, currentTexts);
      } else {
        recordSnapshot(currentLines, currentShapes, currentTexts);
      }
      return;
    }

    recordSnapshot(currentLines, currentShapes, currentTexts);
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

  const handleStageClick = (e) => {
    if (e.target === e.target.getStage()) {
      setSelectedShapeId(null);
      setSelectedTextId(null);
    }
  };

  return {
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleStageDoubleClick,
    handleStageClick,
  };
}
