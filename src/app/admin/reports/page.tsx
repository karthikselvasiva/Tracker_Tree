'use client';
import { useState, useEffect } from 'react';
import { BarChart3, Download } from 'lucide-react';

interface ReportData { userName: string; department: string; present: number; absent: number; late: number; halfDay: number; leaves: number; totalHours: number }

export default function ReportsPage() {
  const [reports, setReports] = useState<ReportData[]>([]);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());

  useEffect(() => {
    fetch(`/api/admin/reports?month=${month}&year=${year}`).then(r => r.json()).then(d => { if (d.reports) setReports(d.reports); });
  }, [month, year]);

  const exportCSV = () => {
    const headers = 'Employee,Department,Present,Absent,Late,Half Day,Leaves,Total Hours\n';
    const rows = reports.map(r => `${r.userName},${r.department},${r.present},${r.absent},${r.late},${r.halfDay},${r.leaves},${r.totalHours}`).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `attendance-report-${month}-${year}.csv`; a.click();
  };

  return (
    <>
      <div className="page-header flex-between">
        <div><h1>Attendance Reports</h1><p>Monthly attendance summary</p></div>
        <button className="btn btn-primary" onClick={exportCSV}><Download size={16} /> Export CSV</button>
      </div>
      <div className="filter-bar">
        <select className="form-select" value={month} onChange={e => setMonth(Number(e.target.value))}>
          {Array.from({ length: 12 }, (_, i) => <option key={i} value={i + 1}>{new Date(2000, i).toLocaleString('en-US', { month: 'long' })}</option>)}
        </select>
        <select className="form-select" value={year} onChange={e => setYear(Number(e.target.value))}>
          {[2024, 2025, 2026, 2027].map(y => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>
      <div className="card">
        {reports.length === 0 ? (
          <div className="empty-state"><BarChart3 /><h3>No Data</h3><p>No attendance data for this period</p></div>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead><tr><th>Employee</th><th>Department</th><th>Present</th><th>Absent</th><th>Late</th><th>Half Day</th><th>Leaves</th><th>Hours</th></tr></thead>
              <tbody>
                {reports.map((r, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 500 }}>{r.userName}</td><td>{r.department}</td>
                    <td><span className="badge badge-present">{r.present}</span></td>
                    <td><span className="badge badge-absent">{r.absent}</span></td>
                    <td><span className="badge badge-late">{r.late}</span></td>
                    <td><span className="badge badge-half-day">{r.halfDay}</span></td>
                    <td><span className="badge badge-leave">{r.leaves}</span></td>
                    <td>{r.totalHours.toFixed(1)}h</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
