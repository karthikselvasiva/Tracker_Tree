import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const month = parseInt(searchParams.get('month') || String(new Date().getMonth() + 1));
  const year = parseInt(searchParams.get('year') || String(new Date().getFullYear()));
  const startDate = new Date(year, month - 1, 1);
  const endDate = new Date(year, month, 0);

  const employees = await prisma.user.findMany({ where: { role: 'USER', isActive: true }, select: { id: true, name: true, department: true } });
  const records = await prisma.attendanceRecord.findMany({ where: { date: { gte: startDate, lte: endDate } } });
  const leaves = await prisma.leaveRequest.findMany({ where: { status: 'APPROVED', startDate: { lte: endDate }, endDate: { gte: startDate } } });

  const reports = employees.map(emp => {
    const empRecords = records.filter(r => r.userId === emp.id);
    const empLeaves = leaves.filter(l => l.userId === emp.id);
    // Count working days
    let workingDays = 0;
    const d = new Date(startDate);
    while (d <= endDate && d <= new Date()) { if (d.getDay() !== 0 && d.getDay() !== 6) workingDays++; d.setDate(d.getDate() + 1); }
    const present = empRecords.filter(r => r.status === 'PRESENT').length;
    const late = empRecords.filter(r => r.status === 'LATE').length;
    const halfDay = empRecords.filter(r => r.status === 'HALF_DAY').length;
    const leaveDays = empLeaves.reduce((sum, l) => sum + l.totalDays, 0);
    const totalHours = empRecords.reduce((sum, r) => sum + (r.totalHours || 0), 0);
    return { userName: emp.name, department: emp.department, present: present + late, absent: Math.max(0, workingDays - present - late - halfDay - leaveDays), late, halfDay, leaves: leaveDays, totalHours };
  });

  return NextResponse.json({ reports });
}
