import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import ScoreCard from '../../components/ScoreCard/ScoreCard';
import {
  saveFinancialRecord,
  getFinancialRecords,
  updateFinancialRecord,
  deleteFinancialRecord,
} from '../../api/financialApi';
import './Dashboard.css';

const ASSET_BREAKDOWN = [
  { key: 'Gold', label: 'Gold' },
  { key: 'Silver', label: 'Silver' },
  { key: 'Land', label: 'Land' },
  { key: 'House', label: 'House' },
  { key: 'Car', label: 'Vehicle' },
  { key: 'Savings Account', label: 'Savings Account' },
];

const INVESTMENT_OVERVIEW = [
  { key: 'Stocks', label: 'Stocks', risk: 'High' },
  { key: 'Mutual Funds', label: 'Mutual Funds', risk: 'Medium' },
  { key: 'Digital Gold', label: 'Digital Gold', risk: 'Low' },
  { key: 'Crypto', label: 'Cryptocurrency', risk: 'High' },
  { key: 'Fixed Deposit', label: 'Fixed Deposit', risk: 'Low' },
  { key: 'Real Estate', label: 'Real Estate', risk: 'Medium' },
];

const STOCK_REFERENCES = [
  { name: 'Tata Consultancy Services', sector: 'Information Technology', type: 'Blue Chip', wiki: 'Tata_Consultancy_Services', yahoo: 'TCS.NS' },
  { name: 'Reliance Industries', sector: 'Energy & Telecom', type: 'Large Cap', wiki: 'Reliance_Industries', yahoo: 'RELIANCE.NS' },
  { name: 'Infosys Limited', sector: 'Information Technology', type: 'Blue Chip', wiki: 'Infosys', yahoo: 'INFY.NS' },
];

function formatCurrency(amount) {
  const num = Number(amount);
  if (isNaN(num)) return '\u20B90';
  if (num < 0) {
    return `-\u20B9${Math.abs(num).toLocaleString('en-IN')}`;
  }
  return `\u20B9${num.toLocaleString('en-IN')}`;
}

