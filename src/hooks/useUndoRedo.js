import { useBoardStore } from "../store/boardStore";
import { areStatesEqual, isNonTrivialState } from "../utils/helpers";

export function useUndoRedo() {
  const { history, future, setHistory, setFuture, setLines, setShapes, setTexts } = useBoardStore();

  const handleUndo = () => {
    if (history.length < 2) return;

    setHistory((prev) => {
      let idx = prev.length - 1;
      let last = prev[idx - 1];

      while (idx > 1 && areStatesEqual(prev[idx], last)) {
        idx--;
        last = prev[idx - 1];
      }

      const newHistory = prev.slice(0, idx);
      setFuture((f) => [prev[prev.length - 1], ...f]);
      setLines(last.lines);
      setShapes(last.shapes);
      setTexts(last.texts);
      return newHistory;
    });
  };

  const handleRedo = () => {
    setFuture((prev) => {
      if (prev.length === 0) return prev;

      let idx = 0;
      while (
        idx < prev.length &&
        (!isNonTrivialState(prev[idx]) ||
          (history.length > 0 && areStatesEqual(history[history.length - 1], prev[idx])))
      ) {
        idx++;
      }

      if (idx >= prev.length) return [];

      const next = prev[idx];
      const rest = prev.slice(idx + 1);
      setHistory((h) => [...h, next]);
      setLines(next.lines);
      setShapes(next.shapes);
      setTexts(next.texts);
      return rest;
    });
  };

  return { handleUndo, handleRedo };
}
