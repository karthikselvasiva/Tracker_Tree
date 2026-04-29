import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const year = new Date().getFullYear();
  const balances = await prisma.leaveBalance.findMany({
    where: { userId: session.userId, year },
  });

  return NextResponse.json({ balances });
}
