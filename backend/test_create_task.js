const { PrismaClient } = require('@prisma/client');
const jwt = require('./utils/jwt');
const prisma = new PrismaClient();

async function test() {
  const user = await prisma.user.findUnique({where: {email: 'canboxa@banasl.gov.vn'}});
  const token = jwt.generateToken({ id: user.id });
  
  const res = await fetch('http://localhost:3000/api/report-tasks', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      title: 'Test',
      description: 'Test task',
      dueDate: new Date().toISOString(),
      status: 'DRAFT'
    })
  });
  
  const data = await res.json();
  console.log('Status:', res.status);
  console.log('Response:', data);
}

test().finally(() => prisma.$disconnect());
