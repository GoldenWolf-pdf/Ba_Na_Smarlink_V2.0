const prisma = require('../../config/prisma');

const getRecentActivities = async (user) => {
  const where = {};
  
  if (user.role?.code === 'HAMLET_OFFICER' && user.hamletId) {
    where.user = { hamletId: user.hamletId };
  } else if ((user.role?.code === 'COMMUNE_OFFICER' || user.role?.code === 'COMMUNE_STAFF') && user.villageId) {
    where.user = { villageId: user.villageId };
  }

  return await prisma.activityLog.findMany({
    where,
    take: 10,
    orderBy: { createdAt: 'desc' },
    include: {
      user: {
        select: { fullName: true, role: { select: { code: true, name: true } } }
      }
    }
  });
};

module.exports = {
  getRecentActivities
};
