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
          ? { email: fbUser.email, uid: fbUser.uid, displayName: fbUser.displayName }
          : null
      );
    });
    return unsubscribe;
  }, [setUser]);

  // Handlers for login/signup/logout with enhanced error handling
  async function handleLogin(email, password, setError) {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      setAuthOpen(false);
    } catch (e) {
      let errorMessage = "Failed to sign in. Please try again.";
      
      if (e.code === "auth/user-not-found") {
        errorMessage = "No account found with this email.";
      } else if (e.code === "auth/wrong-password") {
        errorMessage = "Incorrect password.";
      } else if (e.code === "auth/invalid-email") {
        errorMessage = "Invalid email address.";
      } else if (e.code === "auth/user-disabled") {
        errorMessage = "This account has been disabled.";
      } else if (e.code === "auth/too-many-requests") {
        errorMessage = "Too many failed attempts. Please try again later.";
      } else if (e.code === "auth/network-request-failed") {
        errorMessage = "Network error. Please check your connection.";
      }
      
      setError(errorMessage);
      throw e;
    }
  }

  async function handleSignup(email, password, displayName, setError) {
    try {
      // Just create the Firebase auth user - no database entry
      await createUserWithEmailAndPassword(auth, email, password);
      setAuthOpen(false);
    } catch (e) {
      let errorMessage = "Failed to create account. Please try again.";
      
      if (e.code === "auth/email-already-in-use") {
        errorMessage = "An account with this email already exists.";
      } else if (e.code === "auth/invalid-email") {
        errorMessage = "Invalid email address.";
      } else if (e.code === "auth/weak-password") {
        errorMessage = "Password is too weak. Please use a stronger password.";
      } else if (e.code === "auth/operation-not-allowed") {
        errorMessage = "Email/password accounts are not enabled.";
      } else if (e.code === "auth/network-request-failed") {
        errorMessage = "Network error. Please check your connection.";
      }
      
      setError(errorMessage);
      throw e;
    }
  }

  async function handleLogout() {
    await signOut(auth);
  }

  useEffect(() => {
    useAuthStore.getState().setLoading(true);

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      useAuthStore.getState().setUser(user || null);
    });

    return () => unsubscribe();
  }, []);

  return (
    <div>
      <Whiteboard toggleAuthModal={() => setAuthOpen((p) => !p)} />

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
