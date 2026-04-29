import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const requests = await prisma.regularizeRequest.findMany({
    include: { user: { select: { name: true } } },
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json({ requests: requests.map(r => ({ ...r, userName: r.user.name })) });
}

export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id, status, adminRemarks } = await req.json();
  const request = await prisma.regularizeRequest.update({
    where: { id }, data: { status, adminRemarks, approvedById: session.userId },
  });
  // If approved, update the attendance record
  if (status === 'APPROVED') {
    const date = new Date(request.date); date.setHours(0, 0, 0, 0);
    const totalHours = (new Date(request.actualClockOut).getTime() - new Date(request.actualClockIn).getTime()) / 3600000;
    await prisma.attendanceRecord.upsert({
      where: { userId_date: { userId: request.userId, date } },
      update: { clockIn: request.actualClockIn, clockOut: request.actualClockOut, totalHours: Math.round(totalHours * 100) / 100, status: 'PRESENT' },
      create: { userId: request.userId, date, clockIn: request.actualClockIn, clockOut: request.actualClockOut, totalHours: Math.round(totalHours * 100) / 100, status: 'PRESENT' },
    });
  }
  return NextResponse.json({ request });
}
