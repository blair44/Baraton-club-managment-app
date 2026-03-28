const { getFirestore } = require('../config/firestore');
const admin = require('firebase-admin');

exports.createSession = async (req, res) => {
  try {
    const { clubId, eventName, date } = req.body;
    const docRef = await getFirestore().collection('attendance_sessions').add({
      clubId,
      eventName,
      date: date ? admin.firestore.Timestamp.fromDate(new Date(date)) : admin.firestore.FieldValue.serverTimestamp(),
      createdByUid: req.user.uid,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    const doc = await docRef.get();
    return res.status(201).json({ status: 'success', data: { id: doc.id, ...doc.data() } });
  } catch (err) {
    console.error('attendance.createSession error', err);
    return res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

exports.listSessions = async (req, res) => {
  try {
    const { clubId } = req.query;
    let q = getFirestore().collection('attendance_sessions');
    if (clubId) q = q.where('clubId', '==', clubId).orderBy('date', 'desc');
    const snap = await q.get();
    const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    return res.json({ status: 'success', data });
  } catch (err) {
    console.error('attendance.listSessions error', err);
    return res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

exports.bulkRecords = async (req, res) => {
  try {
    const { sessionId, records } = req.body;
    if (!sessionId || !records) return res.status(400).json({ status: 'error', message: 'sessionId and records required' });
    const batch = getFirestore().batch();
    const baseRef = getFirestore().collection(`attendance_sessions/${sessionId}/records`);
    records.forEach(r => {
      const ref = baseRef.doc();
      batch.set(ref, { userUid: r.userUid, status: r.status, recordedAt: admin.firestore.FieldValue.serverTimestamp() });
    });
    await batch.commit();
    return res.json({ status: 'success', message: 'Records saved' });
  } catch (err) {
    console.error('attendance.bulkRecords error', err);
    return res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

exports.getRecords = async (req, res) => {
  try {
    const { userUid, clubId, sessionId } = req.query;
    let results = [];
    if (sessionId) {
      const snap = await getFirestore().collection(`attendance_sessions/${sessionId}/records`).get();
      results = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    } else {
      // top-level query across records (collectionGroup)
      let q = getFirestore().collectionGroup('records');
      if (userUid) q = q.where('userUid', '==', userUid);
      const snap = await q.get();
      results = snap.docs.map(d => ({ id: d.id, path: d.ref.path, ...d.data() }));
    }
    return res.json({ status: 'success', data: results });
  } catch (err) {
    console.error('attendance.getRecords error', err);
    return res.status(500).json({ status: 'error', message: 'Server error' });
  }
};
