import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const links = [
    { to: '/cars', label: 'Cars' },
    { to: '/services', label: 'Services' },
    { to: '/service-records', label: 'Service Records' },
    { to: '/payments', label: 'Payments' },
    { to: '/reports', label: 'Reports' },
  ];

  return (
    <nav className="sticky top-0 z-40 border-b border-slate-800 bg-slate-950/95 text-white shadow-lg backdrop-blur">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-lg font-black text-slate-950">S</span>
          <div>
            <span className="block text-lg font-extrabold">SmartPark</span>
            <span className="hidden text-xs font-semibold uppercase text-emerald-300 sm:block">CRPMS</span>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-1">
          {links.map(link => (
            <Link
              key={link.to}
              to={link.to}
              className={`rounded-xl px-3 py-2 text-sm font-semibold transition-colors ${
                location.pathname === link.to
                  ? 'bg-emerald-500 text-slate-950'
                  : 'text-slate-200 hover:bg-slate-800 hover:text-white'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-3">
          <span className="rounded-full border border-slate-700 px-3 py-1.5 text-sm text-slate-200">User: {user?.username}</span>
          <button
            onClick={handleLogout}
            className="rounded-xl bg-rose-600 px-3 py-2 text-sm font-bold text-white transition-colors hover:bg-rose-700"
          >
            Logout
          </button>
        </div>

        <button className="md:hidden rounded-xl border border-slate-700 p-2 text-white" onClick={() => setMenuOpen(!menuOpen)}>
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {menuOpen
              ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            }
          </svg>
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-slate-800 bg-slate-950 px-4 pb-4 flex flex-col gap-1">
          {links.map(link => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setMenuOpen(false)}
              className={`rounded-xl px-3 py-2 text-sm font-semibold ${
                location.pathname === link.to ? 'bg-emerald-500 text-slate-950' : 'text-slate-200 hover:bg-slate-800'
              }`}
            >
              {link.label}
            </Link>
          ))}
          <div className="border-t border-slate-800 mt-2 pt-2 flex items-center justify-between">
            <span className="text-slate-300 text-sm">User: {user?.username}</span>
            <button onClick={handleLogout} className="rounded-xl bg-rose-600 px-3 py-2 text-sm font-bold text-white hover:bg-rose-700">
              Logout
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
