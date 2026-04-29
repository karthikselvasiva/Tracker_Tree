'use client';
import { useState, useEffect } from 'react';
import { Save } from 'lucide-react';

interface UserBalance { userId: string; userName: string; department: string; balances: { leaveType: string; total: number; used: number }[] }

export default function LeavePolicyPage() {
  const [users, setUsers] = useState<UserBalance[]>([]);
  const [toast, setToast] = useState<{ msg: string; type: string } | null>(null);

  const fetchData = async () => { const res = await fetch('/api/admin/leave-policy'); const d = await res.json(); if (d.users) setUsers(d.users); };
  useEffect(() => { fetchData(); }, []);

  const updateBalance = (userId: string, leaveType: string, field: 'total' | 'used', value: number) => {
    setUsers(prev => prev.map(u => u.userId === userId ? { ...u, balances: u.balances.map(b => b.leaveType === leaveType ? { ...b, [field]: value } : b) } : u));
  };

  const handleSave = async () => {
    const res = await fetch('/api/admin/leave-policy', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ users }) });
    if (res.ok) setToast({ msg: 'Leave policies updated!', type: 'success' });
    else setToast({ msg: 'Failed to save', type: 'error' });
    setTimeout(() => setToast(null), 3000);
  };

  return (
    <>
      {toast && <div className="toast-container"><div className={`toast ${toast.type}`}>{toast.msg}</div></div>}
      <div className="page-header flex-between">
        <div><h1>Leave Policy</h1><p>Configure leave balances per employee</p></div>
        <button className="btn btn-primary" onClick={handleSave}><Save size={16} /> Save All</button>
      </div>
      <div className="card">
        <div className="table-container">
          <table className="data-table">
            <thead><tr><th>Employee</th><th>Department</th><th>EL (Total/Used)</th><th>CL (Total/Used)</th><th>SL (Total/Used)</th><th>LOP (Used)</th></tr></thead>
            <tbody>
              {users.map(u => (
                <tr key={u.userId}>
                  <td style={{ fontWeight: 500 }}>{u.userName}</td>
                  <td>{u.department}</td>
                  {['EL', 'CL', 'SL'].map(lt => {
                    const b = u.balances.find(x => x.leaveType === lt) || { total: 0, used: 0, leaveType: lt };
                    return (
                      <td key={lt}>
                        <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                          <input className="form-input" type="number" value={b.total} onChange={e => updateBalance(u.userId, lt, 'total', Number(e.target.value))} style={{ width: 50, padding: '4px 6px', textAlign: 'center' }} />
                          <span style={{ color: 'var(--text-muted)' }}>/</span>
                          <input className="form-input" type="number" value={b.used} onChange={e => updateBalance(u.userId, lt, 'used', Number(e.target.value))} style={{ width: 50, padding: '4px 6px', textAlign: 'center' }} />
                        </div>
                      </td>
                    );
                  })}
                  <td>{u.balances.find(x => x.leaveType === 'LOP')?.used || 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
