const { admin } = require('../config/firebaseAdmin');

exports.sync = async (req, res) => {
  const uid = req.user && req.user.uid;
  if (!uid) return res.status(401).json({ status: 'error', message: 'Unauthorized' });

  const email = req.user.email || null;
  const name = (req.user.firebaseClaims && req.user.firebaseClaims.name) || null;
  const photoURL = (req.user.firebaseClaims && req.user.firebaseClaims.picture) || null;

  const userRef = admin.firestore().doc(`users/${uid}`);
  try {
    const snap = await userRef.get();
    if (!snap.exists) {
      await userRef.set({
        name,
        email,
        role: 'member',
        fcmTokens: [],
        photoURL,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    }

    const userDoc = (await userRef.get()).data();
    return res.json({ status: 'success', data: { uid, ...userDoc }, message: 'User synced' });
  } catch (err) {
    console.error('auth.controller.sync error', err);
    return res.status(500).json({ status: 'error', message: 'Server error' });
  }
};
