import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const month = parseInt(searchParams.get('month') || String(new Date().getMonth() + 1));
  const year = parseInt(searchParams.get('year') || String(new Date().getFullYear()));
  const startDate = new Date(year, month - 1, 1);
  const endDate = new Date(year, month, 0);
  const records = await prisma.attendanceRecord.findMany({
    where: { userId: session.userId, date: { gte: startDate, lte: endDate } },
    orderBy: { date: 'desc' },
  });
  return NextResponse.json({ records });
}
