// src/App.js
import { useEffect, useState } from "react";
import { initializeApp } from "firebase/app";
import { getAuth, signInAnonymously } from "firebase/auth";
import api, { setAuthToken } from "./services/api";
import Login from './Login';
import Register from './Register';

// Firebase config from environment variables
const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY || '<YOUR_API_KEY>',
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN || '<YOUR_AUTH_DOMAIN>',
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID || 'Baraton-club-manegment-system',
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET || '<YOUR_STORAGE_BUCKET>',
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID || '<YOUR_MESSAGING_SENDER_ID>',
  appId: process.env.REACT_APP_FIREBASE_APP_ID || '<YOUR_APP_ID>'
};

function App() {
  const [status, setStatus] = useState('starting');
  const [user, setUser] = useState(null);
  const [view, setView] = useState('login');

  useEffect(() => {
    async function init() {
      try {
        // Allow skipping Firebase init for testing by setting REACT_APP_SKIP_FIREBASE=1
        if (process.env.REACT_APP_SKIP_FIREBASE === '1' || process.env.REACT_APP_SKIP_FIREBASE === 'true') {
          console.warn('Skipping Firebase init because REACT_APP_SKIP_FIREBASE is set');
          setStatus('ready');
          return;
        }

        initializeApp(firebaseConfig);
        const auth = getAuth();
        const cred = await signInAnonymously(auth);
        const idToken = await cred.user.getIdToken();
        setAuthToken(idToken);

        // sync user with backend
        await api.auth.sync();
        const me = await api.users.me();
        setUser(me.data || null);
        setStatus('ready');
      } catch (err) {
        console.error('Init error', err);
        setStatus('error');
      }
    }
    init();
  }, []);

  return (
    <div style={{ padding: "2rem", fontFamily: "sans-serif" }}>
      <h1>Backend says:</h1>
      {status === 'starting' && <p>Starting...</p>}
      {status === 'error' && <p>Error initializing app (check console)</p>}
        {status === 'ready' && (
        <div>
          {!user ? (
            <div style={{ display: 'flex', gap: 24 }}>
              <div>
                <div style={{ marginBottom: 8 }}>
                  <button onClick={() => setView('login')}>Login</button>
                  <button onClick={() => setView('register')} style={{ marginLeft: 8 }}>Register</button>
                </div>
                {view === 'login' ? (
                  <Login onLoggedIn={(u) => setUser(u)} />
                ) : (
                  <Register onRegistered={(u) => setUser(u)} />
                )}
              </div>
              <div style={{ marginLeft: 24 }}>
                <p>API is connected. You can also sign-in anonymously for quick testing.</p>
                <button onClick={async () => { try { const me = await api.users.me(); setUser(me.data); } catch(e){ console.error(e); } }}>Fetch Profile</button>
              </div>
            </div>
          ) : (
            <div>
              <p>API is connected and user synced.</p>
              <pre style={{ whiteSpace: 'pre-wrap' }}>{JSON.stringify(user, null, 2)}</pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default App;