const { getFirestore } = require('../config/firestore');

exports.overview = async (req, res) => {
  try {
    const totalClubsSnap = await getFirestore().collection('clubs').get();
    const totalUsersSnap = await getFirestore().collection('users').get();
    const pendingMembershipsSnap = await getFirestore().collectionGroup('members').where('status', '==', 'pending').get();

    // recent activities: simplistic approach — last announcements
    const recentActivitiesSnap = await getFirestore().collection('announcements').orderBy('createdAt', 'desc').limit(10).get();
    const recentActivities = recentActivitiesSnap.docs.map(d => ({ id: d.id, ...d.data() }));

    return res.json({
      status: 'success',
      data: {
        totalClubs: totalClubsSnap.size,
        totalUsers: totalUsersSnap.size,
        pendingMembershipsCount: pendingMembershipsSnap.size,
        recentActivities,
      }
    });
  } catch (err) {
    console.error('admin.controller.overview error', err);
    return res.status(500).json({ status: 'error', message: 'Server error' });
  }
};
