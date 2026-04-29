import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id, status, adminRemarks } = await req.json();
  if (!id || !status) return NextResponse.json({ error: 'ID and status required' }, { status: 400 });

  const leave = await prisma.leaveRequest.update({
    where: { id },
    data: { status, adminRemarks, approvedById: session.userId },
  });

  // Update leave balance if approved
  if (status === 'APPROVED') {
    const year = new Date(leave.startDate).getFullYear();
    await prisma.leaveBalance.update({
      where: { userId_leaveType_year: { userId: leave.userId, leaveType: leave.leaveType, year } },
      data: { used: { increment: leave.totalDays } },
    });
  }

  return NextResponse.json({ leave });
}
