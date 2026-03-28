const { admin } = require('./firebaseAdmin');

function getFirestore() {
  return admin.firestore();
}

module.exports = { getFirestore };
