import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import './InvestmentDetailsPage.css';

const investmentData = {
  'mutual-funds': {
    title: 'Mutual Funds',
    whatIs: 'Mutual funds are investment vehicles that pool money from many investors to purchase a diversified portfolio of stocks, bonds, or other securities.',
    howWorks: 'Professional fund managers use the pooled money to buy various securities. Your returns depend on the performance of the underlying investments.',
    whyInvest: 'Diversification reduces risk, professional management, and accessibility for small investors.',
    riskLevel: 'Medium',
    examples: ['SBI Bluechip Fund', 'HDFC Top 100 Fund', 'ICICI Prudential Value Discovery Fund'],
    growth: 'Mutual funds can provide 10-15% annual returns over long term through compounding and professional management.',
    returns: '10–15% p.a.',
  },
  'index-funds': {
    title: 'Index Funds',
    whatIs: 'Index funds are mutual funds that track a specific market index like Nifty 50 or Sensex.',
    howWorks: 'The fund automatically buys all stocks in the index in the same proportion, providing market returns.',
    whyInvest: 'Low fees, broad diversification, and consistent market performance without active management risk.',
    riskLevel: 'Medium',
    examples: ['Nifty 50 Index Fund', 'Sensex Index Fund', 'Nifty Next 50 Fund'],
    growth: 'Index funds historically provide 12-14% annual returns matching market performance over long periods.',
    returns: '11–14% p.a.',
  },
  'stocks': {
    title: 'Stocks',
    whatIs: 'Stocks represent ownership shares in a company. When you buy stocks, you become a partial owner.',
    howWorks: 'Stock prices fluctuate based on company performance and market conditions. You earn through price appreciation and dividends.',
    whyInvest: 'Potential for high returns, ownership in growing companies, and dividend income.',
    riskLevel: 'High',
    examples: ['Tata Consultancy Services (TCS)', 'Reliance Industries', 'Infosys'],
    growth: 'Quality stocks can provide 15-20% annual returns through capital appreciation and reinvested dividends.',
    returns: '12–18% p.a.',
  },
  'nifty': {
    title: 'Nifty Index',
    whatIs: 'Nifty 50 is an index of the top 50 companies by market capitalization on the National Stock Exchange.',
    howWorks: 'Index funds track Nifty by buying all 50 stocks in the same weightage, giving you exposure to top Indian companies.',
    whyInvest: 'Represents the overall Indian market, diversified across sectors, and historically stable growth.',
    riskLevel: 'Medium',
    examples: ['Reliance Industries', 'TCS', 'HDFC Bank', 'Infosys', 'ICICI Bank'],
    growth: 'Nifty has delivered 12-15% annual returns over the past 20 years through economic growth and corporate earnings.',
    returns: '11–14% p.a.',
  },
  'crypto': {
    title: 'Cryptocurrency',
    whatIs: 'Digital currencies that use blockchain technology for secure, decentralized transactions.',
    howWorks: 'Crypto values fluctuate based on demand, adoption, and market sentiment. Highly volatile investment.',
    whyInvest: 'Potential for high returns, portfolio diversification, and exposure to digital economy.',
    riskLevel: 'High',
    examples: ['Bitcoin (BTC)', 'Ethereum (ETH)', 'Binance Coin (BNB)'],
    growth: 'Crypto can provide exceptional returns but with extreme volatility. Only invest what you can afford to lose.',
    returns: 'Variable',
  },
  'digital-gold': {
    title: 'Digital Gold',
    whatIs: 'Digital gold allows you to buy, sell, and store gold online without physical possession.',
    howWorks: 'You purchase gold units online, stored securely in vaults. Can be converted to physical gold or sold anytime.',
    whyInvest: 'Hedge against inflation, portfolio diversification, and easier storage than physical gold.',
    riskLevel: 'Low',
    examples: ['Paytm Gold', 'PhonePe Gold', 'Google Pay Gold'],
    growth: 'Gold provides 8-10% annual returns over long term, acting as a hedge against inflation and market volatility.',
    returns: '8–12% p.a.',
  },
  'real-estate': {
    title: 'Real Estate',
    whatIs: 'Investment in physical properties like residential or commercial buildings for rental income and appreciation.',
    howWorks: 'Generate income through rent and benefit from property value appreciation over time.',
    whyInvest: 'Steady rental income, inflation hedge, and tangible asset ownership.',
    riskLevel: 'Medium',
    examples: ['Residential Properties', 'Commercial Spaces', 'REITs (Real Estate Investment Trusts)'],
    growth: 'Real estate provides 8-12% annual returns through rental yield and capital appreciation over long periods.',
    returns: '8–12% p.a.',
  },
};

