require('dotenv').config();
const { initializeFirebaseAdmin, admin } = require('./src/config/firebaseAdmin');
const { getFirestore } = require('./src/config/firestore');

initializeFirebaseAdmin();

async function seed() {
  const firestore = getFirestore();
  let adminUid = process.env.SEED_ADMIN_UID;
  // If no SEED_ADMIN_UID provided, create a service user via firebase-admin
  if (!adminUid) {
    console.log('No SEED_ADMIN_UID provided; creating a seed admin user');
    const email = process.env.SEED_ADMIN_EMAIL || `seed-admin-${Date.now()}@example.com`;
    try {
      const userRecord = await admin.auth().createUser({ email, password: process.env.SEED_ADMIN_PASSWORD || 'ChangeMe123!' });
      adminUid = userRecord.uid;
      console.log('Created seed admin user', email, adminUid);
    } catch (err) {
      console.error('Failed to create admin user', err);
      process.exit(1);
    }
  }

  // create or update admin user doc
  const adminRef = firestore.doc(`users/${adminUid}`);
  await adminRef.set({
    name: process.env.SEED_ADMIN_NAME || 'Seed Admin',
    email: process.env.SEED_ADMIN_EMAIL || 'admin@example.com',
    role: 'admin',
    fcmTokens: [],
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  }, { merge: true });

  // create sample clubs
  const clubs = [
    { name: 'Chess Club', description: 'Chess enthusiasts', category: 'Sports', leaderUid: adminUid },
    { name: 'Debate Club', description: 'Public speaking and debate', category: 'Arts', leaderUid: adminUid }
  ];
  for (const c of clubs) {
    await firestore.collection('clubs').add({ ...c, status: 'active', createdAt: admin.firestore.FieldValue.serverTimestamp() });
  }

  console.log('Seed complete');
  process.exit(0);
}

seed().catch(err => {
  console.error('Seed error', err);
  process.exit(1);
});
