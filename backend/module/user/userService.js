const prisma = require('../../config/prisma');

const getAllUsers = async (userRole, villageId) => {
  const where = { deletedAt: null };

  if (userRole === 'COMMUNE_OFFICER' && villageId) {
    where.villageId = villageId;
  }
  // Admin sees all, Hamlet Officer maybe shouldn't see this or only sees their hamlet (we'll restrict at route level)

  return await prisma.user.findMany({
    where,
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      status: true,
      lastLogin: true,
      role: { select: { code: true, name: true } },
      village: { select: { id: true, name: true } },
      hamlet: { select: { id: true, name: true } },
    },
    orderBy: { createdAt: 'desc' }
  });
};

module.exports = {
  getAllUsers
};
