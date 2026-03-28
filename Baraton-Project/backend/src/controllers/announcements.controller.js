const { getFirestore } = require('../config/firestore');
const admin = require('firebase-admin');
const { sendAnnouncementNotifications } = require('../utils/fcm');

exports.create = async (req, res) => {
  try {
    const { clubId, title, message } = req.body;
    const docRef = await getFirestore().collection('announcements').add({
      clubId,
      title,
      message,
      createdByUid: req.user.uid,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    // fetch approved members' tokens
    const membersSnap = await getFirestore().collection(`clubs/${clubId}/members`).where('status', '==', 'approved').get();
    const userUids = membersSnap.docs.map(d => d.data().userUid).filter(Boolean);

    const tokens = [];
    for (const uid of userUids) {
      const userDoc = await getFirestore().doc(`users/${uid}`).get();
      if (userDoc.exists) {
        const data = userDoc.data();
        if (Array.isArray(data.fcmTokens)) tokens.push(...data.fcmTokens);
      }
    }

    // send FCM (non-blocking; handle failures)
    if (tokens.length > 0) {
      try {
        await sendAnnouncementNotifications(tokens, { title, message });
      } catch (err) {
        console.warn('Announcements: some tokens failed', err.message || err);
      }
    }

    const doc = await docRef.get();
    return res.status(201).json({ status: 'success', data: { id: doc.id, ...doc.data() } });
  } catch (err) {
    console.error('announcements.create error', err);
    return res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

exports.list = async (req, res) => {
  try {
    const { clubId } = req.query;
    let q = getFirestore().collection('announcements').orderBy('createdAt', 'desc');
    if (clubId) q = q.where('clubId', '==', clubId);
    const snap = await q.get();
    const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    return res.json({ status: 'success', data });
  } catch (err) {
    console.error('announcements.list error', err);
    return res.status(500).json({ status: 'error', message: 'Server error' });
  }
};
