import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const holidays = await prisma.holiday.findMany({ orderBy: { date: 'asc' } });
  return NextResponse.json({ holidays });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { name, date, type } = await req.json();
  const holiday = await prisma.holiday.create({ data: { name, date: new Date(date), type } });
  return NextResponse.json({ holiday });
}

export async function DELETE(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await req.json();
  await prisma.holiday.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
