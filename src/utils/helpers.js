export const TEXT_FONT_FAMILY = "system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif";
export const TEXT_FONT_SIZE = 20;
export const TEXT_FONT_WEIGHT = 500;
export const TEXT_COLOR = "#222";

export function areStatesEqual(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function isNonTrivialState(state) {
  const hasRealLine = state.lines.some(
    l => Array.isArray(l.points) && l.points.length > 4
  );
  const hasRealShape = state.shapes.some(
    s => Math.abs(s.width) > 3 && Math.abs(s.height) > 3
  );
  const hasText = state.texts.length > 0;
  return hasRealLine || hasRealShape || hasText;
}

export function isPointInRect(point, rect) {
  return (
    point[0] >= rect.x &&
    point[0] <= rect.x + rect.width &&
    point[1] >= rect.y &&
    point[1] <= rect.y + rect.height
  );
}

export function isPointInEllipse(point, ellipse) {
  const rx = Math.abs(ellipse.width / 2);
  const ry = Math.abs(ellipse.height / 2);
  const cx = ellipse.x + ellipse.width / 2;
  const cy = ellipse.y + ellipse.height / 2;
  const normX = (point[0] - cx) / rx;
  const normY = (point[1] - cy) / ry;
  return normX * normX + normY * normY <= 1;
}

export function isPointInText(point, textObj) {
  const width = textObj.text.length * TEXT_FONT_SIZE * 0.6;
  const height = TEXT_FONT_SIZE;
  return (
    point[0] >= textObj.x &&
    point[0] <= textObj.x + width &&
    point[1] >= textObj.y &&
    point[1] <= textObj.y + height
  );
}
