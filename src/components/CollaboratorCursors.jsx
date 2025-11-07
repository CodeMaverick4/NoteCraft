import React, { memo } from "react";
import { Circle, Text, Group } from "react-konva";
import { useBoardStore } from "../store/boardStore";

const CollaboratorCursor = memo(({ userId, cursor, scale }) => {
  return (
    <Group key={userId} x={cursor.x} y={cursor.y}>
      <Circle
        radius={8}
        fill={cursor.color}
        stroke="white"
        strokeWidth={2}
        shadowBlur={4}
        shadowColor="black"
        shadowOpacity={0.2}
      />
      
      <Group x={12} y={-8}>
        <Text
          text={cursor.name}
          fontSize={11}
          fill={cursor.color}
          fontStyle="bold"
          shadowBlur={2}
          shadowColor="white"
        />
      </Group>

      {cursor.tool && cursor.tool !== "cursor" && (
        <Circle
          x={12}
          y={8}
          radius={4}
          fill={cursor.color}
          opacity={0.7}
        />
      )}
    </Group>
  );
});

CollaboratorCursor.displayName = "CollaboratorCursor";

export default function CollaboratorCursors() {
  const { collaboratorCursors, scale } = useBoardStore();

  return (
    <>
      {Object.entries(collaboratorCursors).map(([userId, cursor]) => (
        <CollaboratorCursor
          key={userId}
          userId={userId}
          cursor={cursor}
          scale={scale}
        />
      ))}
    </>
  );
}
