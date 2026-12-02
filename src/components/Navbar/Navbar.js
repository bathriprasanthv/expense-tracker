import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import logoImg from '../../assets/brand-mark.svg';
import './Navbar.css';

function Navbar() {
  const { user, isAuthenticated, logout } = useApp();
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
          <li>
            <NavLink to="/" end className={({ isActive }) => `navbar-link ${isActive ? 'is-active' : ''}`} onClick={closeMenu}>
              Home
            </NavLink>
          </li>
          <li>
            <a href="/#features" className="navbar-link" onClick={closeMenu}>
              Features
            </a>
          </li>
          <li>
            <a href="/#how-it-works" className="navbar-link" onClick={closeMenu}>
              How It Works
            </a>
          </li>
          <li>
            <NavLink to="/about" className={({ isActive }) => `navbar-link ${isActive ? 'is-active' : ''}`} onClick={closeMenu}>
              About
            </NavLink>
          </li>

          <li className="navbar-user">
            {isAuthenticated ? (
              <div className="navbar-user-box">
                <span className="navbar-avatar">{initial}</span>
                <Link to="/dashboard" className="navbar-user-name" onClick={closeMenu} style={{ color: '#fff' }}>
                  Dashboard
                </Link>
                <button className="navbar-signout" onClick={handleSignOut}>
                  Sign out
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Link to="/login" className="navbar-link" onClick={closeMenu}>
                  Sign In
                </Link>
                <Link to="/login?mode=register" className="btn btn-accent btn-sm navbar-signin" onClick={closeMenu}>
                  Get Started
                </Link>
              </div>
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
