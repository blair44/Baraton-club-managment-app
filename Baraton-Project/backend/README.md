# Backend — Baraton Club Management

Quick steps to run the backend locally.

Prerequisites
- Node.js (16+) and npm

Setup
1. Install dependencies

```bash
cd backend
npm install
```

2. Credentials
- Place your `serviceAccountKey.json` next to `server.js` (already ignored by `.gitignore`).
- Alternatively set the `FIREBASE_SERVICE_ACCOUNT_JSON` env var in your shell/CI with the JSON string.

3. Environment
- Copy the project `.env` at repository root and ensure the following are set:

```
PORT=5000
NODE_ENV=development
FIREBASE_PROJECT_ID=Baraton-club-manegment-system
GOOGLE_APPLICATION_CREDENTIALS=./serviceAccountKey.json
```

Start the server

```bash
# development with auto-reload (requires nodemon)
npm run dev

# production / plain node
npm start
```

Test the API

```bash
curl http://localhost:5000/api/test
```

Notes
- Keep `serviceAccountKey.json` out of source control.
- If using Docker/CI, provide the service account JSON via `FIREBASE_SERVICE_ACCOUNT_JSON` secret.
