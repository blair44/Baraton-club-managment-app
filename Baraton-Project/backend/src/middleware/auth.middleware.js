const { admin } = require('../config/firebaseAdmin');

module.exports = async function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const match = authHeader.match(/^Bearer\s+(.*)$/i);
  if (!match) return res.status(401).json({ status: 'error', message: 'Missing Authorization header' });

  const idToken = match[1];
  try {
    const decoded = await admin.auth().verifyIdToken(idToken);
    req.user = { uid: decoded.uid, email: decoded.email, firebaseClaims: decoded }; // attach useful info
    return next();
  } catch (err) {
    console.error('auth.middleware verifyIdToken error', err.message || err);
    return res.status(401).json({ status: 'error', message: 'Invalid or expired token' });
  }
};
