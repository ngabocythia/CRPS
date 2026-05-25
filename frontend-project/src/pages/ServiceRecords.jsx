import React, { useState, useEffect } from 'react';
import API from '../api/axios';

const EMPTY = {
  car: '', service: '', serviceDate: '', amountPaid: '',
  paymentDate: '', paymentStatus: 'Not Paid'
};

export default function ServiceRecords() {
  const [records, setRecords] = useState([]);
  const [cars, setCars] = useState([]);
  const [services, setServices] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchAll = async () => {
    try {
      const [r, c, s] = await Promise.all([
        API.get('/service-records'),
        API.get('/cars'),
        API.get('/services'),
      ]);
      setRecords(r.data);
      setCars(c.data);
      setServices(s.data);
    } catch (e) { console.error(e); }
  };

  useEffect(() => { fetchAll(); }, []);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });
  const selectedService = services.find(s => s._id === form.service);
  const calculatedStatus = (() => {
    const amountPaid = Number(form.amountPaid || 0);
    const servicePrice = Number(selectedService?.servicePrice || 0);
    if (!servicePrice || amountPaid <= 0) return 'Not Paid';
    if (amountPaid < servicePrice) return 'Partially Paid';
    return 'Fully Paid';
  })();

  const validate = () => {
    if (!form.car) return 'Please select a car.';
    if (!form.service) return 'Please select a service.';
    if (!form.serviceDate) return 'Service date is required.';
    if (form.amountPaid === '' || isNaN(form.amountPaid)) return 'Amount paid must be a number.';
    if (parseFloat(form.amountPaid) < 0) return 'Amount paid cannot be negative.';
    return null;
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setError(''); setSuccess('');
    const err = validate();
    if (err) { setError(err); return; }
    setLoading(true);
    try {
      const payload = {
        car: form.car,
        service: form.service,
        serviceDate: form.serviceDate,
        amountPaid: parseFloat(form.amountPaid),
        paymentDate: form.paymentDate
      };
      if (!payload.paymentDate) delete payload.paymentDate;
      if (editId) {
        await API.put(`/service-records/${editId}`, payload);
        setSuccess('Service record updated.');
        setEditId(null);
      } else {
        await API.post('/service-records', payload);
        setSuccess('Service record added.');
      }
      setForm(EMPTY);
      fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed.');
    } finally { setLoading(false); }
  };

  const handleEdit = rec => {
    setEditId(rec._id);
    setForm({
      car: rec.car._id,
      service: rec.service._id,
      serviceDate: rec.serviceDate?.slice(0, 10) || '',
      amountPaid: rec.amountPaid,
      paymentDate: rec.paymentDate?.slice(0, 10) || '',
      paymentStatus: rec.paymentStatus,
    });
    setError(''); setSuccess('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async id => {
    if (!window.confirm('Delete this service record?')) return;
    try {
      await API.delete(`/service-records/${id}`);
      setSuccess('Record deleted.');
      fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed.');
    }
  };

  const handleCancel = () => { setEditId(null); setForm(EMPTY); setError(''); setSuccess(''); };

  const statusColor = s => {
    if (s === 'Fully Paid') return 'bg-emerald-100 text-emerald-700';
    if (s === 'Partially Paid') return 'bg-amber-100 text-amber-700';
    return 'bg-rose-100 text-rose-700';
  };

  return (
    <div className="app-shell">
      <section className="page-hero">
        <div className="page-hero-inner">
          <div>
            <p className="eyebrow">Repair Workflow</p>
            <h2 className="page-title">Service Records</h2>
            <p className="page-subtitle">Connect a car to a service, track payment progress, and update repair records from one place.</p>
          </div>
          <div className="stat-grid lg:min-w-[28rem]">
            <div className="stat-card">
              <p className="stat-label">Records</p>
              <p className="stat-value">{records.length}</p>
            </div>
            <div className="stat-card">
              <p className="stat-label">Fully Paid</p>
              <p className="stat-value">{records.filter(r => r.paymentStatus === 'Fully Paid').length}</p>
            </div>
          </div>
        </div>
      </section>

      <div className="panel mb-8 p-5 sm:p-6">
        <h3 className="panel-title mb-1">{editId ? 'Edit Service Record' : 'Add New Service Record'}</h3>
        <p className="panel-subtitle mb-4">The payment status is calculated automatically from the selected service price.</p>
        {error && <div className="alert-error mb-4">{error}</div>}
        {success && <div className="alert-success mb-4">{success}</div>}

        <form onSubmit={handleSubmit} className="form-grid">
          <div>
            <label className="field-label">Car (Plate Number)</label>
            <select name="car" value={form.car} onChange={handleChange}
              className="field-control">
              <option value="">-- Select Car --</option>
              {cars.map(c => <option key={c._id} value={c._id}>{c.plateNumber} - {c.model}</option>)}
            </select>
          </div>
          <div>
            <label className="field-label">Service</label>
            <select name="service" value={form.service} onChange={handleChange}
              className="field-control">
              <option value="">-- Select Service --</option>
              {services.map(s => <option key={s._id} value={s._id}>{s.serviceName} - {s.servicePrice.toLocaleString()} RWF</option>)}
            </select>
          </div>
          <div>
            <label className="field-label">Service Date</label>
            <input type="date" name="serviceDate" value={form.serviceDate} onChange={handleChange}
              className="field-control" />
          </div>
          <div>
            <label className="field-label">Amount Paid (RWF)</label>
            <input type="number" name="amountPaid" value={form.amountPaid} onChange={handleChange}
              placeholder="e.g. 10000" min="0"
              className="field-control" />
          </div>
          <div>
            <label className="field-label">Payment Date</label>
            <input type="date" name="paymentDate" value={form.paymentDate} onChange={handleChange}
              className="field-control" />
          </div>
          <div>
            <label className="field-label">Payment Status</label>
            <div className="field-readonly">
              {calculatedStatus}
            </div>
          </div>
          <div className="md:col-span-2 lg:col-span-3 flex justify-end gap-3">
            {editId && (
              <button type="button" onClick={handleCancel}
                className="btn-secondary">
                Cancel
              </button>
            )}
            <button type="submit" disabled={loading}
              className="btn-primary">
              {loading ? 'Saving...' : editId ? 'Update Record' : 'Add Record'}
            </button>
          </div>
        </form>
      </div>

      <div className="table-wrap">
        <div className="panel-header">
          <h3 className="panel-title">All Service Records ({records.length})</h3>
          <p className="panel-subtitle">Repair history, payments, and record actions.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                {['#', 'Plate No.', 'Service', 'Service Date', 'Amount Paid', 'Payment Date', 'Status', 'Actions'].map(h => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {records.length === 0
                ? <tr><td colSpan={8} className="text-center py-8 text-slate-400">No service records yet.</td></tr>
                : records.map((r, i) => (
                  <tr key={r._id}>
                    <td>{i + 1}</td>
                    <td className="font-bold text-emerald-700">{r.car?.plateNumber}</td>
                    <td>{r.service?.serviceName}</td>
                    <td>{r.serviceDate ? new Date(r.serviceDate).toLocaleDateString() : '-'}</td>
                    <td>{r.amountPaid?.toLocaleString()} RWF</td>
                    <td>{r.paymentDate ? new Date(r.paymentDate).toLocaleDateString() : '-'}</td>
                    <td>
                      <span className={`badge ${statusColor(r.paymentStatus)}`}>
                        {r.paymentStatus}
                      </span>
                    </td>
                    <td>
                      <div className="flex gap-2">
                      <button onClick={() => handleEdit(r)}
                        className="btn-warning">
                        Edit
                      </button>
                      <button onClick={() => handleDelete(r._id)}
                        className="btn-danger">
                        Delete
                      </button>
                      </div>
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
