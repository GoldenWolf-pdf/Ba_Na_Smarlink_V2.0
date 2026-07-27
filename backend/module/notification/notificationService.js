const prisma = require('../../config/prisma');

const getNotifications = async (userId, roleCode) => {
  let whereClause = {};
  
  if (roleCode === 'ADMIN') {
    whereClause = {}; // Admin sees all
  } else if (roleCode === 'CITIZEN' || roleCode === 'VIEWER') {
    whereClause = {
      userId: userId, // Viewer only sees theirs
    };
  } else {
    // Other roles see theirs
    whereClause = {
      userId: userId,
    };
  }

  const notifications = await prisma.notification.findMany({
    where: whereClause,
    orderBy: { createdAt: 'desc' },
    include: {
      user: {
        select: { fullName: true }
      }
    }
  });

  return notifications.map(n => ({
    id: n.id,
    type: n.type,
    title: n.title,
    desc: n.content,
    time: n.createdAt.toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' }),
    unread: n.readAt === null,
    user: n.user ? n.user.fullName : 'Hệ thống'
  }));
};

const getUnreadCount = async (userId, roleCode) => {
  let whereClause = { readAt: null };
  if (roleCode !== 'ADMIN') {
    whereClause.userId = userId;
  }
  
  const count = await prisma.notification.count({
    where: whereClause
  });
  
  return count;
};

const markAsRead = async (id, userId, roleCode) => {
  if (roleCode === 'CITIZEN' || roleCode === 'VIEWER') return; // Cannot mark as read
  
  let whereClause = { id };
  if (roleCode !== 'ADMIN') {
    whereClause.userId = userId;
  }
  
  const notification = await prisma.notification.findFirst({
    where: whereClause
  });
  
  if (!notification) {
    throw new Error('Notification not found or access denied');
  }

  await prisma.notification.update({
    where: { id },
    data: { readAt: new Date() }
  });
};

const markAllAsRead = async (userId, roleCode) => {
  if (roleCode === 'CITIZEN' || roleCode === 'VIEWER') return; // Cannot mark as read
  
  let whereClause = { readAt: null };
  if (roleCode !== 'ADMIN') {
    whereClause.userId = userId;
  }
  
  await prisma.notification.updateMany({
    where: whereClause,
    data: { readAt: new Date() }
  });
};

const createNotification = async (data) => {
  return await prisma.notification.create({
    data
  });
};

module.exports = {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  createNotification
};
