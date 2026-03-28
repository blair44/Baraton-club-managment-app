const { getFirestore } = require('../config/firestore');
const admin = require('firebase-admin');

exports.requestJoin = async (req, res) => {
  try {
    const { clubId } = req.body;
    const uid = req.user.uid;
    const membersRef = getFirestore().collection(`clubs/${clubId}/members`);
    // Auto-approve join requests to streamline onboarding
    const docRef = await membersRef.add({
      userUid: uid,
      status: 'approved',
      joinedAt: admin.firestore.FieldValue.serverTimestamp(),
      approvedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    return res.status(201).json({ status: 'success', data: { id: docRef.id } });
  } catch (err) {
    console.error('memberships.requestJoin error', err);
    return res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

exports.list = async (req, res) => {
  try {
    const { clubId, userUid } = req.query;
    let results = [];
    if (clubId) {
      const snap = await getFirestore().collection(`clubs/${clubId}/members`).get();
      results = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    } else if (userUid) {
      const snap = await getFirestore().collectionGroup('members').where('userUid', '==', userUid).get();
      results = snap.docs.map(d => ({ id: d.id, path: d.ref.path, ...d.data() }));
    }
    return res.json({ status: 'success', data: results });
  } catch (err) {
    console.error('memberships.list error', err);
    return res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

exports.update = async (req, res) => {
  try {
    const { membershipId } = req.params;
    const { status } = req.body;
    // membershipId assumed to be full path or club member doc id; simplest approach: require clubId in body
    const { clubId } = req.body;
    if (!clubId) return res.status(400).json({ status: 'error', message: 'clubId required' });
    const docRef = getFirestore().doc(`clubs/${clubId}/members/${membershipId}`);
    await docRef.update({ status });
    const doc = await docRef.get();
    return res.json({ status: 'success', data: { id: doc.id, ...doc.data() } });
  } catch (err) {
    console.error('memberships.update error', err);
    return res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

exports.remove = async (req, res) => {
  try {
    const { membershipId } = req.params;
    const { clubId } = req.query;
    if (!clubId) return res.status(400).json({ status: 'error', message: 'clubId required' });
    await getFirestore().doc(`clubs/${clubId}/members/${membershipId}`).delete();
    return res.json({ status: 'success', message: 'Removed' });
  } catch (err) {
    console.error('memberships.remove error', err);
    return res.status(500).json({ status: 'error', message: 'Server error' });
  }
};
