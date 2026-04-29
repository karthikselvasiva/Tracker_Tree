import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const today = new Date(); today.setHours(0, 0, 0, 0);
  const totalEmployees = await prisma.user.count({ where: { role: 'USER', isActive: true } });
  const todayRecords = await prisma.attendanceRecord.findMany({ where: { date: today } });
  const presentToday = todayRecords.filter(r => r.status === 'PRESENT' || r.status === 'LATE').length;
  const lateToday = todayRecords.filter(r => r.status === 'LATE').length;

  // On leave today
  const onLeave = await prisma.leaveRequest.count({
    where: { status: 'APPROVED', startDate: { lte: today }, endDate: { gte: today } },
  });

  const absentToday = totalEmployees - presentToday - onLeave;
  const pendingLeaves = await prisma.leaveRequest.count({ where: { status: 'PENDING' } });
  const pendingRegularize = await prisma.regularizeRequest.count({ where: { status: 'PENDING' } });

  // Get pending leave details
  const pendingLeaveList = await prisma.leaveRequest.findMany({
    where: { status: 'PENDING' },
    include: { user: { select: { name: true } } },
    orderBy: { createdAt: 'desc' },
    take: 10,
  });

  return NextResponse.json({
    stats: { totalEmployees, presentToday, absentToday: Math.max(0, absentToday), lateToday, onLeave, pendingLeaves, pendingRegularize },
    pendingLeaves: pendingLeaveList.map(l => ({ ...l, userName: l.user.name })),
  });
}
