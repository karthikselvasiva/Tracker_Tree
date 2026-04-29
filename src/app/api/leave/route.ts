import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const requests = await prisma.leaveRequest.findMany({
    where: { userId: session.userId },
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json({ requests });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { leaveType, startDate, endDate, reason } = await req.json();
  if (!leaveType || !startDate || !endDate || !reason) {
    return NextResponse.json({ error: 'All fields required' }, { status: 400 });
  }
  const start = new Date(startDate);
  const end = new Date(endDate);
  if (end < start) return NextResponse.json({ error: 'End date must be after start date' }, { status: 400 });
  // Calculate working days
  let days = 0;
  const current = new Date(start);
  while (current <= end) {
    if (current.getDay() !== 0 && current.getDay() !== 6) days++;
    current.setDate(current.getDate() + 1);
  }
  // Check balance
  const year = start.getFullYear();
  const balance = await prisma.leaveBalance.findUnique({
    where: { userId_leaveType_year: { userId: session.userId, leaveType, year } },
  });
  if (leaveType !== 'LOP' && balance && (balance.total - balance.used) < days) {
    return NextResponse.json({ error: `Insufficient ${leaveType} balance. Available: ${balance.total - balance.used}` }, { status: 400 });
  }
  const request = await prisma.leaveRequest.create({
    data: { userId: session.userId, leaveType, startDate: start, endDate: end, reason, totalDays: days },
  });
  return NextResponse.json({ request });
}
