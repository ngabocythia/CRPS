import React, { useState, useEffect } from 'react';
import API from '../api/axios';

const EMPTY = { serviceRecord: '', paymentDate: '', receivedBy: '' };

export default function Payments() {
  const [payments, setPayments] = useState([]);
  const [records, setRecords] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchAll = async () => {
    try {
      const [p, r] = await Promise.all([
        API.get('/payments'),
        API.get('/service-records'),
      ]);
      setPayments(p.data);
      setRecords(r.data);
    } catch (e) { console.error(e); }
  };

  useEffect(() => { fetchAll(); }, []);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    if (!form.serviceRecord) return 'Please select a service record.';
    if (!form.paymentDate) return 'Payment date is required.';
    if (!form.receivedBy.trim()) return 'Received by is required.';
    return null;
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setError(''); setSuccess('');
    const err = validate();
    if (err) { setError(err); return; }
    setLoading(true);
    try {
      await API.post('/payments', form);
      setSuccess('Payment recorded successfully.');
      setForm(EMPTY);
      fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to record payment.');
    } finally { setLoading(false); }
  };

  return (
    <div className="app-shell">
      <section className="page-hero">
        <div className="page-hero-inner">
          <div>
            <p className="eyebrow">Cash Office</p>
            <h2 className="page-title">Payment Management</h2>
            <p className="page-subtitle">Record service payments and keep proof of who received each payment.</p>
          </div>
          <div className="stat-card min-w-40">
            <p className="stat-label">Payments</p>
            <p className="stat-value">{payments.length}</p>
          </div>
        </div>
      </section>

      <div className="panel mb-8 p-5 sm:p-6">
        <h3 className="panel-title mb-1">Record New Payment</h3>
        <p className="panel-subtitle mb-4">Choose a service record, payment date, and receiver name.</p>
        {error && <div className="alert-error mb-4">{error}</div>}
        {success && <div className="alert-success mb-4">{success}</div>}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="field-label">Service Record</label>
            <select name="serviceRecord" value={form.serviceRecord} onChange={handleChange}
              className="field-control">
              <option value="">-- Select Service Record --</option>
              {records.map(r => (
                <option key={r._id} value={r._id}>
                  {r.car?.plateNumber} - {r.service?.serviceName} ({r.paymentStatus})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="field-label">Payment Date</label>
            <input type="date" name="paymentDate" value={form.paymentDate} onChange={handleChange}
              className="field-control" />
          </div>
          <div>
            <label className="field-label">Received By</label>
            <input type="text" name="receivedBy" value={form.receivedBy} onChange={handleChange}
              placeholder="e.g. Manager Name"
              className="field-control" />
          </div>
          <div className="md:col-span-3 flex justify-end">
            <button type="submit" disabled={loading}
              className="btn-primary">
              {loading ? 'Saving...' : 'Record Payment'}
            </button>
          </div>
        </form>
      </div>

      <div className="table-wrap">
        <div className="panel-header">
          <h3 className="panel-title">Payment Records ({payments.length})</h3>
          <p className="panel-subtitle">All recorded payments with linked car and service details.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                {['#', 'Plate No.', 'Service', 'Amount Paid', 'Payment Date', 'Received By', 'Status'].map(h => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {payments.length === 0
                ? <tr><td colSpan={7} className="text-center py-8 text-slate-400">No payments recorded yet.</td></tr>
                : payments.map((p, i) => (
                  <tr key={p._id}>
                    <td>{i + 1}</td>
                    <td className="font-bold text-emerald-700">{p.serviceRecord?.car?.plateNumber}</td>
                    <td>{p.serviceRecord?.service?.serviceName}</td>
                    <td>{p.serviceRecord?.amountPaid?.toLocaleString()} RWF</td>
                    <td>{p.paymentDate ? new Date(p.paymentDate).toLocaleDateString() : '-'}</td>
                    <td>{p.receivedBy}</td>
                    <td>
                      <span className={`badge ${
                        p.serviceRecord?.paymentStatus === 'Fully Paid' ? 'bg-emerald-100 text-emerald-700' :
                        p.serviceRecord?.paymentStatus === 'Partially Paid' ? 'bg-amber-100 text-amber-700' :
                        'bg-rose-100 text-rose-700'
                      }`}>
                        {p.serviceRecord?.paymentStatus}
                      </span>
                    </td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
