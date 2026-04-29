import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const locations = await prisma.location.findMany({ orderBy: { createdAt: 'desc' } });
  return NextResponse.json({ locations });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { name, address, latitude, longitude, radiusMeters } = await req.json();
  const location = await prisma.location.create({ data: { name, address, latitude, longitude, radiusMeters } });
  return NextResponse.json({ location });
}

export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id, ...data } = await req.json();
  const location = await prisma.location.update({ where: { id }, data });
  return NextResponse.json({ location });
}

export async function DELETE(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await req.json();
  await prisma.location.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
