const notificationService = require('./notificationService');

const getNotifications = async (req, res) => {
  try {
    const userId = req.user.id;
    const roleCode = req.user.role.code;
    const notifications = await notificationService.getNotifications(userId, roleCode);
    res.json(notifications);
  } catch (error) {
    console.error('Error getting notifications:', error);
    res.status(500).json({ error: error.message });
  }
};

const getUnreadCount = async (req, res) => {
  try {
    const userId = req.user.id;
    const roleCode = req.user.role.code;
    const count = await notificationService.getUnreadCount(userId, roleCode);
    res.json({ unreadCount: count });
  } catch (error) {
    console.error('Error getting unread count:', error);
    res.status(500).json({ error: error.message });
  }
};

const markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const roleCode = req.user.role.code;
    
    if (roleCode === 'CITIZEN' || roleCode === 'VIEWER') {
      return res.status(403).json({ error: 'Viewers cannot mark notifications as read.' });
    }
    
    await notificationService.markAsRead(id, userId, roleCode);
    res.json({ success: true });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    res.status(500).json({ error: error.message });
  }
};

const markAllAsRead = async (req, res) => {
  try {
    const userId = req.user.id;
    const roleCode = req.user.role.code;
    
    if (roleCode === 'CITIZEN' || roleCode === 'VIEWER') {
      return res.status(403).json({ error: 'Viewers cannot mark notifications as read.' });
    }
    
    await notificationService.markAllAsRead(userId, roleCode);
    res.json({ success: true });
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead
};
