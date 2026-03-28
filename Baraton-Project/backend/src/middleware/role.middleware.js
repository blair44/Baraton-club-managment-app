const { getFirestore } = require('../config/firestore');

function requireRole(roles = []) {
  return async (req, res, next) => {
    const uid = req.user && req.user.uid;
    if (!uid) return res.status(401).json({ status: 'error', message: 'Unauthorized' });
    try {
      const userDoc = await getFirestore().doc(`users/${uid}`).get();
      const user = userDoc.exists ? userDoc.data() : null;
      const role = user && user.role ? user.role : 'member';
      if (roles.length === 0 || roles.includes(role)) return next();
      return res.status(403).json({ status: 'error', message: 'Forbidden: insufficient role' });
    } catch (err) {
      console.error('role.middleware error', err);
      return res.status(500).json({ status: 'error', message: 'Server error' });
    }
  };
}

module.exports = { requireRole };
