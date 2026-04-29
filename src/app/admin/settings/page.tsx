'use client';
import { useState, useEffect } from 'react';
import { Save } from 'lucide-react';

interface SettingItem { key: string; value: string }

const settingLabels: Record<string, { label: string; desc: string; type: string }> = {
  working_hours_start: { label: 'Working Hours Start', desc: 'Office start time', type: 'time' },
  working_hours_end: { label: 'Working Hours End', desc: 'Office end time', type: 'time' },
  late_threshold_minutes: { label: 'Late Threshold (minutes)', desc: 'Minutes after start time to mark as late', type: 'number' },
  half_day_hours: { label: 'Half Day Hours', desc: 'Minimum hours for half-day', type: 'number' },
  full_day_hours: { label: 'Full Day Hours', desc: 'Minimum hours for full day', type: 'number' },
  auto_absent: { label: 'Auto Mark Absent', desc: 'Automatically mark absent if no clock-in', type: 'toggle' },
};

export default function SettingsPage() {
  const [settings, setSettings] = useState<SettingItem[]>([]);
  const [toast, setToast] = useState<{ msg: string; type: string } | null>(null);

  const fetchData = async () => { const res = await fetch('/api/admin/settings'); const d = await res.json(); if (d.settings) setSettings(d.settings); };
  useEffect(() => { fetchData(); }, []);

  const updateSetting = (key: string, value: string) => {
    setSettings(prev => prev.map(s => s.key === key ? { ...s, value } : s));
  };

  const handleSave = async () => {
    const res = await fetch('/api/admin/settings', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ settings }) });
    if (res.ok) setToast({ msg: 'Settings saved!', type: 'success' });
    else setToast({ msg: 'Failed to save', type: 'error' });
    setTimeout(() => setToast(null), 3000);
  };

  return (
    <>
      {toast && <div className="toast-container"><div className={`toast ${toast.type}`}>{toast.msg}</div></div>}
      <div className="page-header flex-between">
        <div><h1>Settings</h1><p>Configure attendance policies</p></div>
        <button className="btn btn-primary" onClick={handleSave}><Save size={16} /> Save Changes</button>
      </div>
      <div className="card" style={{ maxWidth: 600 }}>
        {settings.map(s => {
          const meta = settingLabels[s.key];
          if (!meta) return null;
          return (
            <div key={s.key} style={{ padding: '16px 0', borderBottom: '1px solid var(--border-light)' }}>
              <div className="flex-between">
                <div><div style={{ fontSize: 14, fontWeight: 600, marginBottom: 2 }}>{meta.label}</div><div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{meta.desc}</div></div>
                {meta.type === 'toggle' ? (
                  <button className={`btn btn-sm ${s.value === 'true' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => updateSetting(s.key, s.value === 'true' ? 'false' : 'true')}>
                    {s.value === 'true' ? 'Enabled' : 'Disabled'}
                  </button>
                ) : (
                  <input className="form-input" type={meta.type} value={s.value} onChange={e => updateSetting(s.key, e.target.value)} style={{ width: 120, textAlign: 'right' }} />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
