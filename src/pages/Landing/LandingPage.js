import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import propertyVideo from '../../assets/property.mp4';
import savingImg from '../../assets/saving.jpg';
import goldImg from '../../assets/gold.jpg';
import stockImg from '../../assets/stock.webp';
import mutualFundsImg from '../../assets/Mutual-Funds.webp';
import realEstateImg from '../../assets/real-estate.jpg';
import vehicleImg from '../../assets/vehicle.jpg';
import investmentImg from '../../assets/inversment image.jpg';
import cryptoImg from '../../assets/crypto.jpg';
import './LandingPage.css';

const capabilities = [
  {
    title: 'Asset Tracking',
    desc: 'Record the value of gold, silver, land, house, vehicles and bank savings in one place.',
  },
  {
    title: 'Financial Health Score',
    desc: 'Get a score out of 100 based on your savings rate, asset diversity and investment habits.',
  },
  {
    title: 'Savings Analysis',
    desc: 'Monitor monthly income, expenses and savings with live, real-time calculations.',
  },
  {
    title: 'Investment Guidance',
    desc: 'Receive personalised recommendations matched to your score and risk profile.',
  },
];

const howItWorks = [
  {
    title: 'Track',
    desc: 'Add your salary, monthly expenses, physical assets and current investments.',
  },
  {
    title: 'Analyze',
    desc: 'The platform computes total assets, monthly balance and net worth instantly.',
  },
  {
    title: 'Score',
    desc: 'A 0-100 Financial Health Score rates your current financial position.',
  },
  {
    title: 'Improve',
    desc: 'Get tailored investment suggestions to grow your score and wealth.',
  },
];

const healthLevels = [
  { label: 'Poor', range: '0-39', color: 'danger', desc: 'Start with Fixed Deposits and Digital Gold to build a safe foundation.' },
  { label: 'Average', range: '40-59', color: 'warning', desc: 'Consider SIP in Mutual Funds and Nifty 50 Index Funds.' },
  { label: 'Good', range: '60-79', color: 'accent', desc: 'Explore Stocks, Real Estate and diversified portfolios.' },
  { label: 'Excellent', range: '80-100', color: 'success', desc: 'Advanced options like direct equity, REITs and international funds.' },
];

const assetCards = [
  { img: goldImg, label: 'Gold & Silver' },
  { img: realEstateImg, label: 'Land & House' },
  { img: vehicleImg, label: 'Vehicles' },
  { img: savingImg, label: 'Savings' },
];

const investmentHighlights = [
  { img: stockImg, title: 'Stocks & Equity', desc: 'Direct equity investments in top Indian companies.' },
  { img: mutualFundsImg, title: 'Mutual Funds & SIP', desc: 'Professionally managed portfolios with systematic plans.' },
  { img: cryptoImg, title: 'Cryptocurrency', desc: 'High-risk, high-reward digital assets for aggressive investors.' },
];

const benefits = [
  {
    title: 'Real-Time Calculations',
    desc: 'Every value updates instantly as you type. No page refresh, no waiting.',
  },
  {
    title: 'Secure & Private',
    desc: 'Your financial data is encrypted and stored securely. Only you can access it.',
  },
  {
    title: 'India-Specific',
    desc: 'Built for Indian salaried professionals with INR-based calculations throughout.',
  },
  {
    title: 'Educational',
    desc: 'Learn about investing through links to trusted sources like NSE, BSE and Groww.',
  },
];

const faqs = [
  { q: 'What is the Financial Score?', a: 'Your score (0-100) is calculated from your savings rate, asset diversity, investment habits and expense ratio. A higher score means stronger financial health.' },
  { q: 'How are assets tracked?', a: 'Enter the estimated value of gold, silver, land, house and vehicles. The app automatically adds them into Total Assets and Net Worth.' },
  { q: 'Is my data safe?', a: 'Yes. All data is stored securely and encrypted. You can save records to the database when logged in and delete them any time.' },
  { q: 'Are investment suggestions personalised?', a: 'Yes. Suggestions adapt to your Financial Score - conservative options for lower scores, aggressive options for higher scores.' },
];

function FAQItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`faq-item ${open ? 'is-open' : ''}`} onClick={() => setOpen(!open)}>
      <div className="faq-question">
        <span>{q}</span>
        <span className="faq-toggle">{open ? '\u2212' : '+'}</span>
      </div>
      {open && <div className="faq-answer">{a}</div>}
    </div>
  );
}

function LandingPage() {
  return (
    <div className="landing">
      {/* ── Hero ── */}
      <section className="hero">
        <video className="hero-video" autoPlay muted loop playsInline>
          <source src={propertyVideo} type="video/mp4" />
        </video>
        <div className="hero-overlay"></div>
        <div className="container hero-content">
          <span className="hero-eyebrow">Personal Finance Platform for India</span>
          <h1 className="hero-title">
            Track. Analyze. <span className="hero-highlight">Grow.</span>
          </h1>
          <p className="hero-desc">
            Digital Asset Tracker helps salaried professionals monitor income, expenses,
            physical assets and investments, and turns them into a clear Financial Score,
            Net Worth and personalised investment guidance.
          </p>
          <div className="hero-actions">
            <Link to="/dashboard" className="btn btn-accent btn-lg">
              Start Tracking
            </Link>
            <Link to="/investments" className="btn btn-lg btn-hero-secondary">
              Explore Investments
            </Link>
            <Link to="/about" className="btn btn-lg btn-hero-ghost">
              Learn More
            </Link>
          </div>
          <div className="hero-trust">
            <span>Free to use</span>
            <span className="hero-trust-sep">•</span>
            <span>Real-time calculations</span>
            <span className="hero-trust-sep">•</span>
            <span>No credit card required</span>
          </div>
        </div>
      </section>

      {/* ── Capabilities ── */}
      <section className="landing-section landing-section-bg">
        <div className="container">
          <div className="landing-section-head">
            <span className="eyebrow">Capabilities</span>
            <h2 className="landing-section-title">Everything you need to build wealth</h2>
            <p className="landing-section-desc">
              Four core capabilities that turn daily financial inputs into lasting clarity.
            </p>
          </div>
          <div className="capability-grid">
            {capabilities.map((c, i) => (
              <div key={c.title} className="capability-card card card-pad">
                <span className="capability-num">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="capability-title">{c.title}</h3>
                <p className="capability-desc">{c.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section className="landing-section">
        <div className="container">
          <div className="landing-section-head">
            <span className="eyebrow">How it works</span>
            <h2 className="landing-section-title">From inputs to insight in four steps</h2>
          </div>
          <div className="how-grid">
            {howItWorks.map((step, i) => (
              <div className="how-step" key={step.title}>
                <div className="how-node">
                  <span className="how-num">{i + 1}</span>
                </div>
                <h3 className="how-title">{step.title}</h3>
                <p className="how-desc">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Financial health ── */}
      <section className="landing-section landing-section-navy">
        <div className="container">
          <div className="landing-section-head light">
            <span className="eyebrow eyebrow-light">Financial Health</span>
            <h2 className="landing-section-title light">Understand your score</h2>
            <p className="landing-section-desc light">
              Your score determines your health status and the investments recommended to you.
            </p>
          </div>
          <div className="health-grid">
            {healthLevels.map((h) => (
              <div key={h.label} className={`health-card health-${h.color}`}>
                <div className="health-top">
                  <span className="health-label">{h.label}</span>
                  <span className="health-range">{h.range} / 100</span>
                </div>
                <p className="health-desc">{h.desc}</p>
              </div>
            ))}
          </div>
          <div className="landing-cta-center">
            <Link to="/dashboard" className="btn btn-accent btn-lg">
              Calculate My Score
            </Link>
          </div>
        </div>
      </section>

      {/* ── Assets showcase ── */}
      <section className="landing-section">
        <div className="container">
          <div className="landing-section-head">
            <span className="eyebrow">Asset Tracking</span>
            <h2 className="landing-section-title">Track all your assets in one place</h2>
            <p className="landing-section-desc">
              From physical gold to vehicles to bank savings - centralise everything that
              contributes to your net worth.
            </p>
          </div>
          <div className="asset-showcase-grid">
            {assetCards.map((a) => (
              <Link to="/assets" key={a.label} className="asset-showcase-card">
                <img src={a.img} alt={a.label} className="asset-showcase-img" />
                <div className="asset-showcase-overlay">
                  <span className="asset-showcase-label">{a.label}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Investments ── */}
      <section className="landing-section landing-section-bg">
        <div className="container">
          <div className="landing-section-head">
            <span className="eyebrow">Investments</span>
            <h2 className="landing-section-title">Smart investment options</h2>
            <p className="landing-section-desc">
              Explore every major Indian asset class with guidance matched to your score.
            </p>
          </div>
          <div className="invest-grid">
            {investmentHighlights.map((inv) => (
              <Link to="/investments" key={inv.title} className="invest-card card">
                <div className="invest-img-wrap">
                  <img src={inv.img} alt={inv.title} className="invest-img" />
                </div>
                <div className="invest-body">
                  <h3 className="invest-title">{inv.title}</h3>
                  <p className="invest-desc">{inv.desc}</p>
                </div>
              </Link>
            ))}
            <Link to="/investments" className="invest-card invest-explore card">
              <div className="invest-explore-body">
                <span className="eyebrow">Investment Explorer</span>
                <h3 className="invest-title">Explore all 10 categories</h3>
                <p className="invest-desc">
                  Compare risk, returns, purpose and key characteristics across stocks,
                  funds, gold, deposits, crypto and real estate.
                </p>
                <span className="invest-cta-link">Open Explorer</span>
              </div>
            </Link>
          </div>
          <div className="invest-overview">
            <img src={investmentImg} alt="Investment portfolio overview" className="invest-overview-img" />
            <div className="invest-overview-body">
              <h3 className="invest-overview-title">One dashboard for your whole portfolio</h3>
              <p className="invest-overview-desc">
                See how your existing investments shape your score, and get tailored
                suggestions to fill gaps in your portfolio - from safe fixed deposits to
                growth-focused equity.
              </p>
              <ul className="invest-overview-list">
                <li>Investment overview on your dashboard</li>
                <li>Risk-matched recommendations</li>
                <li>10-year and 20-year wealth projections</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ── Benefits ── */}
      <section className="landing-section">
        <div className="container">
          <div className="landing-section-head">
            <span className="eyebrow">Benefits</span>
            <h2 className="landing-section-title">Why Digital Asset Tracker</h2>
          </div>
          <div className="benefit-grid">
            {benefits.map((b) => (
              <div key={b.title} className="benefit-item">
                <h3 className="benefit-title">{b.title}</h3>
                <p className="benefit-desc">{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="landing-section landing-section-bg">
        <div className="container faq-layout">
          <div className="faq-intro">
            <span className="eyebrow">FAQ</span>
            <h2 className="landing-section-title">Frequently asked questions</h2>
            <p className="landing-section-desc">
              Everything you need to know before getting started.
            </p>
          </div>
          <div className="faq-list">
            {faqs.map((f) => (
              <FAQItem key={f.q} q={f.q} a={f.a} />
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="landing-cta">
        <div className="container landing-cta-inner">
          <h2 className="landing-cta-title">Ready to take control of your finances?</h2>
          <p className="landing-cta-desc">
            Start tracking your assets, calculate your net worth and get personalised
            investment recommendations - completely free.
          </p>
          <div className="landing-cta-actions">
            <Link to="/dashboard" className="btn btn-accent btn-lg">
              Get Started Free
            </Link>
            <Link to="/login" className="btn btn-lg btn-cta-outline">
              Create Account
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default LandingPage;