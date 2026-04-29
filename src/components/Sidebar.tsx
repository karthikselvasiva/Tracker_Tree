'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard, Clock, CalendarDays, FileText, UserCog, LogOut,
  Users, MapPin, Settings, CalendarCheck, ClipboardList, BarChart3,
  Menu, X, ChevronRight, Shield
} from 'lucide-react';

interface SidebarProps {
  role: 'ADMIN' | 'USER';
  userName: string;
}

const userNav = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'My Attendance', href: '/dashboard/attendance', icon: CalendarDays },
  { label: 'Leave', href: '/dashboard/leave', icon: FileText },
  { label: 'Regularization', href: '/dashboard/regularize', icon: Clock },
  { label: 'Profile', href: '/dashboard/profile', icon: UserCog },
];

const adminNav = [
  { section: 'Overview', items: [
    { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  ]},
  { section: 'Management', items: [
    { label: 'Employees', href: '/admin/employees', icon: Users },
    { label: 'Attendance', href: '/admin/attendance', icon: CalendarDays },
    { label: 'Leave Requests', href: '/admin/leaves', icon: FileText },
    { label: 'Regularization', href: '/admin/regularization', icon: ClipboardList },
  ]},
  { section: 'Configuration', items: [
    { label: 'Locations', href: '/admin/locations', icon: MapPin },
    { label: 'Leave Policy', href: '/admin/leave-policy', icon: CalendarCheck },
    { label: 'Holidays', href: '/admin/holidays', icon: CalendarDays },
    { label: 'Reports', href: '/admin/reports', icon: BarChart3 },
    { label: 'Settings', href: '/admin/settings', icon: Settings },
  ]},
];

export default function Sidebar({ role, userName }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => { setOpen(false); }, [pathname]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  const isActive = (href: string) => {
    if (href === '/dashboard' || href === '/admin') return pathname === href;
    return pathname.startsWith(href);
  };

  return (
    <>
      <button className="hamburger" onClick={() => setOpen(true)} style={{ position: 'fixed', top: 16, left: 16, zIndex: 91 }}>
        <Menu size={22} />
      </button>
      {open && <div className="sidebar-overlay" onClick={() => setOpen(false)} />}
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">AT</div>
          <span>AttendTrack</span>
          <button className="hamburger" onClick={() => setOpen(false)} style={{ marginLeft: 'auto', display: open ? 'block' : 'none' }}>
            <X size={18} />
          </button>
        </div>
        <nav className="sidebar-nav">
          {role === 'USER' ? (
            <div className="nav-section">
              <div className="nav-section-title">Menu</div>
              {userNav.map((item) => (
                <Link key={item.href} href={item.href} className={`nav-item ${isActive(item.href) ? 'active' : ''}`}>
                  <item.icon size={18} /> {item.label}
                  {isActive(item.href) && <ChevronRight size={14} style={{ marginLeft: 'auto' }} />}
                </Link>
              ))}
            </div>
          ) : (
            adminNav.map((section) => (
              <div className="nav-section" key={section.section}>
                <div className="nav-section-title">{section.section}</div>
                {section.items.map((item) => (
                  <Link key={item.href} href={item.href} className={`nav-item ${isActive(item.href) ? 'active' : ''}`}>
                    <item.icon size={18} /> {item.label}
                    {isActive(item.href) && <ChevronRight size={14} style={{ marginLeft: 'auto' }} />}
                  </Link>
                ))}
              </div>
            ))
          )}
        </nav>
        <div style={{ padding: '12px', borderTop: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px', marginBottom: '8px' }}>
            <div className="header-avatar">{userName.charAt(0)}</div>
            <div>
              <div style={{ fontSize: '13px', fontWeight: 600 }}>{userName}</div>
              <div style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 4 }}>
                <Shield size={10} /> {role}
              </div>
            </div>
          </div>
          <button onClick={handleLogout} className="nav-item" style={{ color: 'var(--danger)' }}>
            <LogOut size={18} /> Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
