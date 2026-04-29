const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });


async function seed() {
  console.log('🌱 Seeding database...');

  // Clear existing data
  await prisma.settings.deleteMany();
  await prisma.holiday.deleteMany();
  await prisma.leaveBalance.deleteMany();
  await prisma.regularizeRequest.deleteMany();
  await prisma.leaveRequest.deleteMany();
  await prisma.attendanceRecord.deleteMany();
  await prisma.location.deleteMany();
  await prisma.user.deleteMany();

  const hashedAdmin = await bcrypt.hash('admin123', 12);
  const hashedUser = await bcrypt.hash('user123', 12);

  // Create admin
  const admin = await prisma.user.create({
    data: {
      email: 'admin@company.com', password: hashedAdmin, name: 'Admin User',
      role: 'ADMIN', department: 'Management', employeeId: 'EMP001', phone: '+91-9876543210',
    },
  });

  // Create employees
  const john = await prisma.user.create({
    data: {
      email: 'john@company.com', password: hashedUser, name: 'John Smith',
      role: 'USER', department: 'Engineering', employeeId: 'EMP002', phone: '+91-9876543211',
    },
  });

  const sarah = await prisma.user.create({
    data: {
      email: 'sarah@company.com', password: hashedUser, name: 'Sarah Johnson',
      role: 'USER', department: 'Design', employeeId: 'EMP003', phone: '+91-9876543212',
    },
  });

  const mike = await prisma.user.create({
    data: {
      email: 'mike@company.com', password: hashedUser, name: 'Mike Davis',
      role: 'USER', department: 'Engineering', employeeId: 'EMP004', phone: '+91-9876543213',
    },
  });

  const emily = await prisma.user.create({
    data: {
      email: 'emily@company.com', password: hashedUser, name: 'Emily Chen',
      role: 'USER', department: 'Marketing', employeeId: 'EMP005', phone: '+91-9876543214',
    },
  });

  const raj = await prisma.user.create({
    data: {
      email: 'raj@company.com', password: hashedUser, name: 'Raj Patel',
      role: 'USER', department: 'Engineering', employeeId: 'EMP006', phone: '+91-9876543215',
    },
  });

  // Create office location (Mumbai as example)
  const location = await prisma.location.create({
    data: {
      name: 'Head Office', address: 'Bandra Kurla Complex, Mumbai, Maharashtra 400051',
      latitude: 19.0596, longitude: 72.8656, radiusMeters: 300,
    },
  });

  // Create leave balances for current year
  const year = new Date().getFullYear();
  const users = [john, sarah, mike, emily, raj];
  for (const user of users) {
    await prisma.leaveBalance.createMany({
      data: [
        { userId: user.id, leaveType: 'EL', total: 15, used: 0, year },
        { userId: user.id, leaveType: 'CL', total: 12, used: 0, year },
        { userId: user.id, leaveType: 'SL', total: 10, used: 0, year },
        { userId: user.id, leaveType: 'LOP', total: 0, used: 0, year },
      ],
    });
  }
  // Admin leave balances
  await prisma.leaveBalance.createMany({
    data: [
      { userId: admin.id, leaveType: 'EL', total: 15, used: 0, year },
      { userId: admin.id, leaveType: 'CL', total: 12, used: 0, year },
      { userId: admin.id, leaveType: 'SL', total: 10, used: 0, year },
      { userId: admin.id, leaveType: 'LOP', total: 0, used: 0, year },
    ],
  });

  // Create some holidays
  await prisma.holiday.createMany({
    data: [
      { name: 'Republic Day', date: new Date(`${year}-01-26`), type: 'National' },
      { name: 'Holi', date: new Date(`${year}-03-14`), type: 'Festival' },
      { name: 'Independence Day', date: new Date(`${year}-08-15`), type: 'National' },
      { name: 'Gandhi Jayanti', date: new Date(`${year}-10-02`), type: 'National' },
      { name: 'Diwali', date: new Date(`${year}-10-20`), type: 'Festival' },
      { name: 'Christmas', date: new Date(`${year}-12-25`), type: 'Festival' },
    ],
  });

  // Create settings
  await prisma.settings.createMany({
    data: [
      { key: 'working_hours_start', value: '09:00' },
      { key: 'working_hours_end', value: '18:00' },
      { key: 'late_threshold_minutes', value: '15' },
      { key: 'half_day_hours', value: '4' },
      { key: 'full_day_hours', value: '8' },
      { key: 'auto_absent', value: 'true' },
    ],
  });

  // Create sample attendance for last 7 days
  const today = new Date();
  for (let i = 1; i <= 7; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    if (date.getDay() === 0 || date.getDay() === 6) continue; // Skip weekends
    for (const user of users) {
      const clockInHour = 8 + Math.floor(Math.random() * 2);
      const clockInMin = Math.floor(Math.random() * 60);
      const clockIn = new Date(date);
      clockIn.setHours(clockInHour, clockInMin, 0, 0);
      const clockOut = new Date(date);
      clockOut.setHours(17 + Math.floor(Math.random() * 2), Math.floor(Math.random() * 60), 0, 0);
      const hours = (clockOut.getTime() - clockIn.getTime()) / 3600000;
      const isLate = clockInHour >= 9 && clockInMin > 15;
      await prisma.attendanceRecord.create({
        data: {
          userId: user.id, date, clockIn, clockOut,
          clockInLat: 19.0596 + (Math.random() * 0.001 - 0.0005),
          clockInLng: 72.8656 + (Math.random() * 0.001 - 0.0005),
          clockOutLat: 19.0596 + (Math.random() * 0.001 - 0.0005),
          clockOutLng: 72.8656 + (Math.random() * 0.001 - 0.0005),
          locationId: location.id,
          status: isLate ? 'LATE' : 'PRESENT',
          totalHours: Math.round(hours * 100) / 100,
        },
      });
    }
  }

  // Create sample leave requests
  await prisma.leaveRequest.create({
    data: {
      userId: john.id, leaveType: 'CL', startDate: new Date(`${year}-05-05`),
      endDate: new Date(`${year}-05-06`), reason: 'Personal work at home', totalDays: 2,
      status: 'PENDING',
    },
  });
  await prisma.leaveRequest.create({
    data: {
      userId: sarah.id, leaveType: 'SL', startDate: new Date(`${year}-05-10`),
      endDate: new Date(`${year}-05-10`), reason: 'Not feeling well', totalDays: 1,
      status: 'PENDING',
    },
  });

  console.log('✅ Seed completed!');
  console.log(`   📍 Location: ${location.name} (${location.latitude}, ${location.longitude})`);
  console.log(`   👤 Admin: admin@company.com / admin123`);
  console.log(`   👥 Users: john@company.com, sarah@company.com, mike@company.com, emily@company.com, raj@company.com / user123`);
}

seed().catch(console.error).finally(() => prisma.$disconnect());
