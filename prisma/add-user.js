const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function addUser() {
  const pwd = await bcrypt.hash('Test@123', 12);
  const user = await prisma.user.upsert({
    where: { email: 'karthikselvasiva16@gmail.com' },
    update: { password: pwd },
    create: {
      email: 'karthikselvasiva16@gmail.com',
      password: pwd,
      name: 'Karthik Selvasiva',
      role: 'ADMIN',
      department: 'Management',
      employeeId: 'EMP000',
      phone: '+91-9876543200',
    },
  });

  const year = new Date().getFullYear();
  const existing = await prisma.leaveBalance.findMany({ where: { userId: user.id, year } });
  if (existing.length === 0) {
    await prisma.leaveBalance.createMany({
      data: [
        { userId: user.id, leaveType: 'EL', total: 15, used: 0, year },
        { userId: user.id, leaveType: 'CL', total: 12, used: 0, year },
        { userId: user.id, leaveType: 'SL', total: 10, used: 0, year },
        { userId: user.id, leaveType: 'LOP', total: 0, used: 0, year },
      ],
    });
  }

  console.log('✅ User created:', user.email, '| Role:', user.role);
  await prisma.$disconnect();
  pool.end();
}

addUser().catch(console.error);
