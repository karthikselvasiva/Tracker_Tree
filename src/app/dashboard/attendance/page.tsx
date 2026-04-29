'use client';
import { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface AttRecord { date: string; clockIn: string | null; clockOut: string | null; totalHours: number | null; status: string }

export default function AttendancePage() {
  const [records, setRecords] = useState<AttRecord[]>([]);
  const [month, setMonth] = useState(new Date().getMonth());
  const [year, setYear] = useState(new Date().getFullYear());

  const fetchData = useCallback(async () => {
    const res = await fetch(`/api/attendance/history?month=${month + 1}&year=${year}`);
    const data = await res.json();
    if (data.records) setRecords(data.records);
  }, [month, year]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const monthName = new Date(year, month).toLocaleString('en-US', { month: 'long', year: 'numeric' });

  const getStatus = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const record = records.find(r => r.date.startsWith(dateStr));
    if (record) return record.status;
    const d = new Date(year, month, day);
    if (d.getDay() === 0 || d.getDay() === 6) return 'WEEKEND';
    if (d > new Date()) return '';
    return 'ABSENT';
  };

  const prev = () => { if (month === 0) { setMonth(11); setYear(y => y - 1); } else setMonth(m => m - 1); };
  const next = () => { if (month === 11) { setMonth(0); setYear(y => y + 1); } else setMonth(m => m + 1); };
  const isToday = (day: number) => { const t = new Date(); return day === t.getDate() && month === t.getMonth() && year === t.getFullYear(); };
  const statusColor: Record<string, string> = { PRESENT: 'present', LATE: 'late', ABSENT: 'absent', HALF_DAY: 'half-day', ON_LEAVE: 'leave', HOLIDAY: 'holiday', WEEKEND: '' };

  return (
    <>
      <div className="page-header"><h1>My Attendance</h1><p>View your attendance history</p></div>
      <div className="card" style={{ marginBottom: 24 }}>
        <div className="calendar-header">
          <button className="btn btn-secondary btn-sm" onClick={prev}><ChevronLeft size={16} /></button>
          <span className="calendar-title">{monthName}</span>
          <button className="btn btn-secondary btn-sm" onClick={next}><ChevronRight size={16} /></button>
        </div>
        <div className="calendar-grid">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => <div className="calendar-day-header" key={d}>{d}</div>)}
          {Array.from({ length: firstDay }, (_, i) => <div key={`e-${i}`} className="calendar-day" />)}
          {Array.from({ length: daysInMonth }, (_, i) => {
            const day = i + 1;
            const status = getStatus(day);
            return (
              <div key={day} className={`calendar-day ${isToday(day) ? 'today' : ''}`} style={isToday(day) ? { background: 'var(--primary-light)', borderRadius: 'var(--radius-sm)' } : {}}>
                {day}
                {status && statusColor[status] && <span className={`dot ${statusColor[status]}`} />}
              </div>
            );
          })}
        </div>
        <div style={{ display: 'flex', gap: 16, padding: '12px 16px', flexWrap: 'wrap', borderTop: '1px solid var(--border)', marginTop: 8 }}>
          {[['Present', 'present'], ['Late', 'late'], ['Absent', 'absent'], ['Half Day', 'half-day'], ['Leave', 'leave']].map(([l, c]) => (
            <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
              <span className={`dot ${c}`} style={{ position: 'static', width: 8, height: 8 }} />{l}
            </div>
          ))}
        </div>
      </div>
      <div className="card">
        <div className="card-header"><span className="card-title">Attendance Log</span></div>
        <div className="table-container">
          <table className="data-table">
            <thead><tr><th>Date</th><th>Clock In</th><th>Clock Out</th><th>Hours</th><th>Status</th></tr></thead>
            <tbody>
              {records.length === 0 ? (
                <tr><td colSpan={5} className="text-center" style={{ padding: 32, color: 'var(--text-secondary)' }}>No records for this month</td></tr>
              ) : records.map((r, i) => (
                <tr key={i}>
                  <td>{new Date(r.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</td>
                  <td>{r.clockIn ? new Date(r.clockIn).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '-'}</td>
                  <td>{r.clockOut ? new Date(r.clockOut).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '-'}</td>
                  <td>{r.totalHours ? `${r.totalHours.toFixed(1)}h` : '-'}</td>
                  <td><span className={`badge badge-${r.status.toLowerCase().replace('_', '-')}`}>{r.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
