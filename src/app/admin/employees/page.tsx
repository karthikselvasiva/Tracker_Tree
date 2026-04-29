'use client';
import { useState, useEffect } from 'react';
import { Users, Plus, X, Search, Edit, ToggleLeft, ToggleRight } from 'lucide-react';

interface Employee { id: string; name: string; email: string; department: string; employeeId: string; phone: string | null; role: string; isActive: boolean; createdAt: string }

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', email: '', password: '', department: 'Engineering', employeeId: '', phone: '', role: 'USER' });
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: string } | null>(null);

  const fetchData = async () => {
    const res = await fetch('/api/admin/employees');
    const data = await res.json();
    if (data.employees) setEmployees(data.employees);
  };
  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    const method = editId ? 'PUT' : 'POST';
    const body = editId ? { ...form, id: editId } : form;
    const res = await fetch('/api/admin/employees', { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const data = await res.json();
    if (!res.ok) setToast({ msg: data.error, type: 'error' });
    else { setToast({ msg: editId ? 'Employee updated!' : 'Employee added!', type: 'success' }); setShowForm(false); resetForm(); fetchData(); }
    setLoading(false);
    setTimeout(() => setToast(null), 3000);
  };

  const toggleActive = async (id: string, isActive: boolean) => {
    await fetch('/api/admin/employees', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, isActive: !isActive }) });
    fetchData();
  };

  const openEdit = (e: Employee) => {
    setEditId(e.id);
    setForm({ name: e.name, email: e.email, password: '', department: e.department, employeeId: e.employeeId, phone: e.phone || '', role: e.role });
    setShowForm(true);
  };

  const resetForm = () => { setEditId(null); setForm({ name: '', email: '', password: '', department: 'Engineering', employeeId: '', phone: '', role: 'USER' }); };

  const filtered = employees.filter(e => e.name.toLowerCase().includes(search.toLowerCase()) || e.email.toLowerCase().includes(search.toLowerCase()) || e.department.toLowerCase().includes(search.toLowerCase()));

  return (
    <>
      {toast && <div className="toast-container"><div className={`toast ${toast.type}`}>{toast.msg}</div></div>}
      <div className="page-header flex-between">
        <div><h1>Employees</h1><p>Manage your team members</p></div>
        <button className="btn btn-primary" onClick={() => { resetForm(); setShowForm(true); }}><Plus size={16} /> Add Employee</button>
      </div>
      <div className="card">
        <div style={{ marginBottom: 16, position: 'relative' }}>
          <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input className="form-input" placeholder="Search employees..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 36, maxWidth: 320 }} />
        </div>
        <div className="table-container">
          <table className="data-table">
            <thead><tr><th>Employee</th><th>Department</th><th>ID</th><th>Phone</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.map(e => (
                <tr key={e.id}>
                  <td><div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><div className="header-avatar">{e.name.charAt(0)}</div><div><div style={{ fontWeight: 600, fontSize: 14 }}>{e.name}</div><div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{e.email}</div></div></div></td>
                  <td>{e.department}</td><td>{e.employeeId}</td><td>{e.phone || '-'}</td>
                  <td><span className={`badge ${e.role === 'ADMIN' ? 'badge-info' : 'badge-present'}`}>{e.role}</span></td>
                  <td><span className={`badge ${e.isActive ? 'badge-approved' : 'badge-rejected'}`}>{e.isActive ? 'Active' : 'Inactive'}</span></td>
                  <td><div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-secondary btn-sm" onClick={() => openEdit(e)}><Edit size={14} /></button>
                    <button className="btn btn-secondary btn-sm" onClick={() => toggleActive(e.id, e.isActive)}>{e.isActive ? <ToggleRight size={14} /> : <ToggleLeft size={14} />}</button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3 className="modal-title"><Users size={20} style={{ color: 'var(--primary)' }} /> {editId ? 'Edit' : 'Add'} Employee</h3><button className="modal-close" onClick={() => setShowForm(false)}><X size={20} /></button></div>
            <form onSubmit={handleSubmit}>
              <div className="form-row"><div className="form-group"><label className="form-label">Full Name</label><input className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></div>
              <div className="form-group"><label className="form-label">Employee ID</label><input className="form-input" value={form.employeeId} onChange={e => setForm({ ...form, employeeId: e.target.value })} required /></div></div>
              <div className="form-row"><div className="form-group"><label className="form-label">Email</label><input className="form-input" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required /></div>
              <div className="form-group"><label className="form-label">Password {editId && '(leave blank to keep)'}</label><input className="form-input" type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} {...(!editId && { required: true })} /></div></div>
              <div className="form-row"><div className="form-group"><label className="form-label">Department</label><select className="form-select" value={form.department} onChange={e => setForm({ ...form, department: e.target.value })}><option>Engineering</option><option>Design</option><option>Marketing</option><option>Sales</option><option>HR</option><option>Finance</option><option>Management</option><option>General</option></select></div>
              <div className="form-group"><label className="form-label">Role</label><select className="form-select" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}><option value="USER">Employee</option><option value="ADMIN">Admin</option></select></div></div>
              <div className="form-group"><label className="form-label">Phone</label><input className="form-input" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></div>
              <div className="modal-footer"><button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button><button type="submit" className="btn btn-primary" disabled={loading}>{loading ? <div className="spinner" /> : editId ? 'Update' : 'Add Employee'}</button></div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
