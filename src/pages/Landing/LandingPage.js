import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import propertyVideo from '../../assets/property.mp4';
import './LandingPage.css';

const FEATURES = [
  {
    title: 'Unified Income & Expense Ledger',
    desc: 'Log salaries, freelance income, and categorized expenses with payment method tracking and date filters.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M7 17V7m0 0-3 3m3-3 3 3M17 7v10m0 0-3-3m3 3 3-3" />
      </svg>
    ),
  },
  {
    title: 'Physical & Financial Assets',
    desc: 'Track gold, silver, real estate, vehicles, fixed deposits, mutual funds, stocks, and bonds in INR.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M12 2 2 7l10 5 10-5-10-5Z" />
        <path d="m2 12 10 5 10-5" />
        <path d="m2 17 10 5 10-5" />
      </svg>
    ),
  },
  {
    title: 'Savings & Emergency Reserves',
    desc: 'Monitor savings account balances, monthly savings targets, and emergency fund adequacy.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M19 7H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2Z" />
        <path d="M16 13h2" />
      </svg>
    ),
  },
  {
    title: 'Insurance & Liability Control',
    desc: 'Track health & term policies, renewal dates, outstanding loan balances, EMIs, and interest rates.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M12 3 4 7v5c0 5 3.5 8.5 8 10 4.5-1.5 8-5 8-10V7l-8-4Z" />
        <path d="m9.5 12.5 1.5 1.5 3.5-3.5" />
      </svg>
    ),
  },
  {
    title: 'AI Financial Health & Forecasts',
    desc: 'Transparent 0–100 health scoring, expense trend forecasting, and 3-scenario net worth projections.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="12" cy="12" r="3.5" />
        <path d="M12 3v3m0 12v3M3 12h3m12 0h3" />
      </svg>
    ),
  },
  {
    title: 'Audit-Ready Reports & Exports',
    desc: 'Generate monthly, annual, asset, and net-worth reports with one-click CSV and PDF export.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6M8 13h8M8 17h5" />
      </svg>
    ),
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Create Your Secure Account',
    desc: 'Register in seconds. Every financial record is isolated to your authenticated user profile in MySQL.',
  },
  {
    step: '02',
    title: 'Record Cashflow & Holdings',
    desc: 'Add monthly income, categorized expenses, savings, physical & financial assets, insurance, and loans.',
  },
  {
    step: '03',
    title: 'Analyze Health & Trends',
    desc: 'Your dashboard calculates Net Worth, Savings Rate, and a transparent 5-factor Financial Health Score.',
  },
  {
    step: '04',
    title: 'Forecast & Optimize',
    desc: 'Review data-backed expense forecasts, net-worth scenarios, and educational investment guidance.',
  },
];

const DEMO_TABS = {
  overview: {
    label: 'Portfolio Overview',
    metrics: [
      { label: 'Net Worth', val: '₹24,80,000', note: 'Assets minus Liabilities' },
      { label: 'Monthly Income', val: '₹1,15,000', note: 'Salary + Freelance' },
      { label: 'Monthly Expenses', val: '₹54,200', note: '47.1% of income' },
      { label: 'Health Score', val: '82 / 100', note: 'Excellent' },
    ],
    bars: [
      { name: 'Mutual Funds & Index', pct: 42, amt: '₹12,60,000' },
      { name: 'Physical Gold & Property', pct: 34, amt: '₹10,20,000' },
      { name: 'Emergency & Bank Savings', pct: 24, amt: '₹7,20,000' },
    ],
  },
  cashflow: {
    label: 'Cashflow & Savings',
    metrics: [
      { label: 'Monthly Surplus', val: '₹60,800', note: '52.9% savings rate' },
      { label: 'Emergency Reserve', val: '₹4,50,000', note: '7.5 months covered' },
      { label: 'Active EMIs', val: '₹18,500', note: '16.1% EMI-to-income' },
      { label: 'Insurance Cover', val: '₹1.15 Cr', note: 'Health + Term active' },
    ],
    bars: [
      { name: 'Rent & Utilities', pct: 44, amt: '₹23,800' },
      { name: 'Food & Household', pct: 26, amt: '₹14,100' },
      { name: 'Transport & Healthcare', pct: 18, amt: '₹9,800' },
      { name: 'Discretionary', pct: 12, amt: '₹6,500' },
    ],
  },
  forecast: {
    label: 'AI Net Worth Projection',
    metrics: [
      { label: 'Current Net Worth', val: '₹24,80,000', note: 'Baseline' },
      { label: '12-Mo Conservative (5%)', val: '₹31,94,000', note: '80% savings retained' },
      { label: '12-Mo Moderate (9%)', val: '₹34,47,000', note: '100% savings retained' },
      { label: '12-Mo Optimistic (13%)', val: '₹36,75,000', note: '115% savings retained' },
    ],
    bars: [
      { name: 'Savings Rate Factor', pct: 100, amt: '25 / 25 pts' },
      { name: 'Emergency Fund Factor', pct: 90, amt: '18 / 20 pts' },
      { name: 'Debt Management Factor', pct: 90, amt: '18 / 20 pts' },
    ],
  },
};

