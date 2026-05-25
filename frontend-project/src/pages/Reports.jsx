import React, { useEffect, useState } from 'react';
import API from '../api/axios';

export default function Reports() {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [daily, setDaily] = useState([]);
  const [bills, setBills] = useState([]);
  const [error, setError] = useState('');

  const fetchReports = async selectedDate => {
    const [dailyRes, billsRes] = await Promise.all([
      API.get(`/reports/daily-payment?date=${selectedDate}`),
      API.get('/reports/all-bills'),
    ]);
    setDaily(dailyRes.data);
    setBills(billsRes.data);
  };

  useEffect(() => {
    fetchReports(date).catch(() => setError('Failed to load reports.'));
  }, [date]);

  const dailyTotal = daily.reduce((sum, row) => sum + Number(row.amountPaid || 0), 0);

  return (
    <div className="app-shell">
      <section className="page-hero no-print">
        <div className="page-hero-inner">
          <div>
            <p className="eyebrow">Printable Evidence</p>
            <h2 className="page-title">Reports</h2>
            <p className="page-subtitle">Generate daily payment reports and service bills for assessment and business records.</p>
          </div>
          <button onClick={() => window.print()} className="btn-primary">
            Print Report
          </button>
        </div>
      </section>

      {error && <div className="no-print alert-error mb-4">{error}</div>}

      <div className="panel p-5 mb-8 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-4">
          <div>
            <h3 className="panel-title">Daily Service Payment Report</h3>
            <p className="panel-subtitle">Total collected: {dailyTotal.toLocaleString()} RWF</p>
          </div>
          <div className="no-print">
            <label className="field-label">Report Date</label>
            <input type="date" value={date} onChange={e => setDate(e.target.value)} className="field-control" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>{['#', 'Plate Number', 'Service', 'Service Date', 'Amount Paid'].map(h => <th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {daily.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-8 text-slate-400">No payments found for this date.</td></tr>
              ) : daily.map((row, i) => (
                <tr key={`${row.plateNumber}-${i}`}>
                  <td>{i + 1}</td>
                  <td className="font-bold text-emerald-700">{row.plateNumber}</td>
                  <td>{row.serviceName}</td>
                  <td>{new Date(row.serviceDate).toLocaleDateString()}</td>
                  <td>{Number(row.amountPaid).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="table-wrap">
        <div className="panel-header">
          <h3 className="panel-title">All Service Bills ({bills.length})</h3>
          <p className="panel-subtitle">Complete bill list with payment status for every service record.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>{['#', 'Plate', 'Service', 'Price', 'Paid', 'Status', 'Payment Date'].map(h => <th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {bills.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-8 text-slate-400">No bills available.</td></tr>
              ) : bills.map((bill, i) => (
                <tr key={bill._id}>
                  <td>{i + 1}</td>
                  <td className="font-bold text-emerald-700">{bill.plateNumber}</td>
                  <td>{bill.serviceName}</td>
                  <td>{Number(bill.servicePrice).toLocaleString()}</td>
                  <td>{Number(bill.amountPaid).toLocaleString()}</td>
                  <td>{bill.paymentStatus}</td>
                  <td>{bill.paymentDate ? new Date(bill.paymentDate).toLocaleDateString() : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
