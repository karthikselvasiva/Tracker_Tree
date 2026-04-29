'use client';
import { useState, useEffect } from 'react';
import { CheckCircle, XCircle } from 'lucide-react';

interface RegReq { id: string; userName: string; date: string; actualClockIn: string; actualClockOut: string; reason: string; status: string; adminRemarks: string | null }

export default function AdminRegularizationPage() {
  const [requests, setRequests] = useState<RegReq[]>([]);
  const [toast, setToast] = useState<{ msg: string; type: string } | null>(null);

  const fetchData = async () => {
    const res = await fetch('/api/admin/regularization');
    const data = await res.json();
    if (data.requests) setRequests(data.requests);
  };
  useEffect(() => { fetchData(); }, []);

  const handleAction = async (id: string, status: string) => {
    const res = await fetch('/api/admin/regularization', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, status, adminRemarks: status === 'APPROVED' ? 'Approved by admin' : 'Rejected by admin' }) });
    if (res.ok) { setToast({ msg: `Request ${status.toLowerCase()}`, type: 'success' }); fetchData(); }
    setTimeout(() => setToast(null), 3000);
  };

  return (
    <>
      {toast && <div className="toast-container"><div className={`toast ${toast.type}`}>{toast.msg}</div></div>}
      <div className="page-header"><h1>Regularization Requests</h1><p>Approve or reject attendance corrections</p></div>
      <div className="card">
        <div className="table-container">
          <table className="data-table">
            <thead><tr><th>Employee</th><th>Date</th><th>Clock In</th><th>Clock Out</th><th>Reason</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {requests.length === 0 ? (
                <tr><td colSpan={7} className="text-center" style={{ padding: 32, color: 'var(--text-secondary)' }}>No requests</td></tr>
              ) : requests.map(r => (
                <tr key={r.id}>
                  <td style={{ fontWeight: 500 }}>{r.userName}</td>
                  <td>{new Date(r.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</td>
                  <td>{new Date(r.actualClockIn).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</td>
                  <td>{new Date(r.actualClockOut).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</td>
                  <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.reason}</td>
                  <td><span className={`badge badge-${r.status.toLowerCase()}`}>{r.status}</span></td>
                  <td>{r.status === 'PENDING' && (
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-success btn-sm" onClick={() => handleAction(r.id, 'APPROVED')}><CheckCircle size={14} /></button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleAction(r.id, 'REJECTED')}><XCircle size={14} /></button>
                    </div>
                  )}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
