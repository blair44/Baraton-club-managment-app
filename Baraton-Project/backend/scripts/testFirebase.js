const { initializeFirebaseAdmin, admin } = require('../src/config/firebaseAdmin');

async function testFirestore() {
  initializeFirebaseAdmin();
  try {
    const db = admin.firestore();
    const cols = await db.listCollections();
    console.log('Firestore reachable — collections:', cols.length);
    process.exit(0);
  } catch (err) {
    console.error('firebase test error', err);
    process.exit(2);
  }
}

testFirestore();
