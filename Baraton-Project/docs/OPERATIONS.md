# Operations & Local Development

This file collects common commands and maintenance steps for the Baraton project.

Prereqs
- Node.js 18+ (LTS recommended)
- npm
- For mobile testing: Expo CLI (installed via project devDependencies or run via `npx expo`)

Start Backend (development)
1. Open a terminal and run:

```bash
cd backend
cp .env.example .env
# fill .env with your service account path or JSON
npm install
npm run dev
```

Start Frontend (web / dev)
```bash
cd frontend
cp .env.example .env.local
# fill values (set REACT_APP_API_URL to your machine IP when testing on phone)
npm install
npm start
```

Start Frontend (Expo mobile)
```bash
cd BaratonApp   # or frontend if your mobile app is here
npm install
npx expo start --lan
```

Testing from a Phone (hotspot / LAN)
- Find your machine IP: `ipconfig` (Windows) → use IPv4 for the active adapter (example: `192.168.137.1`).
- Set `REACT_APP_API_URL` to `http://<MACHINE_IP>:5000` in `frontend/.env.local`.
- Start backend and frontend and open app on phone via Expo QR or `http://<MACHINE_IP>:3000`.

Enable Firebase Anonymous Auth
1. Open Firebase Console → Project → Authentication → Sign-in method
2. Enable "Anonymous" and Save
3. Restart frontend so the auth flow can succeed

Security notes
- Never commit `serviceAccountKey.json` or real `.env` files.
- Use `GOOGLE_APPLICATION_CREDENTIALS` or `FIREBASE_SERVICE_ACCOUNT_JSON` in CI/CD secrets.

Troubleshooting
- If the frontend shows "Error initializing app (check console)", open browser DevTools Console and copy the full error.
- If Firestore permission errors occur, verify the `projectId` in your service account and the Firebase project settings.
