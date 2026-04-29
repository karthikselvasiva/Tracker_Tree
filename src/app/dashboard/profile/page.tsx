'use client';
import { useState, useEffect } from 'react';
import { User, Mail, Building2, Hash, Phone } from 'lucide-react';

interface UserData { id: string; name: string; email: string; department: string; employeeId: string; phone: string | null; role: string }

export default function ProfilePage() {
  const [user, setUser] = useState<UserData | null>(null);

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(d => { if (d.user) setUser(d.user); });
  }, []);

  if (!user) return <div className="flex-center" style={{ padding: 48 }}><div className="spinner" /></div>;

  const fields = [
    { icon: User, label: 'Full Name', value: user.name },
    { icon: Mail, label: 'Email', value: user.email },
    { icon: Building2, label: 'Department', value: user.department },
    { icon: Hash, label: 'Employee ID', value: user.employeeId },
    { icon: Phone, label: 'Phone', value: user.phone || 'Not set' },
  ];

  return (
    <>
      <div className="page-header"><h1>My Profile</h1><p>View your profile information</p></div>
      <div className="card" style={{ maxWidth: 600 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
          <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, fontWeight: 700 }}>
            {user.name.charAt(0)}
          </div>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 700 }}>{user.name}</h2>
            <span className={`badge ${user.role === 'ADMIN' ? 'badge-info' : 'badge-present'}`}>{user.role}</span>
          </div>
        </div>
        {fields.map(f => (
          <div key={f.label} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 0', borderBottom: '1px solid var(--border-light)' }}>
            <f.icon size={18} style={{ color: 'var(--text-muted)' }} />
            <div><div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 2 }}>{f.label}</div><div style={{ fontSize: 14, fontWeight: 500 }}>{f.value}</div></div>
          </div>
        ))}
      </div>
    </>
  );
}
