const { getFirestore } = require('../config/firestore');
const admin = require('firebase-admin');

exports.list = async (req, res) => {
  try {
    const { category, status, search } = req.query;
    let q = getFirestore().collection('clubs');
    if (category) q = q.where('category', '==', category);
    if (status) q = q.where('status', '==', status);
    if (search) q = q.orderBy('name').startAt(search).endAt(search + '\uf8ff');
    const snap = await q.get();
    const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    return res.json({ status: 'success', data });
  } catch (err) {
    console.error('clubs.controller.list error', err);
    return res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

exports.get = async (req, res) => {
  try {
    const { clubId } = req.params;
    const doc = await getFirestore().doc(`clubs/${clubId}`).get();
    if (!doc.exists) return res.status(404).json({ status: 'error', message: 'Not found' });
    return res.json({ status: 'success', data: { id: doc.id, ...doc.data() } });
  } catch (err) {
    console.error('clubs.controller.get error', err);
    return res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

exports.create = async (req, res) => {
  try {
    const { name, description, category, leaderUid } = req.body;
    const docRef = await getFirestore().collection('clubs').add({
      name,
      description: description || '',
      category: category || '',
      leaderUid: leaderUid || req.user.uid,
      status: 'active',
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    const doc = await docRef.get();
    return res.status(201).json({ status: 'success', data: { id: doc.id, ...doc.data() } });
  } catch (err) {
    console.error('clubs.controller.create error', err);
    return res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

exports.update = async (req, res) => {
  try {
    const { clubId } = req.params;
    const updates = req.body;
    await getFirestore().doc(`clubs/${clubId}`).update(updates);
    const doc = await getFirestore().doc(`clubs/${clubId}`).get();
    return res.json({ status: 'success', data: { id: doc.id, ...doc.data() } });
  } catch (err) {
    console.error('clubs.controller.update error', err);
    return res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

exports.remove = async (req, res) => {
  try {
    const { clubId } = req.params;
    await getFirestore().doc(`clubs/${clubId}`).delete();
    return res.json({ status: 'success', data: null, message: 'Deleted' });
  } catch (err) {
    console.error('clubs.controller.remove error', err);
    return res.status(500).json({ status: 'error', message: 'Server error' });
  }
};
