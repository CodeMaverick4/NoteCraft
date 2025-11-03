import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase';
import { useAuthStore } from "./store/authStore";

export async function login(email, password) {
    useAuthStore.getState().setLoading(true);
    try {
        await signInWithEmailAndPassword(auth, email, password);
        // Zustand will sync user via observer below
        return { success: true };
    } catch (e) {
        return { success: false, error: e.message };
    } finally {
        useAuthStore.getState().setLoading(false);
    }
}

export async function signup(email, password) {
    useAuthStore.getState().setLoading(true);
    try {
        await createUserWithEmailAndPassword(auth, email, password);
        return { success: true };
    } catch (e) {
        return { success: false, error: e.message };
    } finally {
        useAuthStore.getState().setLoading(false);
    }
}

export function logout() {
    return signOut(auth);
}

// Call this once (e.g. in App.jsx) to keep Zustand in sync with Firebase
export function listenToAuthChanges() {
    onAuthStateChanged(auth, (fbUser) => {
        useAuthStore.getState().setUser(fbUser ? {
            email: fbUser.email,
            uid: fbUser.uid
        } : null);
    });
}
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase';
import { useAuthStore } from "./store/authStore";

export async function login(email, password) {
    useAuthStore.getState().setLoading(true);
    try {
        await signInWithEmailAndPassword(auth, email, password);
        // Zustand will sync user via observer below
        return { success: true };
    } catch (e) {
        return { success: false, error: e.message };
    } finally {
        useAuthStore.getState().setLoading(false);
    }
}

export async function signup(email, password) {
    useAuthStore.getState().setLoading(true);
    try {
        await createUserWithEmailAndPassword(auth, email, password);
        return { success: true };
    } catch (e) {
        return { success: false, error: e.message };
    } finally {
        useAuthStore.getState().setLoading(false);
    }
}

export function logout() {
    return signOut(auth);
}

// Call this once (e.g. in App.jsx) to keep Zustand in sync with Firebase
export function listenToAuthChanges() {
    onAuthStateChanged(auth, (fbUser) => {
        useAuthStore.getState().setUser(fbUser ? {
            email: fbUser.email,
            uid: fbUser.uid
        } : null);
    });
}
