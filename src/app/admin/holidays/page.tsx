'use client';
import { useState, useEffect } from 'react';
import { CalendarDays, Plus, X, Trash2 } from 'lucide-react';

interface Holiday { id: string; name: string; date: string; type: string }

export default function HolidaysPage() {
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', date: '', type: 'Public' });
  const [toast, setToast] = useState<{ msg: string; type: string } | null>(null);

  const fetchData = async () => { const res = await fetch('/api/admin/holidays'); const d = await res.json(); if (d.holidays) setHolidays(d.holidays); };
  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/holidays', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    if (res.ok) { setToast({ msg: 'Holiday added!', type: 'success' }); setShowForm(false); setForm({ name: '', date: '', type: 'Public' }); fetchData(); }
    setTimeout(() => setToast(null), 3000);
  };

  const handleDelete = async (id: string) => {
    await fetch('/api/admin/holidays', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
    fetchData();
  };

  return (
    <>
      {toast && <div className="toast-container"><div className={`toast ${toast.type}`}>{toast.msg}</div></div>}
      <div className="page-header flex-between">
        <div><h1>Holiday Calendar</h1><p>Manage company holidays</p></div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}><Plus size={16} /> Add Holiday</button>
      </div>
      <div className="card">
        <div className="table-container">
          <table className="data-table">
            <thead><tr><th>Holiday</th><th>Date</th><th>Day</th><th>Type</th><th>Actions</th></tr></thead>
            <tbody>
              {holidays.map(h => (
                <tr key={h.id}>
                  <td style={{ fontWeight: 500 }}>{h.name}</td>
                  <td>{new Date(h.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</td>
                  <td>{new Date(h.date).toLocaleDateString('en-US', { weekday: 'long' })}</td>
                  <td><span className="badge badge-info">{h.type}</span></td>
                  <td><button className="btn btn-secondary btn-sm" onClick={() => handleDelete(h.id)} style={{ color: 'var(--danger)' }}><Trash2 size={14} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 400 }}>
            <div className="modal-header"><h3 className="modal-title"><CalendarDays size={20} style={{ color: 'var(--primary)' }} /> Add Holiday</h3><button className="modal-close" onClick={() => setShowForm(false)}><X size={20} /></button></div>
            <form onSubmit={handleSubmit}>
              <div className="form-group"><label className="form-label">Holiday Name</label><input className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></div>
              <div className="form-group"><label className="form-label">Date</label><input className="form-input" type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} required /></div>
              <div className="form-group"><label className="form-label">Type</label><select className="form-select" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}><option>Public</option><option>National</option><option>Festival</option><option>Company</option></select></div>
              <div className="modal-footer"><button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button><button type="submit" className="btn btn-primary">Add Holiday</button></div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
