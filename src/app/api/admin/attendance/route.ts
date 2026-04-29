import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const dateStr = searchParams.get('date') || new Date().toISOString().split('T')[0];
  const date = new Date(dateStr); date.setHours(0, 0, 0, 0);
  const records = await prisma.attendanceRecord.findMany({
    where: { date },
    include: { user: { select: { name: true, department: true } } },
    orderBy: { clockIn: 'asc' },
  });
  return NextResponse.json({ records: records.map(r => ({ ...r, userName: r.user.name, department: r.user.department })) });
}
