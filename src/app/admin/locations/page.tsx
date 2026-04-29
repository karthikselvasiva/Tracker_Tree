'use client';
import { useState, useEffect } from 'react';
import { MapPin, Plus, X, Edit, Trash2 } from 'lucide-react';

interface Loc { id: string; name: string; address: string; latitude: number; longitude: number; radiusMeters: number; isActive: boolean }

export default function LocationsPage() {
  const [locations, setLocations] = useState<Loc[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', address: '', latitude: '', longitude: '', radiusMeters: '200' });
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: string } | null>(null);

  const fetchData = async () => { const res = await fetch('/api/admin/locations'); const d = await res.json(); if (d.locations) setLocations(d.locations); };
  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    const body = { ...form, latitude: parseFloat(form.latitude), longitude: parseFloat(form.longitude), radiusMeters: parseFloat(form.radiusMeters), ...(editId && { id: editId }) };
    const res = await fetch('/api/admin/locations', { method: editId ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (res.ok) { setToast({ msg: editId ? 'Location updated!' : 'Location added!', type: 'success' }); setShowForm(false); resetForm(); fetchData(); }
    else { const d = await res.json(); setToast({ msg: d.error, type: 'error' }); }
    setLoading(false); setTimeout(() => setToast(null), 3000);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this location?')) return;
    await fetch('/api/admin/locations', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
    fetchData();
  };

  const openEdit = (l: Loc) => { setEditId(l.id); setForm({ name: l.name, address: l.address, latitude: String(l.latitude), longitude: String(l.longitude), radiusMeters: String(l.radiusMeters) }); setShowForm(true); };
  const resetForm = () => { setEditId(null); setForm({ name: '', address: '', latitude: '', longitude: '', radiusMeters: '200' }); };

  return (
    <>
      {toast && <div className="toast-container"><div className={`toast ${toast.type}`}>{toast.msg}</div></div>}
      <div className="page-header flex-between">
        <div><h1>Office Locations</h1><p>Manage geofence locations for attendance</p></div>
        <button className="btn btn-primary" onClick={() => { resetForm(); setShowForm(true); }}><Plus size={16} /> Add Location</button>
      </div>
      <div className="stats-grid">
        {locations.map(l => (
          <div className="card" key={l.id}>
            <div className="flex-between" style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div className="stat-icon orange"><MapPin size={20} /></div>
                <h3 style={{ fontSize: 16, fontWeight: 600 }}>{l.name}</h3>
              </div>
              <span className={`badge ${l.isActive ? 'badge-approved' : 'badge-rejected'}`}>{l.isActive ? 'Active' : 'Inactive'}</span>
            </div>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12 }}>{l.address}</p>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>
              📍 {l.latitude.toFixed(4)}, {l.longitude.toFixed(4)} · 📏 {l.radiusMeters}m radius
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-secondary btn-sm" onClick={() => openEdit(l)}><Edit size={14} /> Edit</button>
              <button className="btn btn-secondary btn-sm" onClick={() => handleDelete(l.id)} style={{ color: 'var(--danger)' }}><Trash2 size={14} /></button>
            </div>
          </div>
        ))}
      </div>
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3 className="modal-title"><MapPin size={20} style={{ color: 'var(--primary)' }} /> {editId ? 'Edit' : 'Add'} Location</h3><button className="modal-close" onClick={() => setShowForm(false)}><X size={20} /></button></div>
            <form onSubmit={handleSubmit}>
              <div className="form-group"><label className="form-label">Location Name</label><input className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Head Office" required /></div>
              <div className="form-group"><label className="form-label">Address</label><input className="form-input" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="Full address" required /></div>
              <div className="form-row">
                <div className="form-group"><label className="form-label">Latitude</label><input className="form-input" type="number" step="any" value={form.latitude} onChange={e => setForm({ ...form, latitude: e.target.value })} placeholder="19.0596" required /></div>
                <div className="form-group"><label className="form-label">Longitude</label><input className="form-input" type="number" step="any" value={form.longitude} onChange={e => setForm({ ...form, longitude: e.target.value })} placeholder="72.8656" required /></div>
              </div>
              <div className="form-group"><label className="form-label">Allowed Radius (meters)</label><input className="form-input" type="number" value={form.radiusMeters} onChange={e => setForm({ ...form, radiusMeters: e.target.value })} required /><p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>Employees must be within this distance to clock in/out</p></div>
              <div className="modal-footer"><button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button><button type="submit" className="btn btn-primary" disabled={loading}>{loading ? <div className="spinner" /> : 'Save Location'}</button></div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
