import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, LayoutDashboard, Wallet, Zap, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import './MobileBottomNav.css';

function MobileBottomNav() {
  const { setRailSheetOpen, setCopilotOpen } = useApp();

  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile quick navigation">
      <NavLink to="/home" className={({ isActive }) => `mbn-item ${isActive ? 'is-active' : ''}`}>
        <Home size={18} />
        <span>Home</span>
      </NavLink>
      <NavLink to="/dashboard" className={({ isActive }) => `mbn-item ${isActive ? 'is-active' : ''}`}>
        <LayoutDashboard size={18} />
        <span>Dashboard</span>
      </NavLink>
      <NavLink to="/income-expenses" className={({ isActive }) => `mbn-item ${isActive ? 'is-active' : ''}`}>
        <Wallet size={18} />
        <span>Money</span>
      </NavLink>
      <button type="button" className="mbn-item" onClick={() => setRailSheetOpen(true)}>
        <Zap size={18} />
        <span>Quick</span>
      </button>
      <button type="button" className="mbn-item" onClick={() => setCopilotOpen((v) => !v)}>
        <Sparkles size={18} />
        <span>Copilot</span>
      </button>
    </nav>
  );
}

export default MobileBottomNav;
