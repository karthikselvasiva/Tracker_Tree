'use client';
import { Bell } from 'lucide-react';

interface HeaderProps {
  userName: string;
  role: string;
}

export default function Header({ userName, role }: HeaderProps) {
  return (
    <header className="header">
      <div className="header-left">
        <div style={{ marginLeft: 48 }}>
          <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
          </span>
        </div>
      </div>
      <div className="header-right">
        <button style={{ position: 'relative', background: 'none', border: 'none', padding: 8, borderRadius: 'var(--radius-sm)', cursor: 'pointer', color: 'var(--text-secondary)' }}>
          <Bell size={20} />
          <span style={{ position: 'absolute', top: 4, right: 4, width: 8, height: 8, borderRadius: '50%', background: 'var(--danger)' }} />
        </button>
        <div className="header-user">
          <div className="header-user-info">
            <div className="header-user-name">{userName}</div>
            <div className="header-user-role">{role === 'ADMIN' ? 'Administrator' : 'Employee'}</div>
          </div>
          <div className="header-avatar">{userName.charAt(0)}</div>
        </div>
      </div>
    </header>
  );
}
