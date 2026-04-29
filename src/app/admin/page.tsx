'use client';
import { useState, useEffect } from 'react';
import { Users, UserCheck, UserX, Clock, AlertTriangle, FileText, CheckCircle, XCircle } from 'lucide-react';

interface Stats { totalEmployees: number; presentToday: number; absentToday: number; lateToday: number; onLeave: number; pendingLeaves: number; pendingRegularize: number }
interface PendingLeave { id: string; userId: string; userName: string; leaveType: string; startDate: string; endDate: string; totalDays: number; reason: string; status: string }

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats>({ totalEmployees: 0, presentToday: 0, absentToday: 0, lateToday: 0, onLeave: 0, pendingLeaves: 0, pendingRegularize: 0 });
  const [pendingLeaves, setPendingLeaves] = useState<PendingLeave[]>([]);
  const [toast, setToast] = useState<{ msg: string; type: string } | null>(null);

  const fetchData = async () => {
    const res = await fetch('/api/admin/stats');
    const data = await res.json();
    if (data.stats) setStats(data.stats);
    if (data.pendingLeaves) setPendingLeaves(data.pendingLeaves);
  };
  useEffect(() => { fetchData(); }, []);

  const handleLeaveAction = async (id: string, status: string) => {
    const res = await fetch('/api/admin/leaves/action', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status, adminRemarks: status === 'APPROVED' ? 'Approved' : 'Rejected' }),
    });
    if (res.ok) { setToast({ msg: `Leave ${status.toLowerCase()}!`, type: 'success' }); fetchData(); }
    else setToast({ msg: 'Action failed', type: 'error' });
    setTimeout(() => setToast(null), 3000);
  };

  const statCards = [
    { label: 'Total Employees', value: stats.totalEmployees, icon: Users, color: 'orange' },
    { label: 'Present Today', value: stats.presentToday, icon: UserCheck, color: 'green' },
    { label: 'Absent Today', value: stats.absentToday, icon: UserX, color: 'red' },
    { label: 'Late Today', value: stats.lateToday, icon: Clock, color: 'yellow' },
    { label: 'On Leave', value: stats.onLeave, icon: FileText, color: 'blue' },
    { label: 'Pending Approvals', value: stats.pendingLeaves + stats.pendingRegularize, icon: AlertTriangle, color: 'yellow' },
  ];

  return (
    <>
      {toast && <div className="toast-container"><div className={`toast ${toast.type}`}>{toast.msg}</div></div>}
      <div className="page-header"><h1>Admin Dashboard</h1><p>Overview of attendance and approvals</p></div>
      <div className="stats-grid">
        {statCards.map(s => (
          <div className="stat-card" key={s.label}>
            <div className={`stat-icon ${s.color}`}><s.icon size={22} /></div>
            <div className="stat-info"><h3>{s.value}</h3><p>{s.label}</p></div>
          </div>
        ))}
      </div>

      {/* Pending Leave Requests */}
      <div className="card mt-24">
        <div className="card-header">
          <span className="card-title">Pending Leave Requests</span>
          <span className="badge badge-pending">{pendingLeaves.length} pending</span>
        </div>
        <div className="table-container">
          <table className="data-table">
            <thead><tr><th>Employee</th><th>Type</th><th>From</th><th>To</th><th>Days</th><th>Reason</th><th>Actions</th></tr></thead>
            <tbody>
              {pendingLeaves.length === 0 ? (
                <tr><td colSpan={7} className="text-center" style={{ padding: 32, color: 'var(--text-secondary)' }}>No pending requests</td></tr>
              ) : pendingLeaves.map(l => (
                <tr key={l.id}>
                  <td style={{ fontWeight: 500 }}>{l.userName}</td>
                  <td><span className="badge badge-info">{l.leaveType}</span></td>
                  <td>{new Date(l.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</td>
                  <td>{new Date(l.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</td>
                  <td>{l.totalDays}</td>
                  <td style={{ maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{l.reason}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-success btn-sm" onClick={() => handleLeaveAction(l.id, 'APPROVED')}><CheckCircle size={14} /></button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleLeaveAction(l.id, 'REJECTED')}><XCircle size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
