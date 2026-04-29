'use client';
import { useState, useEffect } from 'react';
import { FileText, Plus, X, Send } from 'lucide-react';

interface LeaveReq { id: string; leaveType: string; startDate: string; endDate: string; reason: string; status: string; totalDays: number; adminRemarks: string | null; createdAt: string }
interface LeaveBal { leaveType: string; total: number; used: number }

export default function LeavePage() {
  const [requests, setRequests] = useState<LeaveReq[]>([]);
  const [balances, setBalances] = useState<LeaveBal[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ leaveType: 'CL', startDate: '', endDate: '', reason: '' });
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: string } | null>(null);

  const fetchData = async () => {
    const [lr, lb] = await Promise.all([fetch('/api/leave'), fetch('/api/leave/balance')]);
    const lrd = await lr.json(); const lbd = await lb.json();
    if (lrd.requests) setRequests(lrd.requests);
    if (lbd.balances) setBalances(lbd.balances);
  };
  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await fetch('/api/leave', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    const data = await res.json();
    if (!res.ok) { setToast({ msg: data.error, type: 'error' }); }
    else { setToast({ msg: 'Leave request submitted!', type: 'success' }); setShowForm(false); setForm({ leaveType: 'CL', startDate: '', endDate: '', reason: '' }); fetchData(); }
    setLoading(false);
    setTimeout(() => setToast(null), 3000);
  };

  const leaveLabels: Record<string, string> = { EL: 'Earned Leave', CL: 'Casual Leave', SL: 'Sick Leave', LOP: 'Loss of Pay' };
  const leaveColors: Record<string, string> = { EL: 'var(--primary)', CL: 'var(--info)', SL: 'var(--danger)', LOP: 'var(--warning)' };

  return (
    <>
      {toast && <div className="toast-container"><div className={`toast ${toast.type}`}>{toast.msg}</div></div>}
      <div className="page-header flex-between">
        <div><h1>Leave Management</h1><p>Apply for leave and track your requests</p></div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}><Plus size={16} /> Apply Leave</button>
      </div>

      {/* Leave Balance */}
      <div className="leave-grid" style={{ marginBottom: 24 }}>
        {balances.map(b => (
          <div className="leave-card" key={b.leaveType}>
            <div className="leave-card-header">
              <span className="leave-type">{leaveLabels[b.leaveType]}</span>
              <span className="badge" style={{ background: `${leaveColors[b.leaveType]}15`, color: leaveColors[b.leaveType] }}>{b.leaveType}</span>
            </div>
            <div className="leave-count">{b.total - b.used} <span>/ {b.total}</span></div>
            <div className="leave-progress" style={{ marginTop: 8 }}>
              <div className="leave-progress-bar" style={{ width: `${b.total > 0 ? (b.used / b.total) * 100 : 0}%`, background: leaveColors[b.leaveType] }} />
            </div>
          </div>
        ))}
      </div>

      {/* Leave Requests Table */}
      <div className="card">
        <div className="card-header"><span className="card-title">My Leave Requests</span></div>
        <div className="table-container">
          <table className="data-table">
            <thead><tr><th>Type</th><th>From</th><th>To</th><th>Days</th><th>Reason</th><th>Status</th><th>Remarks</th></tr></thead>
            <tbody>
              {requests.length === 0 ? (
                <tr><td colSpan={7} className="text-center" style={{ padding: 32, color: 'var(--text-secondary)' }}>No leave requests yet</td></tr>
              ) : requests.map(r => (
                <tr key={r.id}>
                  <td><span className="badge" style={{ background: `${leaveColors[r.leaveType]}15`, color: leaveColors[r.leaveType] }}>{r.leaveType}</span></td>
                  <td>{new Date(r.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</td>
                  <td>{new Date(r.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</td>
                  <td>{r.totalDays}</td>
                  <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.reason}</td>
                  <td><span className={`badge badge-${r.status.toLowerCase()}`}>{r.status}</span></td>
                  <td>{r.adminRemarks || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Apply Leave Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title"><FileText size={20} style={{ color: 'var(--primary)' }} /> Apply for Leave</h3>
              <button className="modal-close" onClick={() => setShowForm(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Leave Type</label>
                <select className="form-select" value={form.leaveType} onChange={e => setForm({ ...form, leaveType: e.target.value })}>
                  <option value="CL">Casual Leave (CL)</option>
                  <option value="EL">Earned Leave (EL)</option>
                  <option value="SL">Sick Leave (SL)</option>
                  <option value="LOP">Loss of Pay (LOP)</option>
                </select>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Start Date</label>
                  <input className="form-input" type="date" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">End Date</label>
                  <input className="form-input" type="date" value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })} required />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Reason</label>
                <textarea className="form-textarea" value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} placeholder="Describe your reason..." required />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? <div className="spinner" /> : <><Send size={14} /> Submit</>}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
