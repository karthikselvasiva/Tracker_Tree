import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { getSession, hashPassword } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const employees = await prisma.user.findMany({ orderBy: { createdAt: 'desc' }, select: { id: true, name: true, email: true, department: true, employeeId: true, phone: true, role: true, isActive: true, createdAt: true } });
  return NextResponse.json({ employees });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { name, email, password, department, employeeId, phone, role } = await req.json();
  if (!name || !email || !password || !employeeId) return NextResponse.json({ error: 'Required fields missing' }, { status: 400 });
  const exists = await prisma.user.findFirst({ where: { OR: [{ email }, { employeeId }] } });
  if (exists) return NextResponse.json({ error: 'Email or Employee ID already exists' }, { status: 400 });
  const hashed = await hashPassword(password);
  const user = await prisma.user.create({ data: { name, email, password: hashed, department, employeeId, phone: phone || null, role: role || 'USER' } });
  // Create leave balances
  const year = new Date().getFullYear();
  await prisma.leaveBalance.createMany({ data: [
    { userId: user.id, leaveType: 'EL', total: 15, used: 0, year },
    { userId: user.id, leaveType: 'CL', total: 12, used: 0, year },
    { userId: user.id, leaveType: 'SL', total: 10, used: 0, year },
    { userId: user.id, leaveType: 'LOP', total: 0, used: 0, year },
  ]});
  return NextResponse.json({ user: { id: user.id, name: user.name, email: user.email } });
}

export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const data = await req.json();
  const { id, password, ...rest } = data;
  if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });
  const updateData: Record<string, unknown> = { ...rest };
  if (password) updateData.password = await hashPassword(password);
  const user = await prisma.user.update({ where: { id }, data: updateData });
  return NextResponse.json({ user: { id: user.id, name: user.name } });
}
