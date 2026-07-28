const activityLogService = require('./activityLogService');

const getRecentActivities = async (req, res) => {
  try {
    const activities = await activityLogService.getRecentActivities(req.user);
    res.json(activities);
  } catch (error) {
    console.error('Error fetching activities:', error);
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getRecentActivities
};
