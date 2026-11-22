import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  createUserWithEmailAndPassword,
  reauthenticateWithCredential,
  EmailAuthProvider,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
  updateProfile as updateFirebaseProfile,
} from 'firebase/auth';
import api from '../api/axios';
import { requireFirebaseAuth } from '../config/firebase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const userRef = useRef(null);
  const firebaseAuth = useRef(null);
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  useEffect(() => {
    try {
      firebaseAuth.current = requireFirebaseAuth();
    } catch {
      firebaseAuth.current = null;
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get('/auth/me')
      .then((res) => setUser(res.data.user))
      .catch(() => localStorage.removeItem('token'))
      .finally(() => setLoading(false));
  }, []);

  // A token that goes invalid mid-session (expiry, server secret change)
  // used to just fail silently on whichever page hit it, with the navbar
  // still showing the user as signed in. Only acts if someone is actually
  // signed in — a stale token discovered on first page load (user is
  // still null then) shouldn't redirect a visitor off a public page.
  useEffect(() => {
    function handleExpired() {
      if (!userRef.current) return;
      localStorage.removeItem('token');
      userRef.current = null;
      setUser(null);
      toast.error('Your session expired. Sign in again.');
      navigate('/login');
    }
    window.addEventListener('auth:expired', handleExpired);
    return () => window.removeEventListener('auth:expired', handleExpired);
  }, [navigate]);

  async function register(name, email, password) {
    const auth = requireFirebaseAuth();
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    try {
      await updateFirebaseProfile(credential.user, { displayName: name });
      await sendEmailVerification(credential.user);
    } finally {
      await signOut(auth);
    }
    localStorage.removeItem('token');
    userRef.current = null;
    setUser(null);
  }

  async function login(email, password) {
    const auth = requireFirebaseAuth();
    const credential = await signInWithEmailAndPassword(auth, email, password);
    if (!credential.user.emailVerified) {
      try {
        await sendEmailVerification(credential.user);
      } finally {
        await signOut(auth);
      }
      throw new Error('Verify your email address before signing in. We sent you a new verification link.');
    }

    const idToken = await credential.user.getIdToken();
    try {
      const res = await api.post('/auth/firebase/session', { idToken });
      localStorage.setItem('token', res.data.token);
      setUser(res.data.user);
    } catch (error) {
      await signOut(auth);
      throw error;
    }
  }

  async function logout() {
    try {
      if (firebaseAuth.current) await signOut(firebaseAuth.current);
    } finally {
      localStorage.removeItem('token');
      userRef.current = null;
      setUser(null);
    }
  }

  async function updateProfile(payload) {
    const res = await api.put('/auth/profile', payload);
    setUser(res.data.user);
    return res.data.user;
  }

  async function changePassword(currentPassword, newPassword) {
    const auth = requireFirebaseAuth();
    const currentUser = auth.currentUser;
    if (!currentUser?.email) {
      throw new Error('Sign in again before changing your password.');
    }
    const credential = EmailAuthProvider.credential(currentUser.email, currentPassword);
    await reauthenticateWithCredential(currentUser, credential);
    await updatePassword(currentUser, newPassword);
  }

  async function resetPassword(email) {
    await sendPasswordResetEmail(requireFirebaseAuth(), email);
  }

  return (
    <AuthContext.Provider value={{ user, loading, register, login, logout, updateProfile, changePassword, resetPassword }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
