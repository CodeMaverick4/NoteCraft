import React from "react";
import { Line } from "react-konva";

export const renderGrid = (scale, dimensions) => {
  const grid = [];
  const gridSize = 42; // Base grid size without scale
  const scaledSize = gridSize * scale;

  // Calculate visible area accounting for scale
  const visibleWidth = dimensions.width / scale;
  const visibleHeight = dimensions.height / scale;

  // Add extra padding to cover zoom out scenarios
  const padding = 1000;

  // Calculate number of grid lines needed
  const startX = Math.floor(-padding / gridSize) * gridSize;
  const endX = Math.ceil((visibleWidth + padding) / gridSize) * gridSize;
  const startY = Math.floor(-padding / gridSize) * gridSize;
  const endY = Math.ceil((visibleHeight + padding) / gridSize) * gridSize;

  // Vertical lines
  for (let x = startX; x <= endX; x += gridSize) {
    grid.push(
      <Line
        key={`v-${x}`}
        points={[x, startY, x, endY]}
        stroke="#e5e7eb"
        strokeWidth={1 / scale} // Adjust stroke width for scale
        listening={false}
      />
    );
  }

  // Horizontal lines
  for (let y = startY; y <= endY; y += gridSize) {
    grid.push(
      <Line
        key={`h-${y}`}
        points={[startX, y, endX, y]}
        stroke="#e5e7eb"
        strokeWidth={1 / scale} // Adjust stroke width for scale
        listening={false}
      />
    );
  }

  return grid;
};
