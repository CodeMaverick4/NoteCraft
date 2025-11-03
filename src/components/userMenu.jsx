import React from "react";
import { FaUserCircle } from "react-icons/fa";
import { useState } from "react";

export default function UserMenu({ onLogout, onChangePassword, email }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative text-sm" onBlur={() => setOpen(false)} tabIndex={0}>
      <button
        className="flex items-center gap-2 px-2 py-1 bg-gray-200 rounded-full shadow cursor-pointer"
        onClick={() => setOpen(o => !o)}
      >
        <FaUserCircle size={26} />
        <span className="font-semibold text-gray-700">{email.split('@')[0]}</span>
      </button>
      {open && (
        <div className="absolute right-0 mt-2 bg-white border rounded shadow z-50 min-w-[140px]">
          <button
            onClick={() => { setOpen(false); onChangePassword(); }}
            className="w-full px-4 py-2 text-left hover:bg-gray-100 cursor-pointer text-xs"
          >
            Change Password
          </button>
          <button
            onClick={() => { setOpen(false); onLogout(); }}
            className="w-full px-4 py-2 text-left hover:bg-gray-100 border-t cursor-pointer text-xs"
          >
            Logout
          </button>
        </div>
      )}
    </div>
  );
}
