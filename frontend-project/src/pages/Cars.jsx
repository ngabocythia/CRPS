import React, { useState, useEffect } from 'react';
import API from '../api/axios';

const EMPTY = { plateNumber: '', type: '', model: '', manufacturingYear: '', driverPhone: '', mechanicName: '' };

export default function Cars() {
  const [cars, setCars] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchCars = async () => {
    try { const res = await API.get('/cars'); setCars(res.data); }
    catch (e) { console.error(e); }
  };

  useEffect(() => { fetchCars(); }, []);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    const { plateNumber, type, model, manufacturingYear, driverPhone, mechanicName } = form;
    if (!plateNumber.trim()) return 'Plate number is required.';
    if (!type.trim()) return 'Car type is required.';
    if (!model.trim()) return 'Model is required.';
    if (!manufacturingYear) return 'Manufacturing year is required.';
    const yr = parseInt(manufacturingYear);
    if (isNaN(yr) || yr < 1900 || yr > new Date().getFullYear()) return `Year must be between 1900 and ${new Date().getFullYear()}.`;
    if (!driverPhone.trim()) return 'Driver phone is required.';
    if (!/^\+?[\d\s\-]{7,15}$/.test(driverPhone)) return 'Enter a valid phone number.';
    if (!mechanicName.trim()) return 'Mechanic name is required.';
    return null;
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setError(''); setSuccess('');
    const err = validate();
    if (err) { setError(err); return; }
    setLoading(true);
    try {
      await API.post('/cars', { ...form, manufacturingYear: parseInt(form.manufacturingYear) });
      setSuccess('Car added successfully.');
      setForm(EMPTY);
      fetchCars();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add car.');
    } finally { setLoading(false); }
  };

  return (
    <div className="app-shell">
      <section className="page-hero">
        <div className="page-hero-inner">
          <div>
            <p className="eyebrow">Garage Registry</p>
            <h2 className="page-title">Car Management</h2>
            <p className="page-subtitle">Register customer vehicles with driver contacts and assigned mechanics for fast service tracking.</p>
          </div>
          <div className="stat-card min-w-40">
            <p className="stat-label">Registered Cars</p>
            <p className="stat-value">{cars.length}</p>
          </div>
        </div>
      </section>

      <div className="panel mb-8 p-5 sm:p-6">
        <h3 className="panel-title mb-1">Add New Car</h3>
        <p className="panel-subtitle mb-4">Capture the complete car details before creating a service record.</p>
        {error && <div className="alert-error mb-4">{error}</div>}
        {success && <div className="alert-success mb-4">{success}</div>}
        <form onSubmit={handleSubmit} className="form-grid">
          {[
            { name: 'plateNumber', label: 'Plate Number', placeholder: 'e.g. RAB 123A' },
            { name: 'type', label: 'Car Type', placeholder: 'e.g. Sedan, SUV' },
            { name: 'model', label: 'Model', placeholder: 'e.g. Toyota Corolla' },
            { name: 'manufacturingYear', label: 'Manufacturing Year', placeholder: 'e.g. 2020', type: 'number' },
            { name: 'driverPhone', label: 'Driver Phone', placeholder: 'e.g. +250788000000' },
            { name: 'mechanicName', label: 'Mechanic Name', placeholder: 'e.g. Jean Pierre' },
          ].map(f => (
            <div key={f.name}>
              <label className="field-label">{f.label}</label>
              <input
                type={f.type || 'text'} name={f.name} value={form[f.name]}
                onChange={handleChange} placeholder={f.placeholder}
                className="field-control"
              />
            </div>
          ))}
          <div className="md:col-span-2 lg:col-span-3 flex justify-end">
            <button type="submit" disabled={loading}
              className="btn-primary">
              {loading ? 'Saving...' : 'Add Car'}
            </button>
          </div>
        </form>
      </div>

      <div className="table-wrap">
        <div className="panel-header">
          <h3 className="panel-title">Registered Cars ({cars.length})</h3>
          <p className="panel-subtitle">All vehicles currently stored in the SmartPark system.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                {['#', 'Plate Number', 'Type', 'Model', 'Year', 'Driver Phone', 'Mechanic'].map(h => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {cars.length === 0
                ? <tr><td colSpan={7} className="text-center py-8 text-slate-400">No cars registered yet.</td></tr>
                : cars.map((car, i) => (
                  <tr key={car._id}>
                    <td>{i + 1}</td>
                    <td className="font-bold text-emerald-700">{car.plateNumber}</td>
                    <td>{car.type}</td>
                    <td>{car.model}</td>
                    <td>{car.manufacturingYear}</td>
                    <td>{car.driverPhone}</td>
                    <td>{car.mechanicName}</td>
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
