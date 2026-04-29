import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const year = new Date().getFullYear();
  const employees = await prisma.user.findMany({ where: { isActive: true }, select: { id: true, name: true, department: true, leaveBalances: { where: { year } } } });
  return NextResponse.json({ users: employees.map(e => ({ userId: e.id, userName: e.name, department: e.department, balances: e.leaveBalances.map(b => ({ leaveType: b.leaveType, total: b.total, used: b.used })) })) });
}

export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { users } = await req.json();
  const year = new Date().getFullYear();
  for (const u of users) {
    for (const b of u.balances) {
      await prisma.leaveBalance.upsert({
        where: { userId_leaveType_year: { userId: u.userId, leaveType: b.leaveType, year } },
        update: { total: b.total, used: b.used },
        create: { userId: u.userId, leaveType: b.leaveType, total: b.total, used: b.used, year },
      });
    }
  }
  return NextResponse.json({ success: true });
}
