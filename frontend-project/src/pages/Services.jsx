import React, { useState, useEffect } from 'react';
import API from '../api/axios';

const EMPTY = { serviceCode: '', serviceName: '', servicePrice: '', serviceDescription: '' };

export default function Services() {
  const [services, setServices] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchServices = async () => {
    try { const res = await API.get('/services'); setServices(res.data); }
    catch (e) { console.error(e); }
  };

  useEffect(() => { fetchServices(); }, []);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    if (!form.serviceCode.trim()) return 'Service code is required.';
    if (!form.serviceName.trim()) return 'Service name is required.';
    if (!form.servicePrice) return 'Service price is required.';
    if (isNaN(form.servicePrice) || parseFloat(form.servicePrice) < 0) return 'Price must be a positive number.';
    return null;
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setError(''); setSuccess('');
    const err = validate();
    if (err) { setError(err); return; }
    setLoading(true);
    try {
      await API.post('/services', { ...form, servicePrice: parseFloat(form.servicePrice) });
      setSuccess('Service added successfully.');
      setForm(EMPTY);
      fetchServices();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add service.');
    } finally { setLoading(false); }
  };

  return (
    <div className="app-shell">
      <section className="page-hero">
        <div className="page-hero-inner">
          <div>
            <p className="eyebrow">Service Catalogue</p>
            <h2 className="page-title">Service Management</h2>
            <p className="page-subtitle">Create clear repair services with codes, prices, and descriptions for accurate billing.</p>
          </div>
          <div className="stat-card min-w-40">
            <p className="stat-label">Available Services</p>
            <p className="stat-value">{services.length}</p>
          </div>
        </div>
      </section>

      <div className="panel mb-8 p-5 sm:p-6">
        <h3 className="panel-title mb-1">Add New Service</h3>
        <p className="panel-subtitle mb-4">Define services once, then reuse them when recording car repairs.</p>
        {error && <div className="alert-error mb-4">{error}</div>}
        {success && <div className="alert-success mb-4">{success}</div>}
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="field-label">Service Code</label>
            <input type="text" name="serviceCode" value={form.serviceCode} onChange={handleChange}
              placeholder="e.g. SRV001"
              className="field-control" />
          </div>
          <div>
            <label className="field-label">Service Name</label>
            <input type="text" name="serviceName" value={form.serviceName} onChange={handleChange}
              placeholder="e.g. Oil Change"
              className="field-control" />
          </div>
          <div>
            <label className="field-label">Service Price (RWF)</label>
            <input type="number" name="servicePrice" value={form.servicePrice} onChange={handleChange}
              placeholder="e.g. 15000" min="0"
              className="field-control" />
          </div>
          <div>
            <label className="field-label">Description (optional)</label>
            <input type="text" name="serviceDescription" value={form.serviceDescription} onChange={handleChange}
              placeholder="Brief description"
              className="field-control" />
          </div>
          <div className="md:col-span-2 flex justify-end">
            <button type="submit" disabled={loading}
              className="btn-primary">
              {loading ? 'Saving...' : 'Add Service'}
            </button>
          </div>
        </form>
      </div>

      <div className="table-wrap">
        <div className="panel-header">
          <h3 className="panel-title">Available Services ({services.length})</h3>
          <p className="panel-subtitle">Service catalogue used by the repair records and reports.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                {['#', 'Code', 'Service Name', 'Price (RWF)', 'Description'].map(h => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {services.length === 0
                ? <tr><td colSpan={5} className="text-center py-8 text-slate-400">No services added yet.</td></tr>
                : services.map((s, i) => (
                  <tr key={s._id}>
                    <td>{i + 1}</td>
                    <td className="font-bold text-emerald-700">{s.serviceCode}</td>
                    <td>{s.serviceName}</td>
                    <td>{s.servicePrice.toLocaleString()}</td>
                    <td className="text-slate-500">{s.serviceDescription || '-'}</td>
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