function Dashboard() {
  const navigate = useNavigate();

  const {
    salary, setSalary,
    assets, setAssets,
    assetValues, setAssetValues,
    investments, setInvestments,
    monthlyExpenses, setMonthlyExpenses,
    financialScore,
    scoreGenerated, setScoreGenerated,
    monthlySavings,
    savingsRate,
    totalAssets,
    netWorth,
    calculateScore,
    getSuggestion,
    getHealthStatus,
    getInvestmentSuggestions,
    calculateCompoundGrowth,
  } = useApp();

  const health = getHealthStatus();

  const [currentUser, setCurrentUser] = useState(null);
  const [savedRecords, setSavedRecords] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [apiMessage, setApiMessage] = useState('');
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) {
      try {
        setCurrentUser(JSON.parse(stored));
      } catch {
        setCurrentUser(null);
      }
    }
  }, []);

  useEffect(() => {
    if (currentUser?.id) fetchRecords(currentUser.id);
  }, [currentUser]);

  const fetchRecords = async (uid) => {
    setLoading(true);
    try {
      const result = await getFinancialRecords(uid);
      setSavedRecords(result.data || []);
    } catch (err) {
      console.error('Fetch error:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (msg, isError = false) => {
    if (isError) {
      setApiError(msg);
      setApiMessage('');
    } else {
      setApiMessage(msg);
      setApiError('');
    }
    setTimeout(() => {
      setApiMessage('');
      setApiError('');
    }, 4000);
  };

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

  const handleSaveToDB = async () => {
    if (!currentUser?.id) {
      showMessage('You are not logged in. Please login to save data.', true);
      return;
    }

    const numSalary   = Math.max(0, Number(salary) || 0);
    const numExpenses = Math.max(0, Number(monthlyExpenses) || 0);
    const numSavings  = numSalary - numExpenses;

    if (numSalary <= 0) {
      showMessage('Please enter a valid monthly salary before saving.', true);
      return;
    }

    const formData = {
      user_id: currentUser.id,
      monthly_salary: numSalary,
      monthly_expenses: numExpenses,
      monthly_savings: numSavings,
      gold_value: assets.includes('Gold') ? Number(assetValues['Gold'] || 0) : 0,
      silver_value: assets.includes('Silver') ? Number(assetValues['Silver'] || 0) : 0,
      land_value: assets.includes('Land') ? Number(assetValues['Land'] || 0) : 0,
      house_value: assets.includes('House') ? Number(assetValues['House'] || 0) : 0,
      car_value: assets.includes('Car') ? Number(assetValues['Car'] || 0) : 0,
      savings_account_value: assets.includes('Savings Account') ? Number(assetValues['Savings Account'] || 0) : 0,
      financial_score: financialScore,
    };

    setSaving(true);
    try {
      if (editingId) {
        await updateFinancialRecord(editingId, formData);
        setEditingId(null);
        showMessage('Record updated successfully in database.');
      } else {
        await saveFinancialRecord(formData);
        showMessage('Financial data saved to database successfully.');
      }
      fetchRecords(currentUser.id);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to save. Please check if the backend is running.';
      showMessage(msg, true);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this record?')) return;
    try {
      await deleteFinancialRecord(id, currentUser?.id);
      showMessage('Record deleted successfully.');
      fetchRecords(currentUser.id);
    } catch {
      showMessage('Failed to delete record. Please try again.', true);
    }
  };

  const handleEdit = (record) => {
    const s = Number(record.monthly_salary) || 0;
    const e = Number(record.monthly_expenses) || 0;
    setSalary(s);
    setMonthlyExpenses(e);
    setAssetValues({
      Gold: Number(record.gold_value) || 0,
      Silver: Number(record.silver_value) || 0,
      Land: Number(record.land_value) || 0,
      House: Number(record.house_value) || 0,
      Car: Number(record.car_value) || 0,
      'Savings Account': Number(record.savings_account_value) || 0,
    });
    setAssets(['Gold', 'Silver', 'Land', 'House', 'Car', 'Savings Account'].filter((a) => {
      const val = a === 'Savings Account' ? Number(record.savings_account_value) : Number(record[`${a.toLowerCase()}_value`]);
      return val > 0;
    }));
    setEditingId(record.id);
    setScoreGenerated(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showMessage(`Record #${record.id} loaded for editing. Adjust values and click "Update Record".`);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    showMessage('Edit cancelled.');
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    setCurrentUser(null);
    setSavedRecords([]);
  };

  const openLink = (url) => window.open(url, '_blank');

  const handleAssetChange = (asset) => {
    if (assets.includes(asset)) {
      setAssets((prev) => prev.filter((a) => a !== asset));
    } else {
      setAssets((prev) => [...prev, asset]);
      if (!assetValues[asset]) {
        setAssetValues((prev) => ({ ...prev, [asset]: 0 }));
      }
    }
  };

  const handleAssetValueChange = (asset, value) => {
    if (value === '') {
      setAssetValues((prev) => ({ ...prev, [asset]: '' }));
    } else {
      const num = Number(value);
      setAssetValues((prev) => ({ ...prev, [asset]: isNaN(num) ? '' : Math.max(0, num) }));
    }
  };

  const handleInvestmentChange = (investment) =>
    setInvestments((prev) =>
      prev.includes(investment) ? prev.filter((i) => i !== investment) : [...prev, investment]
    );

  const investmentSuggestions = getInvestmentSuggestions();
  const growth10Years = calculateCompoundGrowth(10000, 10);
  const growth20Years = calculateCompoundGrowth(10000, 20);

  const gaugeStyle = {
    background: `conic-gradient(${health.color} ${financialScore * 3.6}deg, var(--border) ${financialScore * 3.6}deg)`,
  };

  const trackedAssetRows = ASSET_BREAKDOWN.map(({ key, label }) => {
    const value = Number(assetValues[key] || 0);
    const pct = totalAssets > 0 ? Math.round((value / totalAssets) * 100) : 0;
    return { key, label, value, pct };
  }).filter((r) => assets.includes(r.key));

  return (
    <div className="dashboard page">
      <div className="container dashboard-stack">

        {/* Header */}
        <div className="dashboard-header">
          <div>
            <h1 className="page-title">Financial Dashboard</h1>
            <p className="page-subtitle">Track, analyse and manage your financial health in real time.</p>
          </div>
          <div>
            {currentUser ? (
              <div className="user-panel">
                <span className="user-avatar">{currentUser.name.charAt(0).toUpperCase()}</span>
                <div className="user-meta">
                  <span className="user-name">{currentUser.name}</span>
                  <span className="user-email">{currentUser.email}</span>
                </div>
                <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="muted">Not signed in.{' '}
                <Link to="/login" className="inline-link">Login to save your data</Link>
              </div>
            )}
          </div>
        </div>

        {/* Alerts */}
        {apiMessage && <div className="alert alert-success">{apiMessage}</div>}
        {apiError && <div className="alert alert-error">{apiError}</div>}

        {/* Score Hero */}
        <section className="score-hero card card-pad">
          <div className="score-hero-main">
            <div className="score-gauge" style={gaugeStyle}>
              <div className="score-gauge-inner">
                <span className="score-gauge-value">{financialScore}</span>
                <span className="score-gauge-cap">/100</span>
              </div>
            </div>
            <div className="score-hero-text">
              <div className="score-hero-head">
                <h2 className="score-hero-title">Financial Health Score</h2>
                <span className="badge score-hero-badge" style={{ backgroundColor: health.bg, color: health.color }}>
                  {health.label}
                </span>
              </div>
              <p className="score-hero-desc">{getSuggestion()}</p>
              <div className="score-hero-actions">
                {!scoreGenerated ? (
                  <button className="btn btn-accent" onClick={() => calculateScore()}>
                    Generate Financial Score
                  </button>
                ) : (
                  <button className="btn btn-secondary" onClick={() => setScoreGenerated(false)}>
                    Hide Results
                  </button>
                )}
              </div>
            </div>
          </div>
          <div className="score-scale">
            <span className="score-scale-item" style={{ color: 'var(--danger)' }}>Poor 0-39</span>
            <span className="score-scale-item" style={{ color: 'var(--warning)' }}>Average 40-59</span>
            <span className="score-scale-item" style={{ color: 'var(--accent-600)' }}>Good 60-79</span>
            <span className="score-scale-item" style={{ color: 'var(--success)' }}>Excellent 80-100</span>
          </div>
        </section>

        {/* Live Metrics */}
        <section className="metrics-grid">
          <div className="metric-card card card-pad">
            <span className="metric-label">Monthly Income</span>
            <span className="metric-value">{formatCurrency(salary)}</span>
            <span className="metric-sub">Gross salary</span>
          </div>
          <div className="metric-card card card-pad">
            <span className="metric-label">Monthly Expenses</span>
            <span className="metric-value metric-danger">{formatCurrency(monthlyExpenses)}</span>
            <span className="metric-sub">Rent, bills, EMIs</span>
          </div>
          <div className="metric-card card card-pad">
            <span className="metric-label">Monthly Savings</span>
            <span className={`metric-value ${monthlySavings >= 0 ? 'metric-success' : 'metric-danger'}`}>
              {formatCurrency(monthlySavings)}
            </span>
            <span className="metric-sub">Savings rate {savingsRate}%</span>
          </div>
          <div className="metric-card card card-pad">
            <span className="metric-label">Total Assets</span>
            <span className="metric-value">{formatCurrency(totalAssets)}</span>
            <span className="metric-sub">
              {assets.length} asset{assets.length !== 1 ? 's' : ''} tracked
            </span>
          </div>
          <div className="metric-card card card-pad">
            <span className="metric-label">Net Worth</span>
            <span className="metric-value">{formatCurrency(netWorth)}</span>
            <span className="metric-sub">Assets + monthly balance</span>
          </div>
        </section>

        {/* Asset breakdown + Investment overview */}
        <section className="dashboard-columns">
          <div className="card card-pad">
            <div className="panel-head">
              <h3 className="panel-title">Asset Breakdown</h3>
              <span className="muted">by estimated value</span>
            </div>
            {trackedAssetRows.length === 0 ? (
              <p className="empty-note">
                Track assets below to see your breakdown.{' '}
                <Link to="/assets" className="inline-link">Open Asset Tracking</Link>
              </p>
            ) : (
              <div className="breakdown-list">
                {trackedAssetRows.map((r) => (
                  <div className="breakdown-row" key={r.key}>
                    <div className="breakdown-row-head">
                      <span className="breakdown-label">{r.label}</span>
                      <span className="breakdown-value">
                        {formatCurrency(r.value)} <span className="muted">({r.pct}%)</span>
                      </span>
                    </div>
                    <div className="breakdown-track">
                      <div
                        className="breakdown-fill"
                        style={{ width: `${r.pct}%`, background: health.color }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card card-pad">
            <div className="panel-head">
              <h3 className="panel-title">Investment Overview</h3>
              <Link to="/investments" className="inline-link">Explore all</Link>
            </div>
            <div className="investment-overview-list">
              {INVESTMENT_OVERVIEW.map((inv) => {
                const selected = investments.includes(inv.key);
                return (
                  <div className="investment-row" key={inv.key}>
                    <span className={`status-dot ${selected ? 'dot-success' : 'dot-warning'}`}></span>
                    <div className="investment-row-main">
                      <span className="investment-row-name">{inv.label}</span>
                      <span className="muted">{selected ? 'In your portfolio' : 'Not tracked'}</span>
                    </div>
                    <span className={`risk-badge risk-${inv.risk.toLowerCase()}`}>{inv.risk}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Inputs */}
        <section className="card card-pad dashboard-inputs">
          <div className="panel-head">
            <h3 className="panel-title">Financial Details</h3>
            <span className="muted">Metrics update live as you change values</span>
          </div>

          <div className="input-grid">
            <div className="input-block">
              <span className="field-label">Monthly Salary</span>
              <div className="input-group">
                <span className="input-prefix">₹</span>
                <input
                  type="number"
                  value={salary === '' ? '' : salary}
                  onChange={(e) => handleSalaryChange(e.target.value)}
                  placeholder="Enter monthly salary"
                  min="0"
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

            <div className="input-block">
              <span className="field-label">Monthly Expenses</span>
              <div className="input-group">
                <span className="input-prefix">₹</span>
                <input
                  type="number"
                  value={monthlyExpenses === '' ? '' : monthlyExpenses}
                  onChange={(e) => handleExpensesChange(e.target.value)}
                  placeholder="Total monthly expenses"
                  min="0"
                  className="input"
                />
              </div>
              <span className="field-hint">Rent, food, bills, EMIs, etc.</span>
            </div>

            <div className="input-block">
              <span className="field-label">Assets</span>
              <div className="asset-checklist">
                {ASSET_BREAKDOWN.map(({ key, label }) => (
                  <div className="asset-check-row" key={key}>
                    <label className="check-row">
                      <input
                        type="checkbox"
                        checked={assets.includes(key)}
                        onChange={() => handleAssetChange(key)}
                      />
                      <span>{label}</span>
                    </label>
                    {assets.includes(key) && (
                      <div className="input-group asset-value-group">
                        <span className="input-prefix">₹</span>
                        <input
                          type="number"
                          placeholder="Estimated value"
                          value={assetValues[key] === '' ? '' : (assetValues[key] ?? '')}
                          onChange={(e) => handleAssetValueChange(key, e.target.value)}
                          className="input input-sm-pad"
                          min="0"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="input-block">
              <span className="field-label">Current Investments</span>
              <div className="investment-checklist">
                {['Stocks', 'Mutual Funds', 'Gold Investment', 'Fixed Deposit', 'Crypto', 'SIP', 'Real Estate'].map((inv) => (
                  <label className="check-row" key={inv}>
                    <input
                      type="checkbox"
                      checked={investments.includes(inv)}
                      onChange={() => handleInvestmentChange(inv)}
                    />
                    <span>{inv}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="input-summary-row">
            <div className="summary-mini">
              <span className="summary-mini-label">Monthly Savings</span>
              <span className={`summary-mini-value ${monthlySavings >= 0 ? 'text-success' : 'text-danger'}`}>
                {formatCurrency(monthlySavings)}
              </span>
              <span className="muted">Rate {savingsRate}%</span>
            </div>
            <div className="summary-mini">
              <span className="summary-mini-label">Total Assets</span>
              <span className="summary-mini-value">{formatCurrency(totalAssets)}</span>
              <span className="muted">{assets.length} categories</span>
            </div>
            <div className="summary-mini">
              <span className="summary-mini-label">Net Worth</span>
              <span className="summary-mini-value">{formatCurrency(netWorth)}</span>
              <span className="muted">Assets + balance</span>
            </div>
            <div className="summary-mini">
              <span className="summary-mini-label">Live Score</span>
              <span className="summary-mini-value" style={{ color: health.color }}>{financialScore}/100</span>
              <span className="muted" style={{ color: health.color, fontWeight: 600 }}>{health.label}</span>
            </div>
          </div>

          <div className="input-actions">
            {!scoreGenerated ? (
              <button className="btn btn-accent btn-lg" onClick={() => calculateScore()}>
                Generate Financial Score
              </button>
            ) : (
              <>
                <button className="btn btn-accent btn-lg" onClick={handleSaveToDB} disabled={saving}>
                  {saving ? 'Saving...' : editingId ? 'Update Record' : 'Save to Database'}
                </button>
                {editingId && (
                  <button className="btn btn-outline btn-lg" onClick={handleCancelEdit}>
                    Cancel Edit
                  </button>
                )}
                <button className="btn btn-secondary btn-lg" onClick={() => setScoreGenerated(false)}>
                  Hide Results
                </button>
              </>
            )}
          </div>
        </section>

        {/* Results */}
        {scoreGenerated && (
          <div className="results-stack">

            {/* Score */}
            <div className="results-score-center">
              <ScoreCard
                title="Your Financial Score"
                value={`${financialScore} / 100`}
                subtitle={getSuggestion()}
                color="blue"
              />
            </div>

            {/* Wealth projection */}
            <div className="card card-pad">
              <div className="panel-head">
                <h3 className="panel-title">Wealth Projection</h3>
                <span className="muted">Investing ₹10,000/month at 12% p.a.</span>
              </div>
              <div className="projection-grid">
                <div className="projection-card">
                  <span className="projection-label">10 Year Projection</span>
                  <span className="projection-value">{formatCurrency(growth10Years)}</span>
                </div>
                <div className="projection-card">
                  <span className="projection-label">20 Year Projection</span>
                  <span className="projection-value">{formatCurrency(growth20Years)}</span>
                </div>
              </div>
            </div>

            {/* Recommendations */}
            <div className="card card-pad">
              <div className="panel-head">
                <h3 className="panel-title">Recommended Investments</h3>
                <span className="muted">
                  Based on your score of {financialScore}/100 ({health.label})
                </span>
              </div>
              <div className="suggestion-grid">
                {investmentSuggestions.map((s) => {
                  const learnLink =
                    s.name === 'Mutual Funds'
                      ? 'https://en.wikipedia.org/wiki/Mutual_fund'
                      : s.name === 'SIP'
                        ? 'https://en.wikipedia.org/wiki/Systematic_investment_plan'
                        : s.name === 'Gold ETF'
                          ? 'https://en.wikipedia.org/wiki/Gold_exchange-traded_product'
                          : `https://en.wikipedia.org/wiki/${s.name.replace(/ /g, '_')}`;
                  const marketLink =
                    s.name === 'Mutual Funds'
                      ? 'https://www.moneycontrol.com/mutual-funds/'
                      : s.name === 'Fixed Deposit' || s.name === 'Digital Gold'
                        ? 'https://groww.in'
                        : 'https://www.nseindia.com';
                  return (
                    <div className="suggestion-card" key={s.name}>
                      <div className="suggestion-top">
                        <span className="suggestion-name">{s.name}</span>
                        <span className={`risk-badge risk-${s.risk.toLowerCase()}`}>{s.risk} Risk</span>
                      </div>
                      <p className="suggestion-desc">{s.description}</p>
                      <div className="suggestion-actions">
                        <button className="btn btn-outline btn-sm" onClick={() => openLink(learnLink)}>
                          Learn More
                        </button>
                        <button className="btn btn-secondary btn-sm" onClick={() => openLink(marketLink)}>
                          Market Data
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Market reference */}
            <div className="card card-pad">
              <div className="panel-head">
                <h3 className="panel-title">Market Reference</h3>
                <span className="muted">Educational information on key Indian stocks</span>
              </div>
              <div className="stock-grid">
                {STOCK_REFERENCES.map((stock) => (
                  <div className="stock-card" key={stock.name}>
                    <h4 className="stock-name">{stock.name}</h4>
                    <div className="stock-meta">
                      <span className="badge badge-gray">{stock.sector}</span>
                      <span className="badge badge-blue">{stock.type}</span>
                    </div>
                    <div className="suggestion-actions">
                      <button className="btn btn-outline btn-sm" onClick={() => openLink(`https://en.wikipedia.org/wiki/${stock.wiki}`)}>
                        Company Profile
                      </button>
                      <button className="btn btn-secondary btn-sm" onClick={() => openLink(`https://finance.yahoo.com/quote/${stock.yahoo}`)}>
                        Live Price
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="market-cta">
                <button className="btn btn-primary" onClick={() => openLink('https://www.msn.com/en-in/money/watchlist?id=ahkqww&tab=Markets')}>
                  View Global Market Dashboard
                </button>
              </div>
            </div>

          </div>
        )}

        {/* when not generated yet, hint */}
        {!scoreGenerated && (
          <p className="generate-hint">
            Generate your Financial Score to unlock wealth projections, investment
            recommendations and database saving.
          </p>
        )}

        {/* Saved Financial Records - Always accessible for logged in user */}
        <div className="card card-pad">
          <div className="panel-head">
            <h3 className="panel-title">Financial Records</h3>
            {currentUser && (
              <button className="btn btn-secondary btn-sm" onClick={() => fetchRecords(currentUser.id)} disabled={loading}>
                {loading ? 'Loading...' : 'Refresh'}
              </button>
            )}
          </div>

          {!currentUser && (
            <p className="empty-note">
              Please{' '}
              <span className="inline-link" onClick={() => navigate('/login')}>sign in</span>{' '}
              to view your saved records.
            </p>
          )}

          {currentUser && loading && (
            <p className="empty-note">Fetching records from database...</p>
          )}

          {currentUser && !loading && savedRecords.length === 0 && (
            <p className="empty-note">No records found. Complete the form above and click &quot;Save to Database&quot;.</p>
          )}

          {currentUser && !loading && savedRecords.length > 0 && (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Salary</th>
                    <th>Expenses</th>
                    <th>Savings</th>
                    <th>Savings A/C</th>
                    <th>Gold</th>
                    <th>Silver</th>
                    <th>Land</th>
                    <th>House</th>
                    <th>Vehicle</th>
                    <th>Score</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {savedRecords.map((r) => (
                    <tr key={r.id}>
                      <td className="muted">{r.id}</td>
                      <td>{formatCurrency(r.monthly_salary)}</td>
                      <td>{formatCurrency(r.monthly_expenses)}</td>
                      <td>{formatCurrency(r.monthly_savings)}</td>
                      <td>{formatCurrency(r.savings_account_value)}</td>
                      <td>{formatCurrency(r.gold_value)}</td>
                      <td>{formatCurrency(r.silver_value)}</td>
                      <td>{formatCurrency(r.land_value)}</td>
                      <td>{formatCurrency(r.house_value)}</td>
                      <td>{formatCurrency(r.car_value)}</td>
                      <td>
                        <span className={`risk-badge ${r.financial_score >= 75 ? 'risk-low' : r.financial_score >= 50 ? 'risk-medium' : 'risk-high'}`}>
                          {r.financial_score}
                        </span>
                      </td>
                      <td className="muted">
                        {new Date(r.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </td>
                      <td>
                        <div className="action-group">
                          <button className="btn btn-secondary btn-sm" onClick={() => handleEdit(r)}>Edit</button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(r.id)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default Dashboard;
