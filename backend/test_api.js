require('dotenv').config();
const fs = require('fs');
const FormData = require('form-data');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const jwt = require('jsonwebtoken');

async function testUploadAPI() {
  try {
    const user = await prisma.user.findFirst({
      where: { role: { code: 'COMMUNE_OFFICER' } },
      include: { role: true }
    });
    
    const token = jwt.sign({ id: user.id, role: user.role.code }, process.env.JWT_SECRET || 'your_jwt_secret', { expiresIn: '1h' });

    const form = new FormData();
    form.append('file', Buffer.from('test content'), { filename: 'test.pdf', contentType: 'application/pdf' });

    console.log("Sending POST to http://localhost:3000/api/data-repository/files/upload ...");
    const response = await fetch('http://localhost:3000/api/data-repository/files/upload', {
      method: 'POST',
      headers: {
        ...form.getHeaders(),
        'Authorization': `Bearer ${token}`
      },
      body: form
    });

    console.log("Status:", response.status);
    const text = await response.text();
    try {
      console.log("Data:", JSON.stringify(JSON.parse(text), null, 2));
    } catch (e) {
      console.log("Data:", text);
    }

  } catch (err) {
    console.error("Test error:", err);
  } finally {
    await prisma.$disconnect();
  }
}

testUploadAPI();
