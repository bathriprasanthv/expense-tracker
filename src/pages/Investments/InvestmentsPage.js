import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import './InvestmentsPage.css';

const INVESTMENTS = [
  {
    key: 'stocks',
    title: 'Stocks',
    desc: 'Direct equity investments in top Indian companies listed on NSE and BSE.',
    benefits: ['High long-term returns', 'Ownership in companies', 'Dividend income'],
    risk: 'High',
    returns: '12–18% p.a.',
    learnUrl: 'https://en.wikipedia.org/wiki/Stock',
    marketUrl: 'https://www.nseindia.com',
  },
  {
    key: 'mutual-funds',
    title: 'Mutual Funds',
    desc: 'Professionally managed diversified portfolios pooling money from multiple investors.',
    benefits: ['Professional management', 'Diversification', 'Flexible investment amounts'],
    risk: 'Medium',
    returns: '10–15% p.a.',
    learnUrl: 'https://en.wikipedia.org/wiki/Mutual_fund',
    marketUrl: 'https://www.moneycontrol.com/mutual-funds/',
  },
  {
    key: null,
    title: 'SIP',
    desc: 'Systematic Investment Plan — invest small fixed amounts regularly in mutual funds.',
    benefits: ['Rupee cost averaging', 'Disciplined investing', 'Start with ₹500/month'],
    risk: 'Medium',
    returns: '10–14% p.a.',
    learnUrl: 'https://en.wikipedia.org/wiki/Systematic_investment_plan',
    marketUrl: 'https://groww.in',
  },
  {
    key: 'nifty',
    title: 'Nifty 50',
    desc: "Track India's top 50 companies with low-cost Nifty 50 index funds.",
    benefits: ['Low expense ratio', 'Market-linked returns', 'Broad diversification'],
    risk: 'Medium',
    returns: '11–14% p.a.',
    learnUrl: 'https://en.wikipedia.org/wiki/NIFTY_50',
    marketUrl: 'https://www.nseindia.com',
  },
  {
    key: null,
    title: 'Sensex',
    desc: "BSE Sensex index funds tracking India's top 30 blue-chip companies.",
    benefits: ['Blue-chip exposure', 'Passive investing', 'Long-term wealth creation'],
    risk: 'Medium',
    returns: '11–13% p.a.',
    learnUrl: 'https://en.wikipedia.org/wiki/BSE_SENSEX',
    marketUrl: 'https://www.bseindia.com',
  },
  {
    key: 'digital-gold',
    title: 'Digital Gold',
    desc: 'Buy 24K pure gold online without physical storage. Hedge against inflation.',
    benefits: ['No storage hassle', 'Start from ₹1', 'Inflation hedge'],
    risk: 'Low',
    returns: '8–12% p.a.',
    learnUrl: 'https://en.wikipedia.org/wiki/Gold_as_an_investment',
    marketUrl: 'https://groww.in',
  },
  {
    key: null,
    title: 'Gold ETF',
    desc: 'Exchange-traded gold funds — liquid, cost-effective gold investment on stock exchanges.',
    benefits: ['High liquidity', 'No making charges', 'Transparent pricing'],
    risk: 'Low',
    returns: '8–11% p.a.',
    learnUrl: 'https://en.wikipedia.org/wiki/Gold_exchange-traded_product',
    marketUrl: 'https://www.nseindia.com',
  },
  {
    key: 'crypto',
    title: 'Cryptocurrency',
    desc: 'High-risk, high-reward digital assets. Bitcoin, Ethereum and altcoins.',
    benefits: ['High growth potential', 'Decentralised', '24/7 market'],
    risk: 'High',
    returns: 'Variable',
    learnUrl: 'https://en.wikipedia.org/wiki/Cryptocurrency',
    marketUrl: 'https://www.moneycontrol.com',
  },
  {
    key: 'real-estate',
    title: 'Real Estate',
    desc: 'Property investments for rental income and long-term capital appreciation.',
    benefits: ['Rental income', 'Capital appreciation', 'Tangible asset'],
    risk: 'Medium',
    returns: '8–12% p.a.',
    learnUrl: 'https://en.wikipedia.org/wiki/Real_estate',
    marketUrl: 'https://www.screener.in',
  },
  {
    key: null,
    title: 'Fixed Deposit',
    desc: 'Safe, guaranteed returns with capital protection. Ideal for conservative investors.',
    benefits: ['Capital protection', 'Guaranteed returns', 'DICGC insured up to ₹5L'],
    risk: 'Low',
    returns: '6–8% p.a.',
    learnUrl: 'https://en.wikipedia.org/wiki/Fixed_deposit',
    marketUrl: 'https://www.moneycontrol.com',
  },
];

const RISK_CLASS = {
  Low: 'risk-low',
  Medium: 'risk-medium',
  High: 'risk-high',
};

