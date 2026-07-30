const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.findMany({ include: { role: true } });
  console.log(users.map(u => ({ email: u.email, roleCode: u.role.code })));
}

main().finally(() => prisma.$disconnect());
