'use client';
import { useState, useEffect } from 'react';
import { Clock, Plus, X, Send } from 'lucide-react';

interface RegReq { id: string; date: string; actualClockIn: string; actualClockOut: string; reason: string; status: string; adminRemarks: string | null; createdAt: string }

export default function RegularizePage() {
  const [requests, setRequests] = useState<RegReq[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ date: '', actualClockIn: '', actualClockOut: '', reason: '' });
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: string } | null>(null);

  const fetchData = async () => {
    const res = await fetch('/api/regularize');
    const data = await res.json();
    if (data.requests) setRequests(data.requests);
  };
  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const body = {
      date: form.date,
      actualClockIn: `${form.date}T${form.actualClockIn}:00`,
      actualClockOut: `${form.date}T${form.actualClockOut}:00`,
      reason: form.reason,
    };
    const res = await fetch('/api/regularize', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const data = await res.json();
    if (!res.ok) setToast({ msg: data.error, type: 'error' });
    else { setToast({ msg: 'Regularization request submitted!', type: 'success' }); setShowForm(false); setForm({ date: '', actualClockIn: '', actualClockOut: '', reason: '' }); fetchData(); }
    setLoading(false);
    setTimeout(() => setToast(null), 3000);
  };

  return (
    <>
      {toast && <div className="toast-container"><div className={`toast ${toast.type}`}>{toast.msg}</div></div>}
      <div className="page-header flex-between">
        <div><h1>Regularization</h1><p>Request attendance corrections for missed or incorrect punches</p></div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}><Plus size={16} /> New Request</button>
      </div>
      <div className="card">
        <div className="table-container">
          <table className="data-table">
            <thead><tr><th>Date</th><th>Clock In</th><th>Clock Out</th><th>Reason</th><th>Status</th><th>Remarks</th></tr></thead>
            <tbody>
              {requests.length === 0 ? (
                <tr><td colSpan={6} className="text-center" style={{ padding: 32, color: 'var(--text-secondary)' }}>No requests yet</td></tr>
              ) : requests.map(r => (
                <tr key={r.id}>
                  <td>{new Date(r.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</td>
                  <td>{new Date(r.actualClockIn).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</td>
                  <td>{new Date(r.actualClockOut).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</td>
                  <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.reason}</td>
                  <td><span className={`badge badge-${r.status.toLowerCase()}`}>{r.status}</span></td>
                  <td>{r.adminRemarks || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title"><Clock size={20} style={{ color: 'var(--primary)' }} /> Regularization Request</h3>
              <button className="modal-close" onClick={() => setShowForm(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Date</label>
                <input className="form-input" type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} required />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Actual Clock In</label>
                  <input className="form-input" type="time" value={form.actualClockIn} onChange={e => setForm({ ...form, actualClockIn: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Actual Clock Out</label>
                  <input className="form-input" type="time" value={form.actualClockOut} onChange={e => setForm({ ...form, actualClockOut: e.target.value })} required />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Reason</label>
                <textarea className="form-textarea" value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} placeholder="Why do you need to regularize?" required />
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
