'use client';
import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, MessageSquare, X } from 'lucide-react';

interface LeaveReq { id: string; userName: string; leaveType: string; startDate: string; endDate: string; totalDays: number; reason: string; status: string; adminRemarks: string | null; createdAt: string }

export default function AdminLeavesPage() {
  const [requests, setRequests] = useState<LeaveReq[]>([]);
  const [tab, setTab] = useState('PENDING');
  const [remarkModal, setRemarkModal] = useState<{ id: string; action: string } | null>(null);
  const [remarks, setRemarks] = useState('');
  const [toast, setToast] = useState<{ msg: string; type: string } | null>(null);

  const fetchData = async () => {
    const res = await fetch('/api/admin/leaves');
    const data = await res.json();
    if (data.requests) setRequests(data.requests);
  };
  useEffect(() => { fetchData(); }, []);

  const handleAction = async (id: string, status: string, adminRemarks: string) => {
    const res = await fetch('/api/admin/leaves/action', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, status, adminRemarks }) });
    if (res.ok) { setToast({ msg: `Leave ${status.toLowerCase()}`, type: 'success' }); setRemarkModal(null); setRemarks(''); fetchData(); }
    else setToast({ msg: 'Action failed', type: 'error' });
    setTimeout(() => setToast(null), 3000);
  };

  const filtered = requests.filter(r => tab === 'ALL' || r.status === tab);

  return (
    <>
      {toast && <div className="toast-container"><div className={`toast ${toast.type}`}>{toast.msg}</div></div>}
      <div className="page-header"><h1>Leave Requests</h1><p>Manage employee leave applications</p></div>
      <div className="tabs">
        {['PENDING', 'APPROVED', 'REJECTED', 'ALL'].map(t => (
          <button key={t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>{t} ({t === 'ALL' ? requests.length : requests.filter(r => r.status === t).length})</button>
        ))}
      </div>
      <div className="card">
        <div className="table-container">
          <table className="data-table">
            <thead><tr><th>Employee</th><th>Type</th><th>From</th><th>To</th><th>Days</th><th>Reason</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={8} className="text-center" style={{ padding: 32, color: 'var(--text-secondary)' }}>No requests</td></tr>
              ) : filtered.map(r => (
                <tr key={r.id}>
                  <td style={{ fontWeight: 500 }}>{r.userName}</td>
                  <td><span className="badge badge-info">{r.leaveType}</span></td>
                  <td>{new Date(r.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</td>
                  <td>{new Date(r.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</td>
                  <td>{r.totalDays}</td>
                  <td style={{ maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.reason}</td>
                  <td><span className={`badge badge-${r.status.toLowerCase()}`}>{r.status}</span></td>
                  <td>{r.status === 'PENDING' && (
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-success btn-sm" title="Approve" onClick={() => setRemarkModal({ id: r.id, action: 'APPROVED' })}><CheckCircle size={14} /></button>
                      <button className="btn btn-danger btn-sm" title="Reject" onClick={() => setRemarkModal({ id: r.id, action: 'REJECTED' })}><XCircle size={14} /></button>
                    </div>
                  )}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {remarkModal && (
        <div className="modal-overlay" onClick={() => setRemarkModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 400 }}>
            <div className="modal-header"><h3 className="modal-title"><MessageSquare size={20} style={{ color: 'var(--primary)' }} /> Add Remarks</h3><button className="modal-close" onClick={() => setRemarkModal(null)}><X size={20} /></button></div>
            <div className="form-group"><label className="form-label">Remarks (optional)</label><textarea className="form-textarea" value={remarks} onChange={e => setRemarks(e.target.value)} placeholder="Add remarks..." /></div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setRemarkModal(null)}>Cancel</button>
              <button className={`btn ${remarkModal.action === 'APPROVED' ? 'btn-success' : 'btn-danger'}`} onClick={() => handleAction(remarkModal.id, remarkModal.action, remarks)}>
                {remarkModal.action === 'APPROVED' ? 'Approve' : 'Reject'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
