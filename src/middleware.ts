import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get('auth-token')?.value;

  // Public routes
  if (pathname === '/login' || pathname.startsWith('/api/auth/login')) {
    if (token) {
      const session = await verifyToken(token);
      if (session) {
        const url = session.role === 'ADMIN' ? '/admin' : '/dashboard';
        return NextResponse.redirect(new URL(url, req.url));
      }
    }
    return NextResponse.next();
  }

  // Protected routes
  if (pathname.startsWith('/dashboard') || pathname.startsWith('/admin') || pathname.startsWith('/api/')) {
    if (!token) {
      if (pathname.startsWith('/api/')) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      return NextResponse.redirect(new URL('/login', req.url));
    }

    const session = await verifyToken(token);
    if (!session) {
      if (pathname.startsWith('/api/')) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      const response = NextResponse.redirect(new URL('/login', req.url));
      response.cookies.delete('auth-token');
      return response;
    }

    // Role-based access
    if (pathname.startsWith('/admin') && session.role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/dashboard', req.url));
    }

    return NextResponse.next();
  }

  // Root redirect
  if (pathname === '/') {
    if (token) {
      const session = await verifyToken(token);
      if (session) {
        const url = session.role === 'ADMIN' ? '/admin' : '/dashboard';
        return NextResponse.redirect(new URL(url, req.url));
      }
    }
    return NextResponse.redirect(new URL('/login', req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/', '/login', '/dashboard/:path*', '/admin/:path*', '/api/:path*'],
};
