import React, { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  Search,
  Plus,
  Bell,
  Sun,
  Moon,
  ChevronDown,
  User,
  Settings,
  LogOut,
  Menu,
  X,
  Activity,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TOP_NAV_ITEMS, QUICK_ADD_OPTIONS } from './navConfig';
import logoImg from '../../assets/brand-mark.svg';
import './TopNavbar.css';

function TopNavbar() {
  const {
    user,
    logout,
    summary,
    analytics,
    getHealthStatus,
    theme,
    toggleTheme,
    setCommandOpen,
  } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const [openMenu, setOpenMenu] = useState(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const navRef = useRef(null);

  const health = getHealthStatus(summary.financialScore);
  const initial = user?.name ? user.name.charAt(0).toUpperCase() : '?';

  useEffect(() => {
    setOpenMenu(null);
    setMobileNavOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenMenu(null);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setMobileNavOpen(false);
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((v) => !v);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [setCommandOpen]);

  const handleLogout = () => {
    logout();
    setOpenMenu(null);
    navigate('/');
  };

  const notifications = [];
  if (summary.totalMonthlyEmi > 0) {
    notifications.push({
      id: 'emi',
      title: 'Monthly EMI Commitment',
      desc: `Active loan EMIs total ₹${Math.round(summary.totalMonthlyEmi).toLocaleString('en-IN')}/mo.`,
      to: '/insurance-loans?tab=loans',
    });
  }
  if (!summary.hasHealthInsurance) {
    notifications.push({
      id: 'health-ins',
      title: 'Health Insurance Missing',
      desc: 'No active health insurance policy found.',
      to: '/insurance-loans?tab=insurance',
    });
  }
  if (analytics?.predictions?.expenseForecast?.unusualPatterns?.length > 0) {
    const spike = analytics.predictions.expenseForecast.unusualPatterns[0];
    notifications.push({
      id: 'spike',
      title: `Spending Spike in ${spike.category}`,
      desc: `${spike.increasePct}% higher than your monthly average.`,
      to: '/income-expenses',
    });
  }
  if (notifications.length === 0) {
    notifications.push({
      id: 'ok',
      title: 'All caught up',
      desc: 'No urgent EMI, policy renewal, or budget alerts.',
      to: '/dashboard',
    });
  }

  return (
    <header className="top-navbar" ref={navRef}>
      <div className="top-navbar-inner">
        {/* LEFT: Logo + Main Navigation */}
        <div className="top-navbar-left">
          <button
            type="button"
            className="top-nav-icon-btn mobile-only-btn"
            onClick={() => setMobileNavOpen((v) => !v)}
            aria-label={mobileNavOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileNavOpen}
          >
            {mobileNavOpen ? <X size={18} /> : <Menu size={18} />}
          </button>

          <Link to="/dashboard" className="top-brand">
            <div className="top-brand-box">
              <img src={logoImg} alt="Digital Asset Tracker" className="top-brand-logo" />
            </div>
            <div className="top-brand-text">
              <span className="top-brand-name">Digital Asset Tracker</span>
              <span className="top-brand-sub">Wealth &amp; AI</span>
            </div>
          </Link>

          <nav className="top-nav-links" aria-label="Primary navigation">
            {TOP_NAV_ITEMS.map((item) =>
              item.items ? (
                <div
                  key={item.key}
                  className="top-nav-dropdown-wrap"
                  onMouseEnter={() => setOpenMenu(item.key)}
                  onMouseLeave={() => setOpenMenu((prev) => (prev === item.key ? null : prev))}
                >
                  <button
                    type="button"
                    className={`top-nav-link ${openMenu === item.key ? 'is-open' : ''}`}
                    onClick={() => setOpenMenu((prev) => (prev === item.key ? null : item.key))}
                    aria-expanded={openMenu === item.key}
                    aria-haspopup="menu"
                  >
                    <span>{item.label}</span>
                    <ChevronDown size={14} className="top-nav-chevron" />
                  </button>
                  {openMenu === item.key && (
                    <div className="top-mega-menu" role="menu">
                      {item.items.map((sub) => (
                        <Link
                          key={sub.to}
                          to={sub.to}
                          className="top-mega-item"
                          role="menuitem"
                          onClick={() => setOpenMenu(null)}
                        >
                          <div className="top-mega-title">{sub.label}</div>
                          <div className="top-mega-desc">{sub.desc}</div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <NavLink
                  key={item.key}
                  to={item.to}
                  className={({ isActive }) => `top-nav-link ${isActive ? 'is-active' : ''}`}
                >
                  {item.label}
                </NavLink>
              )
            )}
          </nav>
        </div>

        {/* RIGHT: Search Icon, Quick Add, Notifications Bell, Avatar Menu */}
        <div className="top-navbar-right">
          <button
            type="button"
            className="top-nav-icon-btn"
            onClick={() => setCommandOpen(true)}
            aria-label="Search (Ctrl+K)"
            title="Search (Ctrl+K)"
          >
            <Search size={18} />
          </button>

          {/* Quick Add */}
          <div className="top-nav-dropdown-wrap">
            <button
              type="button"
              className="btn btn-accent btn-sm top-quick-add-btn"
              onClick={() => setOpenMenu((prev) => (prev === 'quickadd' ? null : 'quickadd'))}
              aria-expanded={openMenu === 'quickadd'}
              aria-haspopup="menu"
            >
              <Plus size={16} />
              <span className="hide-sm">Quick Add</span>
            </button>
            {openMenu === 'quickadd' && (
              <div className="top-popover-menu" role="menu">
                <div className="top-popover-header">Quick Add</div>
                {QUICK_ADD_OPTIONS.map((opt) => (
                  <Link
                    key={opt.key}
                    to={opt.to}
                    className="top-popover-item"
                    role="menuitem"
                    onClick={() => setOpenMenu(null)}
                  >
                    <span>{opt.label}</span>
                    <kbd className="top-kbd">{opt.shortcut}</kbd>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Notifications Bell */}
          <div className="top-nav-dropdown-wrap">
            <button
              type="button"
              className="top-nav-icon-btn"
              onClick={() => setOpenMenu((prev) => (prev === 'notif' ? null : 'notif'))}
              aria-label="Notifications"
              aria-expanded={openMenu === 'notif'}
            >
              <Bell size={18} />
              {notifications.some((n) => n.id !== 'ok') && <span className="notif-dot" />}
            </button>
            {openMenu === 'notif' && (
              <div className="top-popover-menu top-notif-menu" role="menu">
                <div className="top-popover-header">Notifications</div>
                {notifications.map((n) => (
                  <Link
                    key={n.id}
                    to={n.to}
                    className="top-notif-item"
                    onClick={() => setOpenMenu(null)}
                  >
                    <div className="top-notif-title">{n.title}</div>
                    <div className="top-notif-desc">{n.desc}</div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Avatar Dropdown (Theme toggle, Health Score, Profile, Settings, Sign Out) */}
          <div className="top-nav-dropdown-wrap">
            <button
              type="button"
              className="top-profile-btn"
              onClick={() => setOpenMenu((prev) => (prev === 'profile' ? null : 'profile'))}
              aria-label="Account menu"
              aria-expanded={openMenu === 'profile'}
            >
              <span className="top-profile-avatar">{initial}</span>
              <ChevronDown size={14} className="hide-sm" />
            </button>
            {openMenu === 'profile' && (
              <div className="top-popover-menu top-avatar-menu" role="menu">
                <div className="top-profile-meta">
                  <div className="top-profile-name">{user?.name || 'User'}</div>
                  <div className="top-profile-email">{user?.email || ''}</div>
                </div>

                <Link to="/ai-insights" className="top-popover-item" role="menuitem" onClick={() => setOpenMenu(null)}>
                  <span className="top-popover-row">
                    <Activity size={14} /> Health Score
                  </span>
                  <span className="badge mono" style={{ backgroundColor: health.bg, color: health.color }}>
                    {summary.financialScore}/100
                  </span>
                </Link>

                <button type="button" className="top-popover-item" role="menuitem" onClick={toggleTheme}>
                  <span className="top-popover-row">
                    {theme === 'light' ? <Moon size={14} /> : <Sun size={14} />}
                    {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
                  </span>
                </button>

                <Link to="/profile" className="top-popover-item" role="menuitem" onClick={() => setOpenMenu(null)}>
                  <span className="top-popover-row">
                    <User size={14} /> Profile
                  </span>
                </Link>

                <Link to="/profile#preferences" className="top-popover-item" role="menuitem" onClick={() => setOpenMenu(null)}>
                  <span className="top-popover-row">
                    <Settings size={14} /> Settings
                  </span>
                </Link>

                <button type="button" className="top-popover-item top-popover-danger" role="menuitem" onClick={handleLogout}>
                  <span className="top-popover-row">
                    <LogOut size={14} /> Sign Out
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileNavOpen && (
        <div className="top-mobile-drawer" role="navigation" aria-label="Mobile navigation">
          {TOP_NAV_ITEMS.map((item) =>
            item.items ? (
              <div key={item.key} className="top-mobile-group">
                <div className="top-mobile-group-label">{item.label}</div>
                {item.items.map((sub) => (
                  <Link key={sub.to} to={sub.to} className="top-mobile-link" onClick={() => setMobileNavOpen(false)}>
                    {sub.label}
                  </Link>
                ))}
              </div>
            ) : (
              <Link key={item.key} to={item.to} className="top-mobile-link" onClick={() => setMobileNavOpen(false)}>
                {item.label}
              </Link>
            )
          )}
        </div>
      )}
    </header>
  );
}

export default TopNavbar;