const RISK_CLASS = {
  Low: 'risk-low',
  Medium: 'risk-medium',
  High: 'risk-high',
};

const RISK_COLOR = {
  Low: 'var(--success)',
  Medium: 'var(--warning)',
  High: 'var(--danger)',
};

function InvestmentDetailsPage() {
  const { type } = useParams();
  const navigate = useNavigate();
  const investment = investmentData[type];

  if (!investment) {
    return (
      <div className="inv-details-page page">
        <div className="container">
          <div className="card card-pad inv-details-missing">
            <h1 className="section-title">Investment Not Found</h1>
            <p className="muted">This guide does not exist in the library.</p>
            <button className="btn btn-primary" onClick={() => navigate('/investments')}>
              Back to Investment Explorer
            </button>
          </div>
        </div>
      </div>
    );
  }

  const { title, whatIs, howWorks, whyInvest, riskLevel, examples, growth, returns } = investment;

  return (
    <div className="inv-details-page page">
      <div className="container inv-details-stack">

        <button className="btn btn-ghost btn-sm inv-details-back" onClick={() => navigate('/investments')}>
          ← Back to Investment Explorer
        </button>

        <div className="inv-details-header">
          <div>
            <span className="eyebrow">Investment Guide</span>
            <h1 className="page-title">{title}</h1>
            <p className="page-subtitle">{whatIs}</p>
          </div>
          <div className="inv-details-badges">
            <span className={`risk-badge ${RISK_CLASS[riskLevel]}`}>{riskLevel} Risk</span>
            <span className="badge badge-blue">{returns} expected</span>
          </div>
        </div>

        <div className="inv-details-grid">
          <div className="inv-details-main">
            <section className="card card-pad">
              <h2 className="details-section-title">What is it?</h2>
              <p className="details-text">{whatIs}</p>
            </section>
            <section className="card card-pad">
              <h2 className="details-section-title">How it works</h2>
              <p className="details-text">{howWorks}</p>
            </section>
            <section className="card card-pad">
              <h2 className="details-section-title">Why people invest</h2>
              <p className="details-text">{whyInvest}</p>
            </section>
          </div>

          <aside className="inv-details-side">
            <section className="card card-pad">
              <h2 className="details-section-title">Risk Profile</h2>
              <div className="risk-meter">
                <div className="risk-meter-track">
                  <span
                    className="risk-meter-fill"
                    style={{
                      width: riskLevel === 'High' ? '100%' : riskLevel === 'Medium' ? '55%' : '25%',
                      background: RISK_COLOR[riskLevel],
                    }}
                  ></span>
                </div>
                <span className="risk-meter-label" style={{ color: RISK_COLOR[riskLevel] }}>
                  {riskLevel} Risk
                </span>
              </div>
              <p className="details-text-sm">
                Higher risk generally means higher potential returns, with greater price volatility.
              </p>
            </section>

            <section className="card card-pad">
              <h2 className="details-section-title">Examples</h2>
              <ul className="examples-list">
                {examples.map((example) => (
                  <li key={example} className="examples-item">{example}</li>
                ))}
              </ul>
            </section>

            <section className="card card-pad growth-card">
              <h2 className="details-section-title">How it grows your wealth</h2>
              <p className="details-text">{growth}</p>
              <div className="growth-highlight">
                <strong>Key Benefit:</strong> Compounding returns over time can significantly multiply
                your wealth. The earlier you start, the more time your money has to grow exponentially.
              </div>
            </section>
          </aside>
        </div>

      </div>
    </div>
  );
}

export default InvestmentDetailsPage;