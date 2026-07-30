const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkAttachments() {
  try {
    const count = await prisma.attachment.count();
    console.log("Total attachments in DB:", count);
    const files = await prisma.attachment.findMany({
      take: 5,
      orderBy: { uploadedAt: 'desc' },
      select: { id: true, fileName: true, storageKey: true }
    });
    console.log("Latest files in DB:", files);
  } catch (error) {
    console.error("DB Error:", error);
  } finally {
    await prisma.$disconnect();
  }
}

checkAttachments();
