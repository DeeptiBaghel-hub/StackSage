import { getAuth } from 'firebase/auth';
import { initializeApp } from 'firebase/app';

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const configured = Object.values(config).every(Boolean);
const firebaseAuth = configured ? getAuth(initializeApp(config)) : null;

export function requireFirebaseAuth() {
  if (!firebaseAuth) {
    throw new Error('Firebase is not configured. Set the VITE_FIREBASE_* frontend environment variables.');
  }
  return firebaseAuth;
}

export { firebaseAuth };
