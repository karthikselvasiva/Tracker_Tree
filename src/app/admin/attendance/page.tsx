'use client';
import { useState, useEffect } from 'react';
import { Search } from 'lucide-react';

interface AttRec { id: string; userName: string; department: string; date: string; clockIn: string | null; clockOut: string | null; totalHours: number | null; status: string }

export default function AdminAttendancePage() {
  const [records, setRecords] = useState<AttRec[]>([]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch(`/api/admin/attendance?date=${date}`).then(r => r.json()).then(d => { if (d.records) setRecords(d.records); });
  }, [date]);

  const filtered = records.filter(r => r.userName.toLowerCase().includes(search.toLowerCase()) || r.department.toLowerCase().includes(search.toLowerCase()));

  return (
    <>
      <div className="page-header"><h1>Attendance Monitor</h1><p>Track daily attendance across the organization</p></div>
      <div className="card">
        <div className="filter-bar">
          <input className="form-input" type="date" value={date} onChange={e => setDate(e.target.value)} style={{ maxWidth: 200 }} />
          <div style={{ position: 'relative', flex: 1, maxWidth: 300 }}>
            <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input className="form-input" placeholder="Search employee..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 36 }} />
          </div>
        </div>
        <div className="table-container">
          <table className="data-table">
            <thead><tr><th>Employee</th><th>Department</th><th>Clock In</th><th>Clock Out</th><th>Hours</th><th>Status</th></tr></thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={6} className="text-center" style={{ padding: 32, color: 'var(--text-secondary)' }}>No records found</td></tr>
              ) : filtered.map(r => (
                <tr key={r.id}>
                  <td style={{ fontWeight: 500 }}>{r.userName}</td>
                  <td>{r.department}</td>
                  <td>{r.clockIn ? new Date(r.clockIn).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '-'}</td>
                  <td>{r.clockOut ? new Date(r.clockOut).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '-'}</td>
                  <td>{r.totalHours ? `${r.totalHours.toFixed(1)}h` : '-'}</td>
                  <td><span className={`badge badge-${r.status.toLowerCase().replace('_', '-')}`}>{r.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
