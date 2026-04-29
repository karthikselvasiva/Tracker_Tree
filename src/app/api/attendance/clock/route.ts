import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { getSession } from '@/lib/auth';
import { isWithinGeofence } from '@/lib/geofence';

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { latitude, longitude, action } = await req.json();
  if (!latitude || !longitude) {
    return NextResponse.json({ error: 'Location required' }, { status: 400 });
  }

  // Get active locations
  const locations = await prisma.location.findMany({ where: { isActive: true } });
  if (locations.length === 0) {
    return NextResponse.json({ error: 'No office locations configured' }, { status: 400 });
  }

  // Check geofence for any active location
  let closestDistance = Infinity;
  let withinAny = false;
  let matchedLocation = locations[0];

  for (const loc of locations) {
    const result = isWithinGeofence(latitude, longitude, loc.latitude, loc.longitude, loc.radiusMeters);
    if (result.distance < closestDistance) {
      closestDistance = result.distance;
      matchedLocation = loc;
    }
    if (result.isWithin) {
      withinAny = true;
      matchedLocation = loc;
      closestDistance = result.distance;
      break;
    }
  }

  if (!withinAny) {
    return NextResponse.json({
      error: `You are ${closestDistance}m away from ${matchedLocation.name}. Must be within ${matchedLocation.radiusMeters}m.`,
      distance: closestDistance,
    }, { status: 403 });
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const now = new Date();

  // Get settings for late threshold
  const lateThreshold = await prisma.settings.findUnique({ where: { key: 'late_threshold_minutes' } });
  const workStart = await prisma.settings.findUnique({ where: { key: 'working_hours_start' } });
  const lateMinutes = parseInt(lateThreshold?.value || '15');
  const [startH, startM] = (workStart?.value || '09:00').split(':').map(Number);

  if (action === 'clock-in') {
    const existing = await prisma.attendanceRecord.findUnique({
      where: { userId_date: { userId: session.userId, date: today } },
    });
    if (existing?.clockIn) {
      return NextResponse.json({ error: 'Already clocked in today' }, { status: 400 });
    }

    const isLate = now.getHours() > startH || (now.getHours() === startH && now.getMinutes() > startM + lateMinutes);

    const record = await prisma.attendanceRecord.upsert({
      where: { userId_date: { userId: session.userId, date: today } },
      update: { clockIn: now, clockInLat: latitude, clockInLng: longitude, locationId: matchedLocation.id, status: isLate ? 'LATE' : 'PRESENT' },
      create: { userId: session.userId, date: today, clockIn: now, clockInLat: latitude, clockInLng: longitude, locationId: matchedLocation.id, status: isLate ? 'LATE' : 'PRESENT' },
    });

    return NextResponse.json({ success: true, record, distance: closestDistance });
  }

  if (action === 'clock-out') {
    const existing = await prisma.attendanceRecord.findUnique({
      where: { userId_date: { userId: session.userId, date: today } },
    });
    if (!existing?.clockIn) {
      return NextResponse.json({ error: 'Not clocked in today' }, { status: 400 });
    }
    if (existing.clockOut) {
      return NextResponse.json({ error: 'Already clocked out today' }, { status: 400 });
    }

    const totalHours = (now.getTime() - new Date(existing.clockIn).getTime()) / 3600000;
    const halfDayHours = await prisma.settings.findUnique({ where: { key: 'half_day_hours' } });
    const halfDay = parseFloat(halfDayHours?.value || '4');
    const status = totalHours < halfDay ? 'HALF_DAY' : existing.status;

    const record = await prisma.attendanceRecord.update({
      where: { id: existing.id },
      data: { clockOut: now, clockOutLat: latitude, clockOutLng: longitude, totalHours: Math.round(totalHours * 100) / 100, status },
    });

    return NextResponse.json({ success: true, record, distance: closestDistance });
  }

  return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
}
