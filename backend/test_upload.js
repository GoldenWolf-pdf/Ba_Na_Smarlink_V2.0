const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const jwt = require('jsonwebtoken');
require('dotenv').config();
const fs = require('fs');
const FormData = require('form-data');
const fetch = require('node-fetch');

async function test() {
  try {
    const user = await prisma.user.findFirst({ where: { role: { code: 'HAMLET_LEADER' } } });
    if (!user) { console.log('No HAMLET_LEADER found'); return; }
    
    const task = await prisma.reportTask.findFirst({
      where: { villageId: user.villageId },
      orderBy: { createdAt: 'desc' }
    });

    if (!task) { console.log('No Task found'); return; }

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET || 'fallback_secret', { expiresIn: '1d' });

    console.log('--- 1. Upload Attachment ---');
    fs.writeFileSync('test_upload.txt', 'This is a test document');
    // Wait, the file extension must be allowed: .pdf, .doc, .docx, .jpg, .jpeg, .png, .xls, .xlsx
    fs.writeFileSync('test_upload.pdf', 'Mock PDF content');
    
    const formData = new FormData();
    formData.append('file', fs.createReadStream('test_upload.pdf'));

    const res1 = await fetch(`http://localhost:3000/api/reports/submissions/${task.id}/attachments`, {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + token, ...formData.getHeaders() },
      body: formData
    });
    
    console.log('Upload status:', res1.status);
    const attachment = await res1.json();
    console.log('Upload response:', attachment);

    if (res1.ok && attachment.id) {
      console.log('--- 2. Delete Attachment ---');
      const res2 = await fetch(`http://localhost:3000/api/reports/submissions/${task.id}/attachments/${attachment.id}`, {
        method: 'DELETE',
        headers: { 'Authorization': 'Bearer ' + token }
      });
      console.log('Delete status:', res2.status);
      console.log('Delete response:', await res2.text());
    }

  } catch (err) {
    console.error(err);
  } finally {
    await prisma.$disconnect();
  }
}
test();
