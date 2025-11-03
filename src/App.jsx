import React, { useEffect, useState } from 'react';
import Whiteboard from './components/WhiteBoard';
import "./App.css";
import { AuthModal } from "./components/AuthModal";
import { useAuthStore } from './store/authStore';
import { auth } from './firebase';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";

function App() {
  const [authOpen, setAuthOpen] = useState(false);
  const { user, setUser } = useAuthStore();

  // Listen for auth state changes and sync with zustand
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      setUser(
        fbUser
          ? { email: fbUser.email, uid: fbUser.uid }
          : null
      );
    });
    return unsubscribe;
  }, [setUser]);

  // Handlers for login/signup/logout
  async function handleLogin(email, password) {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      setAuthOpen(false);
    } catch (e) {
      alert(e.message);
    }
  }
  async function handleSignup(email, password) {
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      setAuthOpen(false);
    } catch (e) {
      alert(e.message);
    }
  }
  async function handleLogout() {
    await signOut(auth);
  }

  return (
    <div>
      {/* Logout button shows only if logged in */}
      {user && (
        <button className="absolute top-3 right-3 px-4 py-2 bg-gray-900 text-white rounded"
          onClick={handleLogout}>Logout</button>
      )}

      {/* Toggle modal in your Whiteboard, pass toggleAuthModal prop */}
      <Whiteboard toggleAuthModal={() => setAuthOpen((p) => !p)} />

      {/* Auth modal with direct Firebase calls */}
      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onLogin={handleLogin}
        onSignup={handleSignup}
      />
    </div>
  );
}
export default App;
