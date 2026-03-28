const { admin } = require('../config/firebaseAdmin');

async function sendAnnouncementNotifications(tokens, payload) {
  if (!tokens || tokens.length === 0) return { successCount: 0, failureCount: 0 };
  try {
    const message = {
      notification: {
        title: payload.title,
        body: payload.message,
      },
      tokens,
      data: payload.data || {},
    };
    const resp = await admin.messaging().sendMulticast(message);
    return resp;
  } catch (err) {
    console.error('fcm.sendAnnouncementNotifications error', err);
    throw err;
  }
}

module.exports = { sendAnnouncementNotifications };
