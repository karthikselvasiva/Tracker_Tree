'use client';
import { useState, useEffect, useCallback } from 'react';
import { Clock, MapPin, LogIn, LogOut, CalendarDays, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react';

interface TodayRecord { clockIn: string | null; clockOut: string | null; totalHours: number | null; status: string }
interface LeaveBalanceData { leaveType: string; total: number; used: number }

export default function DashboardPage() {
  const [time, setTime] = useState(new Date());
  const [todayRecord, setTodayRecord] = useState<TodayRecord | null>(null);
  const [leaveBalances, setLeaveBalances] = useState<LeaveBalanceData[]>([]);
  const [recentRecords, setRecentRecords] = useState<Array<{ date: string; clockIn: string; clockOut: string; totalHours: number; status: string }>>([]);
  const [loading, setLoading] = useState(false);
  const [locationStatus, setLocationStatus] = useState<{ checking: boolean; isWithin: boolean; distance: number | null; error: string | null }>({
    checking: false, isWithin: false, distance: null, error: null
  });
  const [toast, setToast] = useState<{ msg: string; type: string } | null>(null);

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const fetchData = useCallback(async () => {
    try {
      const [todayRes, balRes, recentRes] = await Promise.all([
        fetch('/api/attendance/today'), fetch('/api/leave/balance'), fetch('/api/attendance/recent'),
      ]);
      const todayData = await todayRes.json();
      const balData = await balRes.json();
      const recentData = await recentRes.json();
      if (todayData.record) setTodayRecord(todayData.record);
      if (balData.balances) setLeaveBalances(balData.balances);
      if (recentData.records) setRecentRecords(recentData.records);
    } catch { /* ignore */ }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const showToast = (msg: string, type: string) => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleClock = async () => {
    setLoading(true);
    setLocationStatus({ checking: true, isWithin: false, distance: null, error: null });
    if (!navigator.geolocation) {
      setLocationStatus({ checking: false, isWithin: false, distance: null, error: 'Geolocation not supported' });
      setLoading(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const action = todayRecord?.clockIn && !todayRecord?.clockOut ? 'clock-out' : 'clock-in';
          const res = await fetch('/api/attendance/clock', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ latitude: pos.coords.latitude, longitude: pos.coords.longitude, action }),
          });
          const data = await res.json();
          if (!res.ok) {
            setLocationStatus({ checking: false, isWithin: false, distance: data.distance || null, error: data.error });
            showToast(data.error, 'error');
          } else {
            setLocationStatus({ checking: false, isWithin: true, distance: data.distance, error: null });
            showToast(action === 'clock-in' ? '✅ Clocked In!' : '✅ Clocked Out!', 'success');
            fetchData();
          }
        } catch {
          showToast('Failed to record attendance', 'error');
        }
        setLoading(false);
      },
      (err) => {
        setLocationStatus({ checking: false, isWithin: false, distance: null, error: `Location error: ${err.message}` });
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const isClockedIn = todayRecord?.clockIn && !todayRecord?.clockOut;
  const isClockedOut = todayRecord?.clockIn && todayRecord?.clockOut;
  const formatTime = (d: Date) => d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
  const formatDate = (d: Date) => d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  const leaveColors: Record<string, string> = { EL: 'var(--primary)', CL: 'var(--info)', SL: 'var(--danger)', LOP: 'var(--warning)' };
  const leaveLabels: Record<string, string> = { EL: 'Earned Leave', CL: 'Casual Leave', SL: 'Sick Leave', LOP: 'Loss of Pay' };

  return (
    <>
      {toast && <div className="toast-container"><div className={`toast ${toast.type}`}>{toast.msg}</div></div>}
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Welcome back! Here&apos;s your attendance overview.</p>
      </div>
      <div className="grid-2" style={{ marginBottom: 24 }}>
        {/* Clock Widget */}
        <div className="clock-widget">
          <div className="clock-time">{formatTime(time)}</div>
          <div className="clock-date">{formatDate(time)}</div>
          <button className={`clock-btn ${isClockedIn ? 'clocked-in' : ''}`} onClick={handleClock} disabled={loading || !!isClockedOut}>
            {loading ? <div className="spinner" style={{ borderColor: 'rgba(255,255,255,0.3)', borderTopColor: 'white', width: 28, height: 28 }} />
              : isClockedOut ? <><CheckCircle /> <span>Done</span></>
              : isClockedIn ? <><LogOut /> <span>Clock Out</span></>
              : <><LogIn /> <span>Clock In</span></>
            }
          </button>
          <div className="clock-status">
            {isClockedOut ? `Total: ${todayRecord?.totalHours?.toFixed(1)}h` : isClockedIn ? `Clocked in at ${new Date(todayRecord!.clockIn!).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}` : 'Tap to start your day'}
          </div>
          {locationStatus.distance !== null && (
            <div className="clock-location">
              <MapPin size={14} />
              {locationStatus.isWithin ? `Within range (${locationStatus.distance}m)` : `${locationStatus.distance}m from office`}
            </div>
          )}
          {locationStatus.error && (
            <div className="clock-location" style={{ color: '#FED7AA' }}>
              <AlertCircle size={14} /> {locationStatus.error}
            </div>
          )}
        </div>

        {/* Today Summary */}
        <div>
          <div className="stats-grid" style={{ marginBottom: 16 }}>
            <div className="stat-card">
              <div className="stat-icon green"><Clock size={22} /></div>
              <div className="stat-info">
                <h3>{todayRecord?.clockIn ? new Date(todayRecord.clockIn).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '--:--'}</h3>
                <p>Clock In</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon red"><Clock size={22} /></div>
              <div className="stat-info">
                <h3>{todayRecord?.clockOut ? new Date(todayRecord.clockOut).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '--:--'}</h3>
                <p>Clock Out</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon orange"><TrendingUp size={22} /></div>
              <div className="stat-info">
                <h3>{todayRecord?.totalHours ? `${todayRecord.totalHours.toFixed(1)}h` : '0h'}</h3>
                <p>Total Hours</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon blue"><CalendarDays size={22} /></div>
              <div className="stat-info">
                <h3>{todayRecord?.status || 'N/A'}</h3>
                <p>Status</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Leave Balance */}
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>Leave Balance</h2>
        <div className="leave-grid">
          {leaveBalances.map(b => (
            <div className="leave-card" key={b.leaveType}>
              <div className="leave-card-header">
                <span className="leave-type">{leaveLabels[b.leaveType] || b.leaveType}</span>
                <span className="badge badge-info" style={{ background: `${leaveColors[b.leaveType]}15`, color: leaveColors[b.leaveType] }}>{b.leaveType}</span>
              </div>
              <div className="leave-count">{b.total - b.used} <span>/ {b.total}</span></div>
              <div className="leave-progress" style={{ marginTop: 8 }}>
                <div className="leave-progress-bar" style={{ width: `${b.total > 0 ? (b.used / b.total) * 100 : 0}%`, background: leaveColors[b.leaveType] }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Attendance */}
      <div>
        <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>Recent Attendance</h2>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr><th>Date</th><th>Clock In</th><th>Clock Out</th><th>Hours</th><th>Status</th></tr>
            </thead>
            <tbody>
              {recentRecords.length === 0 ? (
                <tr><td colSpan={5} className="text-center" style={{ padding: 32, color: 'var(--text-secondary)' }}>No records yet</td></tr>
              ) : recentRecords.map((r, i) => (
                <tr key={i}>
                  <td>{new Date(r.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', weekday: 'short' })}</td>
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
