import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import logoImg from '../../assets/asset-tracker logo.png';
import './Navbar.css';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/assets', label: 'Assets' },
  { to: '/investments', label: 'Investments' },
  { to: '/about', label: 'About' },
];

function Navbar() {
  const { user, logout } = useApp();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const closeMenu = () => setMenuOpen(false);

  const handleSignOut = () => {
    logout();
    closeMenu();
    navigate('/');
  };

  const initial = user?.name ? user.name.charAt(0).toUpperCase() : '?';

  return (
    <header className={`navbar ${scrolled ? 'navbar-scrolled' : ''}`}>
      <nav className="navbar-container">
        <Link to="/" className="navbar-brand" onClick={closeMenu} aria-label="Digital Asset Tracker, go to home">
          <img src={logoImg} alt="Digital Asset Tracker" className="navbar-logo" />
        </Link>

        <ul className={`navbar-menu ${menuOpen ? 'is-open' : ''}`}>
          {NAV_LINKS.map(({ to, label }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={to === '/'}
                className={({ isActive }) => `navbar-link ${isActive ? 'is-active' : ''}`}
                onClick={closeMenu}
              >
                {label}
              </NavLink>
            </li>
          ))}
          <li className="navbar-user">
            {user ? (
              <div className="navbar-user-box">
                <span className="navbar-avatar">{initial}</span>
                <span className="navbar-user-name">{user.name}</span>
                <button className="navbar-signout" onClick={handleSignOut}>
                  Sign out
                </button>
              </div>
            ) : (
              <Link to="/login" className="btn btn-primary btn-sm navbar-signin" onClick={closeMenu}>
                Sign In
              </Link>
            )}
          </li>
        </ul>

        <button
          className={`hamburger ${menuOpen ? 'is-open' : ''}`}
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          <span className="ham-line"></span>
          <span className="ham-line"></span>
          <span className="ham-line"></span>
        </button>
      </nav>
    </header>
  );
}

export default Navbar;