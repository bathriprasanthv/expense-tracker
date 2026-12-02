import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { formatINR } from '../../utils/formatters';
import './InvestmentsPage.css';

const INVESTMENT_OPTIONS = [
  {
    key: null,
    title: 'Fixed Deposits (FD)',
    risk: 'Low',
    horizon: '6 months – 5 years',
    liquidity: 'High (premature withdrawal with minor penalty)',
    benefits: ['Capital preservation', 'Predictable interest income', 'DICGC insured up to ₹5L per bank'],
    risks: ['Returns may trail inflation', 'Interest is taxable at slab rate'],
    research: ['Compare bank credit ratings', 'Check premature withdrawal penalty', 'Evaluate post-tax yield'],
    suitability: ({ riskPref, hasEmergencyGap }) =>
      hasEmergencyGap || riskPref === 'Conservative'
        ? 'Highly relevant right now for building a stable emergency reserve or low-volatility corpus.'
        : 'Useful for parking short-term goals or emergency funds safely.',
  },
  {
    key: null,
    title: 'Recurring Deposits (RD)',
    risk: 'Low',
    horizon: '1 – 5 years',
    liquidity: 'Moderate (penalty on early closure)',
    benefits: ['Builds disciplined monthly saving habit', 'Fixed tenure and predictable maturity', 'Low minimum monthly amount'],
    risks: ['Lower inflation-adjusted growth', 'Interest taxed as per income slab'],
    research: ['Compare RD rates across scheduled banks', 'Check lock-in and auto-debit rules'],
    suitability: ({ monthlySavings }) =>
      monthlySavings > 0
        ? `Relevant if you want to automate a fixed portion of your ${formatINR(monthlySavings)} monthly surplus for near-term goals.`
        : 'Consider once your monthly cashflow turns positive.',
  },
  {
    key: 'mutual-funds',
    title: 'Mutual Funds',
    risk: 'Medium',
    horizon: '3 – 7+ years',
    liquidity: 'High for open-ended funds (T+1 to T+3 settlement)',
    benefits: ['Professional fund management', 'Diversification across securities', 'SIP starting from small amounts'],
    risks: ['Market volatility', 'Expense ratio and exit load impact net outcome'],
    research: ['Check expense ratio & SEBI category', 'Review 5-year rolling consistency', 'Verify fund manager tenure'],
    suitability: ({ riskPref, horizon }) =>
      riskPref !== 'Conservative' || !horizon.includes('Short-term')
        ? 'Well-suited for medium-to-long-term wealth building through systematic monthly investing.'
        : 'Consider debt or conservative hybrid categories if your horizon is short.',
  },
  {
    key: 'nifty',
    title: 'Index Funds',
    risk: 'Medium',
    horizon: '5+ years',
    liquidity: 'High (open-ended units redeemable anytime)',
    benefits: ['Low expense ratio', 'Broad market exposure (Nifty 50 / Sensex)', 'No active manager bias'],
    risks: ['Full market downside exposure during corrections', 'Tracking error'],
    research: ['Compare tracking error and TER', 'Prefer direct plans if investing independently'],
    suitability: ({ horizon }) =>
      horizon.includes('Long-term')
        ? 'Strong match for your long-term investment horizon as a core portfolio holding.'
        : 'Best held for 5+ years to smooth out equity market cycles.',
  },
  {
    key: 'stocks',
    title: 'Stocks (Direct Equity)',
    risk: 'High',
    horizon: '5+ years',
    liquidity: 'High on NSE/BSE during market hours',
    benefits: ['Direct ownership in businesses', 'Potential for long-term compounding & dividends'],
    risks: ['High price volatility and capital loss risk', 'Requires company-level research'],
    research: ['Study balance sheet debt & cashflows', 'Check valuation multiples & governance', 'Avoid concentration in one stock'],
    suitability: ({ riskPref, hasEmergencyGap }) =>
      riskPref === 'Aggressive' && !hasEmergencyGap
        ? 'Aligned with your aggressive risk preference, provided core emergency & insurance needs are covered.'
        : 'Approach cautiously; ensure emergency reserves and diversified funds are in place first.',
  },
  {
    key: 'digital-gold',
    title: 'Gold (ETF / Sovereign / Digital)',
    risk: 'Low',
    horizon: '3 – 5+ years',
    liquidity: 'High for Gold ETFs; lock-in applies to SGBs',
    benefits: ['Hedge against inflation and currency depreciation', 'Low correlation with equities'],
    risks: ['Does not generate regular cashflow', 'Prices fluctuate with global macro trends'],
    research: ['Compare Gold ETF expense ratios vs physical making charges', 'Check storage/purity/tax rules'],
    suitability: () => 'Often used as a 5–10% portfolio diversifier against inflation.',
  },
  {
    key: null,
    title: 'Silver',
    risk: 'Medium',
    horizon: '3 – 5+ years',
    liquidity: 'Moderate to High (Silver ETFs)',
    benefits: ['Industrial + precious metal demand', 'Portfolio diversification'],
    risks: ['More volatile than gold', 'No regular income'],
    research: ['Compare Silver ETF liquidity & spreads', 'Understand industrial cycle sensitivity'],
    suitability: () => 'Suitable only as a small satellite allocation if you already hold core assets.',
  },
  {
    key: null,
    title: 'Government Bonds (G-Secs / T-Bills)',
    risk: 'Low',
    horizon: '91 days – 10+ years',
    liquidity: 'Moderate (RBI Retail Direct / secondary market)',
    benefits: ['Sovereign backing with minimal default risk', 'Predictable coupon schedule'],
    risks: ['Interest-rate risk if sold before maturity', 'Lower liquidity in secondary retail lots'],
    research: ['Check yield-to-maturity (YTM) and maturity date', 'Explore RBI Retail Direct portal'],
    suitability: ({ riskPref }) =>
      riskPref === 'Conservative'
        ? 'Highly relevant for capital preservation and predictable fixed-income cashflows.'
        : 'Useful for stabilizing overall portfolio volatility.',
  },
  {
    key: 'real-estate',
    title: 'Real Estate',
    risk: 'Medium',
    horizon: '7+ years',
    liquidity: 'Low (high ticket size, longer sale cycle)',
    benefits: ['Tangible asset', 'Potential rental yield and long-term appreciation'],
    risks: ['High capital requirement & illiquidity', 'Maintenance, stamp duty, and vacancy risk'],
    research: ['Verify RERA registration & clear title', 'Calculate net rental yield after taxes & maintenance'],
    suitability: ({ totalAssets }) =>
      totalAssets >= 1000000
        ? 'Relevant if you have sufficient capital without over-leveraging via high-EMI loans.'
        : 'Consider building liquid financial assets first before committing large capital to property.',
  },
];

