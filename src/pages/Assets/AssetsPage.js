import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import './AssetsPage.css';

const ASSET_CONFIG = [
  { key: 'Gold', label: 'Gold', desc: 'Physical gold jewellery, coins or bars' },
  { key: 'Silver', label: 'Silver', desc: 'Physical silver items or coins' },
  { key: 'Land', label: 'Land', desc: 'Agricultural or residential land' },
  { key: 'House', label: 'House', desc: 'Residential or commercial property' },
  { key: 'Car', label: 'Vehicle', desc: 'Car, bike or other vehicles' },
  { key: 'Savings Account', label: 'Savings', desc: 'Bank savings and fixed deposits' },
];

const INVESTMENT_OPTIONS = [
  'Stocks',
  'Mutual Funds',
  'Gold Investment',
  'Fixed Deposit',
  'Crypto',
  'SIP',
  'Real Estate',
];

function formatCurrency(amount) {
  const num = Number(amount);
  if (isNaN(num)) return '\u20B90';
  if (num < 0) {
    return `-\u20B9${Math.abs(num).toLocaleString('en-IN')}`;
  }
  return `\u20B9${num.toLocaleString('en-IN')}`;
}

function AssetsPage() {
  const {
    assets,
    setAssets,
    assetValues,
    setAssetValues,
    totalAssets,
    salary,
    setSalary,
    monthlyExpenses,
    setMonthlyExpenses,
    monthlySavings,
    financialScore,
    getHealthStatus,
    investments,
    setInvestments,
  } = useApp();

  const health = getHealthStatus();
  const netWorth = totalAssets + monthlySavings;

  const handleSalaryChange = (val) => {
    if (val === '') {
      setSalary('');
    } else {
      const num = Number(val);
      setSalary(isNaN(num) ? '' : Math.max(0, num));
    }
  };

  const handleExpensesChange = (val) => {
    if (val === '') {
      setMonthlyExpenses('');
    } else {
      const num = Number(val);
      setMonthlyExpenses(isNaN(num) ? '' : Math.max(0, num));
    }
  };

  const handleToggle = (key) => {
    if (assets.includes(key)) {
      setAssets((prev) => prev.filter((a) => a !== key));
      setAssetValues((prev) => ({ ...prev, [key]: 0 }));
    } else {
      setAssets((prev) => [...prev, key]);
    }
  };

  const handleValueChange = (key, val) => {
    const num = val === '' ? '' : Math.max(0, Number(val));
    setAssetValues((prev) => ({ ...prev, [key]: num }));
  };

  const handleInvestmentToggle = (inv) => {
    setInvestments((prev) =>
      prev.includes(inv) ? prev.filter((i) => i !== inv) : [...prev, inv]
    );
  };

  const breakdown = ASSET_CONFIG.filter((a) =>
    assets.includes(a.key) && Number(assetValues[a.key] || 0) > 0
  ).map((a) => {
    const value = Number(assetValues[a.key] || 0);
    const pct = totalAssets > 0 ? Math.round((value / totalAssets) * 100) : 0;
    return { ...a, value, pct };
  });

  const scoreWidth = `${financialScore}%`;

  return (
    <div className="assets-page page">
      <div className="container assets-stack">

        <div className="page-header">
          <div>
            <h1 className="page-title">Asset Tracking</h1>
            <p className="page-subtitle">
              Select your assets and enter their estimated values. All calculations update live.
            </p>
          </div>
          <div className="page-score-chip">
            <span className="badge" style={{ backgroundColor: health.bg, color: health.color }}>
              {health.label}
            </span>
            <span className="page-score-value">{financialScore}/100</span>
          </div>
        </div>

        {/* Section 1 - Income & Expenses */}
        <section className="assets-section card card-pad">
          <div className="assets-section-head">
            <span className="assets-section-num">01</span>
            <div>
              <h2 className="section-title">Income and Expenses</h2>
              <p className="section-desc">Set your monthly income and total expenses.</p>
            </div>
          </div>
          <div className="income-grid">
            <div className="income-field">
              <span className="field-label">Monthly Salary</span>
              <div className="income-value-input">
                <div className="input-group">
                  <span className="input-prefix">₹</span>
                  <input
                    type="number"
                    min="0"
                    value={salary === '' ? '' : salary}
                    onChange={(e) => handleSalaryChange(e.target.value)}
                    placeholder="Enter monthly salary"
                    className="input"
                  />
                </div>
                <input
                  type="range"
                  min="0"
                  max="500000"
                  step="1000"
                  value={Math.min(500000, Math.max(0, Number(salary) || 0))}
                  onChange={(e) => handleSalaryChange(e.target.value)}
                  className="slider"
                />
                <div className="slider-track-labels">
                  <span>₹0</span>
                  <span>₹5,00,000</span>
                </div>
              </div>
            </div>
            <div className="income-field">
              <span className="field-label">Monthly Expenses</span>
              <div className="input-group">
                <span className="input-prefix">₹</span>
                <input
                  type="number"
                  min="0"
                  value={monthlyExpenses === '' ? '' : monthlyExpenses}
                  onChange={(e) => handleExpensesChange(e.target.value)}
                  placeholder="Enter total monthly expenses"
                  className="input"
                />
              </div>
              <span className="field-hint">Rent, food, bills, EMIs, etc.</span>
            </div>
            <div className="income-field income-result">
              <span className="field-label">Monthly Balance</span>
              <span className={`income-result-value ${monthlySavings >= 0 ? 'text-success' : 'text-danger'}`}>
                {formatCurrency(monthlySavings)}
              </span>
              <span className="field-hint">Salary minus expenses</span>
            </div>
          </div>
        </section>

        {/* Section 2 - Physical Assets */}
        <section className="assets-section card card-pad">
          <div className="assets-section-head">
            <span className="assets-section-num">02</span>
            <div>
              <h2 className="section-title">Physical Assets</h2>
              <p className="section-desc">Toggle each asset you own and add its estimated value in rupees.</p>
            </div>
          </div>
          <div className="assets-grid">
            {ASSET_CONFIG.map(({ key, label, desc }) => {
              const checked = assets.includes(key);
              const value = assetValues[key] || '';
              return (
                <div key={key} className={`asset-card card ${checked ? 'is-active' : ''}`}>
                  <div className="asset-card-body">
                    <div className="asset-card-head">
                      <h3 className="asset-card-label">{label}</h3>
                      <label className="check-row asset-toggle">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => handleToggle(key)}
                        />
                        <span className={`asset-toggle-text ${checked ? 'is-on' : ''}`}>
                          {checked ? 'Tracking' : 'Off'}
                        </span>
                      </label>
                    </div>
                    <p className="asset-card-desc">{desc}</p>
                    {checked && (
                      <div className="asset-value-row">
                        <div className="input-group">
                          <span className="input-prefix">₹</span>
                          <input
                            type="number"
                            min="0"
                            placeholder="Estimated value"
                            value={value}
                            onChange={(e) => handleValueChange(key, e.target.value)}
                            className="input"
                          />
                        </div>
                        {value > 0 && (
                          <span className="asset-value-display">{formatCurrency(value)}</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Section 3 - Investments */}
        <section className="assets-section card card-pad">
          <div className="assets-section-head">
            <span className="assets-section-num">03</span>
            <div>
              <h2 className="section-title">Investments</h2>
              <p className="section-desc">
                Select the investment types you currently hold. Diversity improves your score.
              </p>
            </div>
          </div>
          <div className="investment-pills">
            {INVESTMENT_OPTIONS.map((inv) => {
              const selected = investments.includes(inv);
              return (
                <button
                  key={inv}
                  type="button"
                  className={`investment-pill ${selected ? 'is-selected' : ''}`}
                  onClick={() => handleInvestmentToggle(inv)}
                >
                  {inv}
                </button>
              );
            })}
          </div>
          <div className="investments-actions">
            <Link to="/investments" className="btn btn-outline btn-sm">Open Investment Explorer</Link>
          </div>
        </section>

        {/* Section 4 - Financial Summary */}
        <section className="assets-section card card-pad">
          <div className="assets-section-head">
            <span className="assets-section-num">04</span>
            <div>
              <h2 className="section-title">Financial Summary</h2>
              <p className="section-desc">Your complete financial position, calculated live.</p>
            </div>
          </div>

          <div className="summary-cards">
            <div className="summary-card">
              <span className="summary-label">Monthly Salary</span>
              <span className="summary-value">{formatCurrency(salary)}</span>
            </div>
            <div className="summary-card">
              <span className="summary-label">Monthly Expenses</span>
              <span className="summary-value text-danger">{formatCurrency(monthlyExpenses)}</span>
            </div>
            <div className="summary-card">
              <span className="summary-label">Monthly Balance</span>
              <span className={`summary-value ${monthlySavings >= 0 ? 'text-success' : 'text-danger'}`}>
                {formatCurrency(monthlySavings)}
              </span>
            </div>
            <div className="summary-card">
              <span className="summary-label">Total Assets</span>
              <span className="summary-value">{formatCurrency(totalAssets)}</span>
            </div>
            <div className="summary-card">
              <span className="summary-label">Net Worth</span>
              <span className="summary-value">{formatCurrency(netWorth)}</span>
            </div>
            <div className="summary-card">
              <span className="summary-label">Financial Score</span>
              <span className="summary-value" style={{ color: health.color }}>
                {financialScore}/100
              </span>
              <span className="summary-sub" style={{ color: health.color, fontWeight: 700 }}>
                {health.label}
              </span>
            </div>
          </div>

          <div className="score-bar-block">
            <div className="score-bar-head">
              <span className="score-bar-label">Financial Health Score</span>
              <span className="score-bar-value" style={{ color: health.color }}>
                {financialScore}/100 - {health.label}
              </span>
            </div>
            <div className="score-bar-track">
              <div className="score-bar-fill" style={{ width: scoreWidth, background: health.color }}></div>
            </div>
            <div className="score-bar-legend">
              <span style={{ color: 'var(--danger)' }}>Poor 0-39</span>
              <span style={{ color: 'var(--warning)' }}>Average 40-59</span>
              <span style={{ color: 'var(--accent-600)' }}>Good 60-79</span>
              <span style={{ color: 'var(--success)' }}>Excellent 80-100</span>
            </div>
          </div>

          <div className="breakdown-block">
            <h3 className="assets-subtitle">Asset Breakdown</h3>
            {breakdown.length === 0 ? (
              <p className="empty-note">Track assets in section 2 to see your breakdown.</p>
            ) : (
              <>
                <div className="breakdown-bars">
                  {breakdown.map((b) => (
                    <div className="breakdown-bar-row" key={b.key}>
                      <span className="breakdown-bar-label">{b.label}</span>
                      <div className="breakdown-bar-track">
                        <div
                          className="breakdown-bar-fill"
                          style={{ width: `${b.pct}%`, background: health.color }}
                        ></div>
                      </div>
                      <span className="breakdown-bar-value">{formatCurrency(b.value)}</span>
                    </div>
                  ))}
                </div>
                <div className="table-wrap assets-table-wrap">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Asset</th>
                        <th>Value</th>
                        <th>% of Total</th>
                        <th>Share</th>
                      </tr>
                    </thead>
                    <tbody>
                      {breakdown.map((b) => (
                        <tr key={b.key}>
                          <td>{b.label}</td>
                          <td>{formatCurrency(b.value)}</td>
                          <td>{b.pct}%</td>
                          <td>
                            <div className="bt-track">
                              <div className="bt-fill" style={{ width: `${b.pct}%`, background: health.color }}></div>
                            </div>
                          </td>
                        </tr>
                      ))}
                      <tr>
                        <td><strong>Total</strong></td>
                        <td><strong>{formatCurrency(totalAssets)}</strong></td>
                        <td><strong>100%</strong></td>
                        <td></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </section>

      </div>
    </div>
  );
}

export default AssetsPage;