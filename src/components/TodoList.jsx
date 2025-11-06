import React from "react"
import { FaPencilAlt, FaRegCircle, FaRegSquare } from "react-icons/fa";
import { GiArrowCursor } from "react-icons/gi";
import { MdTextFields } from "react-icons/md";
import { SiEraser } from "react-icons/si";
import { BsZoomIn, BsZoomOut } from "react-icons/bs";
import { GrRedo, GrUndo } from "react-icons/gr";
const TOOL_LIST = [
  { tool: "cursor", icon: <GiArrowCursor size={17} />, label: "Cursor" },
  { tool: "pencil", icon: <FaPencilAlt size={15} />, label: "Pencil" },
  { tool: "rectangle", icon: <FaRegSquare size={15} />, label: "Rectangle" },
  { tool: "ellipse", icon: <FaRegCircle size={15} />, label: "Ellipse" },
  { tool: "eraser", icon: <SiEraser size={19} />, label: "Eraser" },
  { tool: "text", icon: <MdTextFields size={18} />, label: "Text" },
];

export const TodoList = ({tool,setTool,handleZoomIn,handleZoomOut,scale,setScale,handleUndo,handleRedo}) => {
    return (
        <>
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
                // disabled={history.length < 2}
                className={`px-2 py-1 rounded-lg bg-gray-200 hover:bg-gray-300 }`}
                title="Undo (Ctrl+Z)"
            >
                <GrUndo />
            </button>
            <button
                onClick={handleRedo}
                // disabled={!hasNonTrivialFuture(future)}
                className={`px-2 py-1 rounded-lg bg-gray-200 hover:bg-gray-300`}
                title="Redo (Ctrl+Y)"
            >
                <GrRedo />
            </button>
        </>
    )
}