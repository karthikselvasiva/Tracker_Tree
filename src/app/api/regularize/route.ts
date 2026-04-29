import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const requests = await prisma.regularizeRequest.findMany({
    where: { userId: session.userId }, orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json({ requests });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { date, actualClockIn, actualClockOut, reason } = await req.json();
  if (!date || !actualClockIn || !actualClockOut || !reason) {
    return NextResponse.json({ error: 'All fields required' }, { status: 400 });
  }
  const request = await prisma.regularizeRequest.create({
    data: { userId: session.userId, date: new Date(date), actualClockIn: new Date(actualClockIn), actualClockOut: new Date(actualClockOut), reason },
  });
  return NextResponse.json({ request });
}
