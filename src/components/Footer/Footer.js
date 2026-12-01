import React from 'react';
import { Link } from 'react-router-dom';
import logoImg from '../../assets/asset-tracker logo.png';
import './Footer.css';

const PLATFORM_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/assets', label: 'Assets' },
  { to: '/investments', label: 'Investments' },
  { to: '/about', label: 'About' },
];

const RESOURCE_LINKS = [
  { href: 'https://www.nseindia.com', label: 'NSE India' },
  { href: 'https://www.bseindia.com', label: 'BSE India' },
  { href: 'https://www.moneycontrol.com', label: 'MoneyControl' },
  { href: 'https://groww.in', label: 'Groww' },
];

function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link to="/" className="footer-brand-row" aria-label="Digital Asset Tracker, go to home">
              <img src={logoImg} alt="Digital Asset Tracker" className="footer-logo" />
            </Link>
            <p className="footer-tagline">
              A personal finance platform for Indian salaried professionals - track
              income, expenses, assets and investments, and understand your financial
              health.
            </p>
          </div>

          <div className="footer-col">
            <div className="footer-col-title">Platform</div>
            {PLATFORM_LINKS.map((l) => (
              <Link key={l.to} to={l.to} className="footer-link">
                {l.label}
              </Link>
            ))}
          </div>

          <div className="footer-col">
            <div className="footer-col-title">Market Resources</div>
            {RESOURCE_LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-link"
              >
                {l.label}
              </a>
            ))}
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Digital Asset Tracker. For educational purposes only. Not financial advice.</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;