import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithEmailAndPassword, signOut as firebaseSignOut } from 'firebase/auth';
import api, { setAuthToken } from './api';

const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY || '<YOUR_API_KEY>',
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN || '<YOUR_AUTH_DOMAIN>',
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID || 'Baraton-club-manegment-system',
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET || '<YOUR_STORAGE_BUCKET>',
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID || '<YOUR_MESSAGING_SENDER_ID>',
  appId: process.env.REACT_APP_FIREBASE_APP_ID || '<YOUR_APP_ID>'
};

let appInitialized = false;
function init() {
  if (!appInitialized) {
    initializeApp(firebaseConfig);
    appInitialized = true;
  }
}

export async function signInAnon() {
  init();
  const auth = getAuth();
  const cred = await signInAnonymously(auth);
  const idToken = await cred.user.getIdToken();
  setAuthToken(idToken);
  await api.auth.sync();
  const me = await api.users.me();
  return me.data;
}

export async function signInEmail(email, password) {
  init();
  const auth = getAuth();
  const cred = await signInWithEmailAndPassword(auth, email, password);
  const idToken = await cred.user.getIdToken();
  setAuthToken(idToken);
  await api.auth.sync();
  const me = await api.users.me();
  return me.data;
}

export async function signOut() {
  init();
  const auth = getAuth();
  await firebaseSignOut(auth);
  setAuthToken(null);
}

export default { signInAnon, signInEmail, signOut };
