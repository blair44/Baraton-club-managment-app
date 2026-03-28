// Lightweight test: call users.controller.upsert directly with a mock req/res
const usersController = require('../src/controllers/users.controller');
const { initializeFirebaseAdmin } = require('../src/config/firebaseAdmin');
const fs = require('fs');

// If GOOGLE_APPLICATION_CREDENTIALS is not set, try to set it to the local serviceAccountKey.json
const credPath = __dirname + '/../serviceAccountKey.json';
if (!process.env.GOOGLE_APPLICATION_CREDENTIALS && fs.existsSync(credPath)) {
  process.env.GOOGLE_APPLICATION_CREDENTIALS = credPath;
}

// ensure admin SDK initialized for this script
initializeFirebaseAdmin();

function mockRes() {
  let statusCode = 200;
  const body = {};
  return {
    status(code) { statusCode = code; return this; },
    json(obj) { console.log('response', statusCode, JSON.stringify(obj, null, 2)); return obj; }
  };
}

async function run() {
  // Replace with a UID that exists or will be used for testing
  const req = { user: { uid: 'test-local-user', email: null }, body: { name: 'Test User', email: 'test@example.com', role: 'member' } };
  const res = mockRes();
  try {
    await usersController.upsert(req, res);
    console.log('upsert test completed');
  } catch (err) {
    console.error('testUserUpsert error', err);
  }
}

run();
