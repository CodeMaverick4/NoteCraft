import React from "react";
import { useState } from "react";

export default function ChangePasswordModal({ open, onClose, onChangePassword, loading }) {
  const [current, setCurrent] = useState(""); // Not always required by Firebase, but UX
  const [pw, setPw] = useState("");
  const [conf, setConf] = useState("");
  const [err, setErr] = useState("");
  return open ? (
    <div className="fixed inset-0 z-40 bg-black/20 flex items-center justify-center">
      <div className="bg-white rounded-xl shadow-xl p-6 min-w-[320px] relative border">
        <div className="font-bold mb-3 text-xl text-gray-700">Change Password</div>
        <input type="password" className="w-full border p-2 mb-2 rounded"
          value={pw} onChange={e => setPw(e.target.value)}
          placeholder="New password"
          disabled={loading}
        />
        <input type="password" className="w-full border p-2 mb-2 rounded"
          value={conf} onChange={e => setConf(e.target.value)}
          placeholder="Confirm new password"
          disabled={loading}
        />
        {err && <div className="text-red-600 text-xs mb-1">{err}</div>}
        <div className="flex gap-3 mt-2">
          <button
            onClick={() => {
              setErr("");
              if (pw !== conf) { setErr("Passwords do not match!"); return; }
              onChangePassword(pw, setErr);
            }}
            className="bg-blue-600 text-white px-3 py-2 rounded font-bold w-full"
            disabled={loading}
          >{loading ? "Saving..." : "Update Password"}</button>
          <button onClick={onClose} className="px-3 py-2 rounded bg-gray-200 w-full">Cancel</button>
        </div>
      </div>
    </div>
  ) : null;
}
