require('dotenv').config();
const fs = require('fs');
const path = require('path');
const storageService = require('./services/storage.service');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function testUpload() {
  try {
    const file = {
      buffer: Buffer.from("test content"),
      originalname: "test.pdf",
      mimetype: "application/pdf",
      size: 12
    };

    console.log("Mocking user 1 for test...");
    const user = await prisma.user.findFirst();
    
    console.log("Uploading to storage service...");
    const prefix = `repository/${new Date().getFullYear()}/${user.id}`;
    const uploadResult = await storageService.uploadFile(file, prefix);
    
    console.log("Storage Service Result:", uploadResult);

    console.log("Creating attachment in DB...");
    const attachment = await prisma.attachment.create({
      data: {
        fileName: uploadResult.fileName,
        storageKey: uploadResult.storageKey,
        mimeType: uploadResult.mimeType,
        fileSize: uploadResult.fileSize,
        checksum: uploadResult.checksum,
        folderId: null
      }
    });

    console.log("DB Attachment created:", attachment);
    
  } catch (err) {
    console.error("Test Error:", err);
  } finally {
    await prisma.$disconnect();
  }
}

testUpload();
