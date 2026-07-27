const fetch = require('node-fetch');
const { PrismaClient } = require('@prisma/client');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const prisma = new PrismaClient();

async function testDashboard() {
  try {
    const user = await prisma.user.findFirst({ where: { role: { code: 'VILLAGE_LEADER' } } });
    if (!user) { console.log('No VILLAGE_LEADER found'); return; }
    
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET || 'fallback_secret', { expiresIn: '1d' });

    console.log('--- Get Dashboard Data ---');
    const res = await fetch('http://localhost:3000/api/dashboard', {
      headers: { 'Authorization': 'Bearer ' + token }
    });
    
    console.log('Status:', res.status);
    const data = await res.json();
    console.log('Response:', JSON.stringify(data, null, 2));

  } catch (err) {
    console.error(err);
  } finally {
    await prisma.$disconnect();
  }
}
testDashboard();