const ASSET_CLASSES = [
  { group: 'Physical Assets', items: ['Gold & Jewellery', 'Silver Holdings', 'Land & Plots', 'Residential Property', 'Vehicles'] },
  { group: 'Financial Assets', items: ['Fixed & Recurring Deposits', 'Mutual Funds & SIPs', 'Direct Equity & Stocks', 'Government & Corporate Bonds', 'Emergency Reserves'] },
];

const BENEFITS = [
  { title: 'Zero Fabricated Numbers', desc: 'Your dashboard and reports are computed strictly from your persisted MySQL records.' },
  { title: 'Explainable AI Intelligence', desc: 'Every score factor, forecast method, and projection assumption is transparently documented.' },
  { title: 'Built for Indian Finances', desc: 'Native INR (₹) formatting, Indian asset classes, health/term insurance, and EMI tracking.' },
  { title: 'Strict User Data Isolation', desc: 'Server-side JWT authentication and user-scoped queries ensure your records stay private.' },
];

const FAQS = [
  {
    q: 'How is the Financial Health Score calculated?',
    a: 'Your score (0–100) is transparently computed across five weighted factors: Savings Rate (25 pts), Emergency Fund Adequacy (20 pts), Debt & EMI Burden (20 pts), Insurance Protection (15 pts), and Asset Diversification (20 pts).',
  },
  {
    q: 'Are the AI forecasts guaranteed or fabricated?',
    a: 'Neither. Expense forecasts use linear trend regression over your actual monthly history and require at least 2 months of data. Net-worth projections explicitly list their annual growth and savings assumptions and are educational estimates, not guarantees.',
  },
  {
    q: 'Can I export my financial data?',
    a: 'Yes. The Reports section supports Monthly, Annual, Income, Expense, Asset, Liability, Savings, and Net Worth reports with date filters and one-click CSV or printable PDF export.',
  },
  {
    q: 'Is my financial information secure?',
    a: 'Passwords are hashed with bcrypt, API routes require valid JWT tokens, and every database query is strictly filtered by your authenticated user ID.',
  },
];

function FAQItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`lp-faq-item ${open ? 'is-open' : ''}`}>
      <button type="button" className="lp-faq-q" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        <span>{q}</span>
        <span className="lp-faq-toggle">{open ? '−' : '+'}</span>
      </button>
      {open && <div className="lp-faq-a">{a}</div>}
    </div>
  );
}

