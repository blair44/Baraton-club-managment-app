Project title (display): Baraton Club & Membership Management System

Repository name (recommended): baraton-club-management-system

Firebase project id: baraton-clubs-app

Monorepo root: Baraton-Project/

High-level architecture
- Client: React Native (Expo) mobile app (Android & iOS)
- Backend: Node.js + Express REST API (verifies Firebase ID tokens; orchestrates Firestore reads/writes; sends FCM)
- Auth & Messaging: Firebase Authentication + Firebase Cloud Messaging (FCM)
- Data: Firebase Firestore (NoSQL, real-time)
- Deployment: Backend on Render/Railway/Heroku; Expo (EAS) builds for production mobile bundles

Quickstart
1. Backend
- cd Baraton-Project/backend
- cp .env.example .env and set values (do not commit service account keys)
- npm install
- npm run dev
- open http://localhost:5000/api/test

2. Frontend (React web or Expo mobile)
- cd Baraton-Project/frontend
- create a `.env.local` or `.env` based on `./.env.example` and fill values (see `frontend/.env.example`)
- npm install
- npm start (React web) or `npx expo start --lan` for Expo mobile projects
- The app uses `REACT_APP_API_URL` to contact the backend. For mobile testing set that to your machine IP (hotspot/lan) or use a tunnel (ngrok).

Files created by this scaffold
- backend/server.js
- backend/src/config/firebaseAdmin.js
- backend/src/middleware/auth.middleware.js
- backend/package.json
- frontend/src/services/firebaseClient.js
- infra/firebase/firestore.rules
- .env.example

Notes
- Use Firebase project id exactly: `baraton-clubs-app` (this repository contains example service account JSON referencing that project).
- Do NOT commit service account JSON or real credentials to source control. Keep `serviceAccountKey.json` and any private secrets out of the repo and use environment variables or CI/CD secrets in production.
- To enable anonymous sign-in (required by the frontend default flow):
	1. Open the Firebase Console → Authentication → Sign-in method.
	2. Enable the "Anonymous" provider and click Save.
	3. Restart your frontend app so the auth flow can succeed.

Security update: prefer server-side profile writes
- Client SDKs no longer write `users/{uid}` directly in our recommended setup. The server exposes `POST /api/users` which accepts { name, email, role } and writes the profile using the admin SDK. This keeps role assignment and sensitive updates under server control.
- Firestore rules in `infra/firebase/firestore.rules` have been tightened: clients may read their own profile but cannot create/update/delete user docs directly.

If you'd like, I can prepare a one-command dev start script or add tooling to manage credentials more securely.