const RISK_CLASS = {
  Low: 'risk-low',
  Medium: 'risk-medium',
  High: 'risk-high',
};

function InvestmentsPage() {
  const { user, summary, isAuthenticated } = useApp();
  const [riskOverride, setRiskOverride] = useState(user?.risk_preference || 'Moderate');
  const [horizonOverride, setHorizonOverride] = useState(user?.investment_horizon || 'Long-term (5+ yrs)');

  const emergencyTarget = (summary.monthlyExpenses + summary.totalMonthlyEmi) * (user?.emergency_fund_months || 6);
  const hasEmergencyGap = emergencyTarget > 0 && summary.emergencyFundTotal < emergencyTarget;

  const ctx = {
    riskPref: riskOverride,
    horizon: horizonOverride,
    monthlySavings: summary.monthlySavings,
    totalAssets: summary.totalAssets,
    hasEmergencyGap,
  };

  return (
    <div className="page">
      <div className="container stack">
        <div className="page-header">
          <div>
            <h1 className="page-title">Investment Recommendations</h1>
            <p className="page-subtitle">
              Educational guidance tailored to your financial position, risk preference, and investment horizon.
            </p>
          </div>
          {isAuthenticated && (
            <Link to="/profile" className="btn btn-secondary btn-sm">
              Update Saved Preferences
            </Link>
          )}
        </div>

        {/* Context & Preference Controls */}
        <div className="card card-pad">
          <div className="inv-pref-bar">
            <div className="field" style={{ marginBottom: 0 }}>
              <label className="field-label">Risk Preference</label>
              <select className="select" value={riskOverride} onChange={(e) => setRiskOverride(e.target.value)}>
                <option value="Conservative">Conservative</option>
                <option value="Moderate">Moderate</option>
                <option value="Aggressive">Aggressive</option>
              </select>
            </div>
            <div className="field" style={{ marginBottom: 0 }}>
              <label className="field-label">Investment Time Horizon</label>
              <select className="select" value={horizonOverride} onChange={(e) => setHorizonOverride(e.target.value)}>
                <option value="Short-term (< 2 yrs)">Short-term (&lt; 2 yrs)</option>
                <option value="Medium-term (2-5 yrs)">Medium-term (2–5 yrs)</option>
                <option value="Long-term (5+ yrs)">Long-term (5+ yrs)</option>
              </select>
            </div>
            {isAuthenticated && (
              <div className="inv-context-summary">
                <div><strong>Monthly Surplus:</strong> {formatINR(summary.monthlySavings)}</div>
                <div><strong>Liabilities:</strong> {formatINR(summary.totalLiabilities)}</div>
                <div><strong>Insurance:</strong> {summary.hasHealthInsurance ? 'Health Active' : 'No Health Cover'}</div>
              </div>
            )}
          </div>
          {isAuthenticated && hasEmergencyGap && (
            <div className="alert alert-info mt-4" style={{ marginBottom: 0 }}>
              <span>
                <strong>Foundation Priority:</strong> Your emergency fund ({formatINR(summary.emergencyFundTotal)}) is below your {user?.emergency_fund_months || 6}-month target ({formatINR(emergencyTarget)}). Prioritize liquid, low-risk options first.
              </span>
            </div>
          )}
        </div>

        {/* 9 Educational Investment Cards */}
        <div className="inv-grid">
          {INVESTMENT_OPTIONS.map((inv) => (
            <article key={inv.title} className="inv-card card">
              <div className={`inv-card-head risk-${inv.risk.toLowerCase()}`}>
                <span className="inv-card-title-top">{inv.title}</span>
                <span className={`risk-badge ${RISK_CLASS[inv.risk]}`}>{inv.risk} Risk</span>
              </div>
              <div className="inv-card-body">
                <div className="inv-meta-row">
                  <span><strong>Horizon:</strong> {inv.horizon}</span>
                  <span><strong>Liquidity:</strong> {inv.liquidity}</span>
                </div>

                <div className="inv-relevance">
                  <strong>Why it may be relevant:</strong> {inv.suitability(ctx)}
                </div>

                <div className="inv-list-block">
                  <strong>Potential Benefits:</strong>
                  <ul>{inv.benefits.map((b) => <li key={b}>{b}</li>)}</ul>
                </div>

                <div className="inv-list-block">
                  <strong>Main Risks:</strong>
                  <ul>{inv.risks.map((r) => <li key={r}>{r}</li>)}</ul>
                </div>

                <div className="inv-list-block">
                  <strong>Research Before Investing:</strong>
                  <ul>{inv.research.map((f) => <li key={f}>{f}</li>)}</ul>
                </div>

                {inv.key && (
                  <div className="inv-card-actions">
                    <Link to={`/investment/${inv.key}`} className="btn btn-primary btn-sm">
                      Read Educational Guide
                    </Link>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>

        <div className="alert alert-info">
          <p>
            <strong>Educational Disclaimer:</strong> All information on this page is strictly educational and does not constitute regulated financial advice or guarantee future returns. Always verify official scheme documents and consult a SEBI-registered investment advisor before investing.
          </p>
        </div>
      </div>
    </div>
  );
}

export default InvestmentsPage;
