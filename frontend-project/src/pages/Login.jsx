import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    if (!form.username.trim() || !form.password.trim()) {
      setError('Both username and password are required.');
      return;
    }
    setLoading(true);
    try {
      await login(form.username, form.password);
      navigate('/cars');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-8 text-white">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="hidden lg:block">
          <p className="eyebrow text-emerald-300">Car Repair Payment Management System</p>
          <h1 className="mt-4 max-w-2xl text-5xl font-black leading-tight">
            SmartPark keeps services, payments, and daily reports organized.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-slate-300">
            A practical dashboard for managing cars, garage services, service records, payments, and printable reports.
          </p>
          <div className="mt-8 grid max-w-xl grid-cols-3 gap-3">
            {['Cars', 'Services', 'Reports'].map(item => (
              <div key={item} className="rounded-2xl border border-slate-800 bg-white/5 p-4">
                <p className="text-sm font-bold text-emerald-300">{item}</p>
                <p className="mt-1 text-xs text-slate-400">Ready module</p>
              </div>
            ))}
          </div>
        </div>

        <div className="w-full rounded-3xl border border-white/10 bg-white p-6 text-slate-950 shadow-2xl sm:p-8">
        <div className="text-center mb-8">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500 text-2xl font-black text-slate-950">S</div>
          <h1 className="text-3xl font-black text-slate-950">SmartPark</h1>
          <p className="text-slate-500 mt-1 text-sm">Car Repair Management System</p>
          <p className="text-slate-400 text-xs mt-1">Rubavu District, Western Province, Rwanda</p>
        </div>

        {error && (
          <div className="alert-error mb-5">
            {error}
          </div>
        )}
        {location.state?.message && (
          <div className="alert-success mb-5">
            {location.state.message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="field-label">Username</label>
            <input
              type="text" name="username" value={form.username} onChange={handleChange}
              placeholder="Enter your username"
              className="field-control"
            />
          </div>
          <div>
            <label className="field-label">Password</label>
            <input
              type="password" name="password" value={form.password} onChange={handleChange}
              placeholder="Enter your password"
              className="field-control"
            />
          </div>
          <button
            type="submit" disabled={loading}
            className="btn-primary w-full"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
        <p className="text-center text-sm text-slate-500 mt-5">
          Need a new account?{' '}
          <Link to="/register" className="font-bold text-emerald-700 hover:text-emerald-800">
            Register
          </Link>
        </p>
        <p className="text-center text-xs text-slate-400 mt-6">SmartPark (c) 2026</p>
        </div>
      </div>
    </div>
  );
}
