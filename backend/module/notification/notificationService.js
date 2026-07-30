const prisma = require('../../config/prisma');

const getNotifications = async (userId, roleCode) => {
  let whereClause = {};
  
  if (roleCode === 'ADMIN') {
    whereClause = {}; // Admin sees all
  } else {
    // Strictly filter by userId AND verify the user's role/hamlet context
    whereClause = {
      userId: userId,
      user: {
        role: { code: roleCode }
      }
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
    whereClause.user = {
      role: { code: roleCode }
    };
  }
  
  const count = await prisma.notification.count({
    where: whereClause
  });
  
  return count;
};

const markAsRead = async (id, userId, roleCode) => {
  
  let whereClause = { id };
  if (roleCode !== 'ADMIN') {
    whereClause.userId = userId;
    whereClause.user = {
      role: { code: roleCode }
    };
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
  
  let whereClause = { readAt: null };
  if (roleCode !== 'ADMIN') {
    whereClause.userId = userId;
    whereClause.user = {
      role: { code: roleCode }
    };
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
