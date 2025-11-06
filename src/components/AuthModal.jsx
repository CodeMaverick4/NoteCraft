import React, { useState } from "react";

export function AuthModal({ open, onClose, onLogin, onSignup, isSignup = false, loading }) {
  const [mode, setMode] = useState(isSignup ? "signup" : "login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState(""); // For signup
  const [error, setError] = useState("");
  const [displayName, setDisplayName] = useState(""); // Add this


  if (!open) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password.trim()) {
      setError("Email and password required.");
      return;
    }
    if (mode === "signup") await onSignup(email, password, displayName, setError);
    else await onLogin(email, password, setError);

  }

  return (
    <div className="fixed inset-0 z-40 bg-black/20 flex items-center justify-center">
      <div className="bg-[#d1c4f7] rounded-[28px] p-6 min-w-[340px] max-w-xs shadow-2xl border border-[#6d6d6d50] relative">
        {/* Circle icon */}
        <div className="flex items-center justify-center">
          <div className="bg-[#fc3] rounded-full w-16 h-16 border-2 border-[#6d6d6d90] mb-3 -mt-12 flex items-center justify-center text-2xl font-bold">
            🔒
          </div>
        </div>
        {/* Lines */}
        <div className="mb-2 mt-2">
          <div className="h-[2px] bg-[#222] w-full opacity-80 my-1" />
          <div className="h-[2px] bg-[#222] w-full opacity-80 my-1" />
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-2 mt-2">
          <label className="font-semibold text-xs text-[#222] mb-1">{mode === "login" ? "Login" : "Sign Up"}</label>
          <input
            type="email"
            className="p-2 rounded-lg border-2 border-gray-300 bg-white w-full font-medium outline-none text-base"
            placeholder="Email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            autoFocus
            autoComplete="username"
            disabled={loading}
          />
          <input
            type="password"
            className="p-2 rounded-lg border-2 border-gray-300 bg-white w-full font-medium outline-none text-base"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            autoComplete={mode === "signup" ? "new-password" : "current-password"}
            disabled={loading}
          />
          {/* {mode === "signup" && (
            <input
              type="password"
              className="p-2 rounded-lg border-2 border-gray-300 bg-white w-full font-medium outline-none text-base"
              placeholder="Confirm password"
              value={confirm}
              onChange={e => setConfirm(e.target.value)}
              autoComplete="new-password"
              disabled={loading}
            />
          )} */}

          {mode === "signup" && (
            <input
              type="text"
              className="p-2 rounded-lg border-2 border-gray-300 bg-white w-full font-medium outline-none text-base"
              placeholder="Full Name"
              value={displayName}
              onChange={e => setDisplayName(e.target.value)}
              disabled={loading}
              required
            />
          )}

          {error && <div className="text-red-600 text-xs mt-1">{error}</div>}
          <div className="relative border-2 flex justify-content-center align-items-center mt-3">
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-[#5553FF] rounded-full border-2 border-black w-full font-bold text-white flex items-center justify-center"
            >
              {loading ? (
                <span className="animate-spin w-5 h-5 mr-2 border-2 border-white border-t-transparent rounded-full"></span>
              ) : ""}
              {mode === "login" ? "Login" : "Sign Up"}
            </button>
            {/* Decorative corners */}
            <span className="absolute top-0 left-0 p-1 border-2 border-black bg-white"></span>
            <span className="absolute top-0 right-0 p-1 border-2 border-black bg-white"></span>
            <span className="absolute bottom-0 left-0 p-1 border-2 border-black bg-white"></span>
            <span className="absolute bottom-0 right-0 p-1 border-2 border-black bg-white"></span>
          </div>
        </form>
        <div className="flex justify-between items-center mt-4 text-xs">
          <span>
            {mode === "login" ? "New user?" : "Already a user?"}
            <button
              className="ml-1 text-[#4b40c5] hover:underline font-semibold"
              onClick={() => setMode(mode === "login" ? "signup" : "login")}
              type="button"
            >
              {mode === "login" ? "Sign up" : "Login"}
            </button>
          </span>
          <button
            className="text-gray-500 hover:text-gray-700 font-bold text-base"
            onClick={onClose}
            title="Close"
            type="button"
          >
            ×
          </button>
        </div>
      </div>
    </div>
  );
}
