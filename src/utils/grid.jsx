import React from "react";
import { Line } from "react-konva";

  export const renderGrid = (scale,dimensions) => {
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