const MARKET_LINKS = [
  { name: 'NSE India', url: 'https://www.nseindia.com', desc: 'National Stock Exchange' },
  { name: 'BSE India', url: 'https://www.bseindia.com', desc: 'Bombay Stock Exchange' },
  { name: 'MoneyControl', url: 'https://www.moneycontrol.com', desc: 'Market news & data' },
  { name: 'Screener.in', url: 'https://www.screener.in', desc: 'Stock analysis tool' },
  { name: 'Tickertape', url: 'https://www.tickertape.in', desc: 'Portfolio analytics' },
  { name: 'Groww', url: 'https://groww.in', desc: 'Invest in MF & stocks' },
  { name: 'Zerodha Varsity', url: 'https://zerodha.com/varsity', desc: 'Free financial education' },
  { name: 'MSN Money', url: 'https://www.msn.com/en-in/money', desc: 'Global market data' },
];

function InvestmentsPage() {
  const { financialScore, scoreGenerated, getSuggestion, getInvestmentSuggestions } = useApp();
  const suggestedNames = getInvestmentSuggestions().map((s) => s.name);

  const health = financialScore >= 80
    ? { label: 'Excellent', color: 'var(--success)' }
    : financialScore >= 60
      ? { label: 'Good', color: 'var(--accent-600)' }
      : financialScore >= 40
        ? { label: 'Average', color: 'var(--warning)' }
        : { label: 'Poor', color: 'var(--danger)' };

  return (
    <div className="inv-page page">
      <div className="container inv-stack">

        <div className="page-header">
          <div>
            <h1 className="page-title">Investment Explorer</h1>
            <p className="page-subtitle">
              Ten ways to grow your wealth. Explore each option, its risk profile and expected returns.
            </p>
          </div>
          {scoreGenerated && (
            <div className="page-score-chip">
              <span className="badge" style={{ backgroundColor: 'var(--bg)', color: health.color }}>
                {health.label}
              </span>
              <span className="page-score-value">{financialScore}/100</span>
            </div>
          )}
        </div>

        {scoreGenerated && (
          <div className="inv-banner">
            <span className="eyebrow">Personalised Recommendation</span>
            <p className="inv-banner-text">{getSuggestion()}</p>
          </div>
        )}

        <div className="inv-grid">
          {INVESTMENTS.map((inv) => {
            const isRecommended = scoreGenerated && suggestedNames.includes(inv.title);
            const initials = inv.title.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
            return (
              <article
                key={inv.title}
                className={`inv-card card ${isRecommended ? 'is-recommended' : ''}`}
              >
                {isRecommended && (
                  <span className="inv-rec-flag">Recommended for You</span>
                )}
                <div className={`inv-card-head risk-${inv.risk.toLowerCase()}`}>
                  <span className="inv-card-mark">{initials}</span>
                  <span className={`risk-badge ${RISK_CLASS[inv.risk]}`}>{inv.risk} Risk</span>
                </div>
                <div className="inv-card-body">
                  <h2 className="inv-card-title">{inv.title}</h2>
                  <div className="inv-returns">
                    <span className="inv-returns-label">Expected Returns</span>
                    <span className="inv-returns-value">{inv.returns}</span>
                  </div>
                  <p className="inv-card-desc">{inv.desc}</p>
                  <div className="inv-benefits">
                    {inv.benefits.map((b) => (
                      <span className="inv-benefit" key={b}>{b}</span>
                    ))}
                  </div>
                  <div className="inv-card-actions">
                    {inv.key ? (
                      <Link to={`/investment/${inv.key}`} className="btn btn-primary btn-sm">Read Guide</Link>
                    ) : (
                      <a href={inv.learnUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
                        Learn More
                      </a>
                    )}
                    <a href={inv.marketUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
                      View Market
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <section className="inv-resources">
          <div className="section-head">
            <span className="eyebrow">Market Resources</span>
            <h2 className="section-title">Trusted Market Platforms</h2>
            <p className="section-desc">Links open in a new tab. Verify current prices before investing.</p>
          </div>
          <div className="inv-market-grid">
            {MARKET_LINKS.map((link) => (
              <a
                key={link.name}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inv-market-card card"
              >
                <div className="inv-market-name">{link.name}</div>
                <div className="inv-market-desc">{link.desc}</div>
                <span className="inv-market-arrow">→</span>
              </a>
            ))}
          </div>
        </section>

        <div className="alert alert-info inv-disclaimer">
          <p>
            <strong>Disclaimer:</strong> All investment information is for educational purposes only.
            Consult a SEBI-registered financial advisor before making investment decisions.
            Past performance does not guarantee future results.
          </p>
        </div>

      </div>
    </div>
  );
}

export default InvestmentsPage;