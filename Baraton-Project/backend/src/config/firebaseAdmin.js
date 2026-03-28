const admin = require('firebase-admin');
const fs = require('fs');

function initializeFirebaseAdmin() {
  if (admin.apps && admin.apps.length) return admin.app();

  let projectId = process.env.FIREBASE_PROJECT_ID;

  // Try to derive projectId from provided service account JSON (env or file)
  if (!projectId) {
    if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
      try {
        const sa = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
        projectId = sa.project_id;
      } catch (e) {}
    } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
      try {
        const sa = JSON.parse(fs.readFileSync(process.env.GOOGLE_APPLICATION_CREDENTIALS, 'utf8'));
        projectId = sa.project_id;
      } catch (e) {}
    }
  }

  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    admin.initializeApp({
      credential: admin.credential.applicationDefault(),
      projectId,
    });
  } else if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      projectId,
    });
  } else {
    console.warn('firebase-admin: No credentials detected. Ensure GOOGLE_APPLICATION_CREDENTIALS or FIREBASE_SERVICE_ACCOUNT_JSON is set.');
    admin.initializeApp({ projectId });
  }

  return admin;
}

module.exports = { initializeFirebaseAdmin, admin };
