
import React from "react";
import UserMenu from "./userMenu";
import CollaboratorsDropdown from "./CollaboratorsDropdown";
import { useAuthStore } from "../store/authStore";

export const AuthToolbar = ({
    showCollaborate,
    setShowCollaborate,
    toggleAuthModal,
    handleLogout,
    setShowChangePw,
    currentBoard,
    boardId,
    addCollaborator,
    removeCollaborator
}) => {
    const { user, loading } = useAuthStore();
// console.log("show", showCollaborate, "currentBoard", currentBoard, "boardId", boardId);

    return (
        <>
            {loading ? (
                <div className="fixed top-4 right-4 z-20 px-3 py-2 text-sm text-gray-400">Authenticating…</div>
            ) : !user ? (
                <button
                    onClick={toggleAuthModal}
                    className="fixed top-4 right-4 z-20 shadow-lg px-3 py-2 rounded-lg bg-black text-white text-sm cursor-pointer"
                >
                    Authenticate
                </button>
            ) : (
                <div className="fixed top-4 right-4 z-20 flex gap-2">
                    <div className="relative">
                        <button
                            onClick={() => setShowCollaborate(v => !v)}
                            className="shadow-lg px-3 py-2 rounded-lg bg-green-600 text-white text-sm cursor-pointer"
                        >
                            Collaborate
                        </button>

                        {showCollaborate && currentBoard && boardId && (
                            <CollaboratorsDropdown
                                currentBoard={currentBoard}
                                user={user}
                                boardId={boardId}
                                addCollaborator={addCollaborator}
                                removeCollaborator={removeCollaborator}
                                onClose={() => setShowCollaborate(false)}
                                showCollaborate={showCollaborate }
                            />
                        )}
                    </div>

                    <UserMenu
                        email={user.email || ""}
                        onLogout={handleLogout}
                        onChangePassword={() => setShowChangePw(true)}
                    />
                </div>
            )}
        </>
    );
};
