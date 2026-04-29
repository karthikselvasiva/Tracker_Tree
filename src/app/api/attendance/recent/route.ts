import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const records = await prisma.attendanceRecord.findMany({
    where: { userId: session.userId },
    orderBy: { date: 'desc' },
    take: 10,
  });

  return NextResponse.json({ records });
}
