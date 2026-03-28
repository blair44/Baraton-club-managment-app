const { getFirestore } = require('../config/firestore');
const { admin } = require('../config/firebaseAdmin');

exports.me = async (req, res) => {
  const uid = req.user && req.user.uid;
  if (!uid) return res.status(401).json({ status: 'error', message: 'Unauthorized' });
  try {
    const doc = await getFirestore().doc(`users/${uid}`).get();
    if (!doc.exists) return res.status(404).json({ status: 'error', message: 'User not found' });
    const data = doc.data();
    return res.json({ status: 'success', data });
  } catch (err) {
    console.error('users.controller.me error', err);
    return res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

exports.upsert = async (req, res) => {
  const uid = req.user && req.user.uid;
  if (!uid) return res.status(401).json({ status: 'error', message: 'Unauthorized' });
  try {
    const { name, email, role } = req.body || {};

    if (!name && !email && !role) {
      return res.status(400).json({ status: 'error', message: 'At least one of name, email or role is required' });
    }

    // Basic validation & sanitization
    const payload = {};
    if (name) {
      const clean = String(name).trim();
      if (clean.length < 2 || clean.length > 100) return res.status(400).json({ status: 'error', message: 'Name must be 2-100 characters' });
      payload.name = clean;
    }

    if (email) {
      const cleanEmail = String(email).trim().toLowerCase();
      // If token contains email, enforce that it matches the signed-in user
      if (req.user.email && req.user.email.toLowerCase() !== cleanEmail) {
        return res.status(403).json({ status: 'error', message: 'Email does not match authenticated user' });
      }
      // basic email structure check
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(cleanEmail)) return res.status(400).json({ status: 'error', message: 'Invalid email' });
      payload.email = cleanEmail;
    }

    if (role) {
      const allowed = ['member', 'officer', 'admin'];
      if (!allowed.includes(role)) return res.status(400).json({ status: 'error', message: 'Invalid role' });
      payload.role = role;
    }

    payload.updatedAt = admin.firestore.FieldValue.serverTimestamp();

    const docRef = getFirestore().doc(`users/${uid}`);
    await docRef.set(payload, { merge: true });
    const doc = await docRef.get();
    return res.json({ status: 'success', data: doc.data() });
  } catch (err) {
    console.error('users.controller.upsert error', err);
    return res.status(500).json({ status: 'error', message: 'Server error' });
  }
};