function LandingPage({ isOverviewMode = false }) {
  const [demoTab, setDemoTab] = useState('overview');
  const [videoFailed, setVideoFailed] = useState(false);
  const videoRef = useRef(null);
  const activeDemo = DEMO_TABS[demoTab];

  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mobileQuery = window.matchMedia('(max-width: 768px)');

    const syncPlayback = () => {
      if (motionQuery.matches || mobileQuery.matches) {
        videoEl.pause();
      } else {
        videoEl.play().catch(() => {
          // Ignore autoplay restriction errors gracefully
        });
      }
    };

    syncPlayback();
    motionQuery.addEventListener('change', syncPlayback);
    mobileQuery.addEventListener('change', syncPlayback);

    return () => {
      motionQuery.removeEventListener('change', syncPlayback);
      mobileQuery.removeEventListener('change', syncPlayback);
    };
  }, []);

  return (
    <div className="lp">
      {/* 1. Hero Section */}
      <section className="lp-hero">
        {!videoFailed && (
          <video
            ref={videoRef}
            className="lp-hero-video"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-hidden="true"
            onError={() => setVideoFailed(true)}
          >
            <source src={propertyVideo} type="video/mp4" />
          </video>
        )}
        <div className="lp-hero-overlay" aria-hidden="true" />
        <div className="container lp-hero-grid">
          <div className="lp-hero-copy">
            <span className="lp-eyebrow">Personal Wealth &amp; AI Platform</span>
            <h1 className="lp-hero-title">
              Take Control of Your Wealth. Build Your Financial Future.
            </h1>
            <p className="lp-hero-subtitle">
              Track your income, expenses, assets and investments in one intelligent platform.
              Understand your financial health and make smarter financial decisions.
            </p>
            <div className="lp-hero-actions">
              <Link
                to={isOverviewMode ? '/dashboard' : '/login?mode=register'}
                className="btn btn-accent btn-lg"
              >
                {isOverviewMode ? 'Open My Dashboard' : 'Get Started'}
              </Link>
              <a href="#features" className="btn btn-lg lp-btn-outline-light">
                Explore Features
              </a>
            </div>
            <div className="lp-hero-meta">
              <span>INR-native reporting</span>
              <span>•</span>
              <span>Explainable AI forecasts</span>
              <span>•</span>
              <span>MySQL-backed persistence</span>
            </div>
          </div>

          <div className="lp-hero-card">
            <div className="lp-demo-pill">DEMO DATA · SAMPLE PREVIEW</div>
            <div className="lp-hero-card-head">
              <div>
                <div className="lp-hero-card-label">Illustrative Net Worth</div>
                <div className="lp-hero-card-val">₹24,80,000</div>
              </div>
              <span className="lp-score-chip">Score 82/100</span>
            </div>
            <div className="lp-hero-mini-grid">
              <div>
                <span>Monthly Income</span>
                <strong>₹1,15,000</strong>
              </div>
              <div>
                <span>Monthly Expenses</span>
                <strong>₹54,200</strong>
              </div>
              <div>
                <span>Savings Rate</span>
                <strong>52.9%</strong>
              </div>
            </div>
            <div className="lp-hero-bars">
              <div className="lp-bar-row">
                <div className="lp-bar-top"><span>Financial Assets</span><span>₹19.8L</span></div>
                <div className="lp-bar-track"><div className="lp-bar-fill" style={{ width: '68%' }} /></div>
              </div>
              <div className="lp-bar-row">
                <div className="lp-bar-top"><span>Physical Assets</span><span>₹10.2L</span></div>
                <div className="lp-bar-track"><div className="lp-bar-fill lp-bar-teal" style={{ width: '42%' }} /></div>
              </div>
              <div className="lp-bar-row">
                <div className="lp-bar-top"><span>Liabilities</span><span>₹5.2L</span></div>
                <div className="lp-bar-track"><div className="lp-bar-fill lp-bar-amber" style={{ width: '22%' }} /></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Platform Introduction */}
      <section className="lp-section lp-intro">
        <div className="container lp-intro-box">
          <div>
            <span className="eyebrow">Built for Clarity</span>
            <h2 className="section-title">One cohesive workspace for your entire financial life</h2>
          </div>
          <p className="section-desc">
            Spreadsheets break down as soon as you juggle monthly cashflow, physical gold or property,
            mutual funds, insurance renewals, and loan EMIs. Digital Asset Tracker unifies every
            account, asset, and liability into a single analytical system so you always know where you stand.
          </p>
        </div>
      </section>

      {/* 3. Key Platform Features */}
      <section id="features" className="lp-section">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Platform Capabilities</span>
            <h2 className="section-title">Everything you need to manage personal wealth</h2>
            <p className="section-desc">
              Designed around disciplined tracking, transparent math, and clean visual reporting.
            </p>
          </div>
          <div className="lp-features-grid">
            {FEATURES.map((f) => (
              <div key={f.title} className="card lp-feature-card">
                <div className="lp-feature-icon">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Interactive Dashboard Preview (Clearly Labelled Demo Data) */}
      <section className="lp-section lp-demo-section">
        <div className="container">
          <div className="lp-demo-header">
            <div>
              <span className="eyebrow">Interactive Preview</span>
              <h2 className="section-title">See how your financial command center works</h2>
              <p className="section-desc">
                Switch tabs below to preview portfolio analytics, cashflow breakdown, and AI projections.
                All figures shown here are labelled demonstration data.
              </p>
            </div>
            <span className="lp-demo-badge">Demonstration Data Only</span>
          </div>

          <div className="card lp-demo-shell">
            <div className="lp-demo-tabs">
              {Object.entries(DEMO_TABS).map(([key, tab]) => (
                <button
                  key={key}
                  type="button"
                  className={`lp-demo-tab ${demoTab === key ? 'is-active' : ''}`}
                  onClick={() => setDemoTab(key)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="lp-demo-metrics">
              {activeDemo.metrics.map((m) => (
                <div key={m.label} className="lp-demo-metric">
                  <span className="lp-demo-metric-lbl">{m.label}</span>
                  <strong className="lp-demo-metric-val">{m.val}</strong>
                  <span className="lp-demo-metric-note">{m.note}</span>
                </div>
              ))}
            </div>

            <div className="lp-demo-bars">
              {activeDemo.bars.map((b) => (
                <div key={b.name} className="lp-demo-bar-row">
                  <div className="lp-demo-bar-meta">
                    <span>{b.name}</span>
                    <strong>{b.amt}</strong>
                  </div>
                  <div className="lp-demo-track">
                    <div className="lp-demo-fill" style={{ width: `${b.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. How the Platform Works */}
      <section id="how-it-works" className="lp-section">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">How It Works</span>
            <h2 className="section-title">From raw transactions to actionable wealth intelligence</h2>
          </div>
          <div className="lp-steps-grid">
            {HOW_IT_WORKS.map((s) => (
              <div key={s.step} className="card lp-step-card">
                <span className="lp-step-num">{s.step}</span>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Financial Insights & Predictions + 7. Asset Tracking */}
      <section className="lp-section lp-split-section">
        <div className="container lp-split-grid">
          <div className="card card-pad lp-info-panel">
            <span className="eyebrow">AI &amp; Forecasting</span>
            <h2 className="section-title">Transparent predictions grounded in your history</h2>
            <p className="section-desc" style={{ marginBottom: '1.25rem' }}>
              Instead of opaque scores or fabricated numbers, our analytics engine inspects your actual
              monthly income, expenses, emergency reserves, EMIs, and insurance coverage.
            </p>
            <ul className="lp-check-list">
              <li>5-factor Financial Health Score with clear positive &amp; negative drivers</li>
              <li>Linear-trend expense forecasting &amp; unusual category spike alerts</li>
              <li>3-, 6-, and 12-month savings &amp; 3-scenario net worth projections</li>
              <li>Context-aware AI Financial Assistant backed by your real records</li>
            </ul>
          </div>

          <div className="card card-pad lp-info-panel">
            <span className="eyebrow">Asset Tracking</span>
            <h2 className="section-title">Track physical &amp; financial wealth together</h2>
            <div className="lp-asset-groups">
              {ASSET_CLASSES.map((grp) => (
                <div key={grp.group} className="lp-asset-group">
                  <h4>{grp.group}</h4>
                  <ul>
                    {grp.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 8. Benefits */}
      <section className="lp-section">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Why Digital Asset Tracker</span>
            <h2 className="section-title">Engineered for accuracy, privacy, and clarity</h2>
          </div>
          <div className="lp-benefits-grid">
            {BENEFITS.map((b) => (
              <div key={b.title} className="card lp-benefit-card">
                <h3>{b.title}</h3>
                <p>{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. FAQ */}
      <section className="lp-section lp-faq-section">
        <div className="container lp-faq-wrap">
          <div className="section-head">
            <span className="eyebrow">FAQ</span>
            <h2 className="section-title">Frequently asked questions</h2>
          </div>
          <div className="lp-faq-list">
            {FAQS.map((f) => (
              <FAQItem key={f.q} q={f.q} a={f.a} />
            ))}
          </div>
        </div>
      </section>

      {/* 10. Final Registration CTA */}
      <section className="lp-cta-section">
        <div className="container lp-cta-box">
          <div>
            <h2>Ready to build a clearer financial future?</h2>
            <p>
              Create your free account and start tracking your income, expenses, assets, and net worth today.
            </p>
          </div>
          <div className="lp-cta-actions">
            <Link
              to={isOverviewMode ? '/dashboard' : '/login?mode=register'}
              className="btn btn-accent btn-lg"
            >
              {isOverviewMode ? 'Go to Dashboard' : 'Get Started Free'}
            </Link>
            {!isOverviewMode && (
              <Link to="/login" className="btn btn-lg lp-btn-outline-light">
                Sign In
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

export default LandingPage;
