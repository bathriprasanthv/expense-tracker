import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { formatINR, getDateRangePreset } from '../../utils/formatters';
import {
  MetricCard,
  LoadingSpinner,
  AuthPromptBanner,
} from '../../components/UI/UIComponents';
import {
  BarComparisonChart,
  LineTrendChart,
  DonutChart,
} from '../../components/Charts/Charts';
import './Dashboard.css';

const DATE_PRESETS = [
  { key: '30d', label: 'Last 30 days' },
  { key: '3m', label: 'Last 3 months' },
  { key: '6m', label: 'Last 6 months' },
  { key: '12m', label: 'Last 12 months' },
  { key: 'all', label: 'All time' },
  { key: 'custom', label: 'Custom range' },
];

function Dashboard() {
  const {
    isAuthenticated,
    analytics,
    summary,
    analyticsLoading,
    analyticsError,
    dateFilter,
    setDateFilter,
    refreshAnalytics,
    getHealthStatus,
  } = useApp();

  const [customStart, setCustomStart] = useState(dateFilter.startDate || '');
  const [customEnd, setCustomEnd] = useState(dateFilter.endDate || '');

  const health = getHealthStatus(summary.financialScore);
  const charts = analytics?.charts || {};

  const handlePresetChange = (presetKey) => {
    if (presetKey === 'custom') {
      setDateFilter((prev) => ({ ...prev, preset: 'custom' }));
      return;
    }
    const range = getDateRangePreset(presetKey);
    const nextFilter = { preset: presetKey, ...range };
    setDateFilter(nextFilter);
    refreshAnalytics(nextFilter);
  };

  const handleApplyCustom = (e) => {
    e.preventDefault();
    const nextFilter = { preset: 'custom', startDate: customStart, endDate: customEnd };
    setDateFilter(nextFilter);
    refreshAnalytics(nextFilter);
  };

  const monthlySeries = charts.monthlySeries || [];
  const scoreHistory = charts.scoreHistory || [];

  return (
    <div className="page">
      <div className="container stack">
        <div className="page-header">
          <div>
            <h1 className="page-title">Financial Dashboard</h1>
            <p className="page-subtitle">
              Real-time overview of your income, expenses, savings, assets, liabilities, and net worth.
            </p>
          </div>
          {isAuthenticated && (
            <div className="dash-quick-links">
              <Link to="/income-expenses" className="btn btn-primary btn-sm">
                + Log Income / Expense
              </Link>
              <Link to="/assets" className="btn btn-secondary btn-sm">
                Manage Assets
              </Link>
            </div>
          )}
        </div>

        {!isAuthenticated ? (
          <AuthPromptBanner title="Sign in to view your live financial dashboard" />
        ) : (
          <>
            {/* Date Filter Bar */}
            <div className="card dash-filter-bar">
              <div className="dash-filter-pills">
                {DATE_PRESETS.map((p) => (
                  <button
                    key={p.key}
                    type="button"
                    className={`filter-pill ${dateFilter.preset === p.key ? 'is-active' : ''}`}
                    onClick={() => handlePresetChange(p.key)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              {dateFilter.preset === 'custom' && (
                <form className="dash-custom-range" onSubmit={handleApplyCustom}>
                  <input
                    type="date"
                    className="input input-sm"
                    value={customStart}
                    onChange={(e) => setCustomStart(e.target.value)}
                    aria-label="Start date"
                  />
                  <span className="muted">to</span>
                  <input
                    type="date"
                    className="input input-sm"
                    value={customEnd}
                    onChange={(e) => setCustomEnd(e.target.value)}
                    aria-label="End date"
                  />
                  <button type="submit" className="btn btn-primary btn-sm">
                    Apply
                  </button>
                </form>
              )}
            </div>

            {analyticsError && <div className="alert alert-error">{analyticsError}</div>}
            {analyticsLoading && !analytics && <LoadingSpinner />}

            {/* Core KPI Cards */}
            <section className="dash-kpi-grid">
              <MetricCard
                title="Total Income"
                value={formatINR(summary.totalIncome ?? summary.monthlyIncome)}
                subtitle={`Latest month: ${formatINR(summary.monthlyIncome)}`}
                tone="info"
              />
              <MetricCard
                title="Total Expenses"
                value={summary.hasExpenseData ? formatINR(summary.totalExpenses ?? summary.monthlyExpenses) : 'Not recorded'}
                subtitle={summary.hasExpenseData ? `Latest month: ${formatINR(summary.monthlyExpenses)} · EMIs: ${formatINR(summary.totalMonthlyEmi)}/mo` : 'Expenses have not been recorded yet'}
                tone={summary.hasExpenseData && summary.monthlyExpenses > summary.monthlyIncome && summary.monthlyIncome > 0 ? 'danger' : 'neutral'}
              />
              <MetricCard
                title="Total Savings"
                value={
                  summary.totalSavingsRecorded > 0
                    ? formatINR(summary.totalSavingsRecorded)
                    : summary.hasExpenseData
                      ? formatINR(summary.monthlySavings)
                      : 'Add expenses'
                }
                badge={summary.savingsRate !== null && summary.savingsRate !== undefined ? `${summary.savingsRate}% rate` : 'Needs expenses'}
                subtitle={summary.hasExpenseData ? `Monthly surplus: ${formatINR(summary.monthlySavings)}` : 'Log expenses to compute savings rate'}
                tone={summary.hasExpenseData ? (summary.monthlySavings >= 0 ? 'positive' : 'negative') : 'warning'}
              />
              <MetricCard
                title="Total Assets"
                value={formatINR(summary.totalAssets)}
                subtitle={`Physical: ${formatINR(summary.physicalAssetsTotal)} · Financial: ${formatINR(summary.financialAssetsTotal)}`}
                tone="info"
              />
              <MetricCard
                title="Total Liabilities"
                value={formatINR(summary.totalLiabilities)}
                subtitle={`Monthly EMI: ${formatINR(summary.totalMonthlyEmi)}`}
                tone={summary.totalLiabilities > 0 ? 'warning' : 'positive'}
              />
              <MetricCard
                title="Net Worth"
                value={formatINR(summary.netWorth)}
                subtitle="Total Assets − Total Liabilities"
                tone={summary.netWorth >= 0 ? 'positive' : 'negative'}
              />
              <MetricCard
                title="Financial Health Score"
                value={`${summary.financialScore} / 100`}
                badge={health.label}
                subtitle={
                  summary.previousScore !== null && summary.scoreDelta !== 0
                    ? `${summary.scoreDelta > 0 ? '+' : ''}${summary.scoreDelta} pts vs previous`
                    : 'Transparent 5-factor formula'
                }
                tone={summary.financialScore >= 60 ? 'positive' : summary.financialScore >= 40 ? 'warning' : 'danger'}
              />
              <MetricCard
                title="Insurance Coverage"
                value={formatINR(summary.totalInsuranceCover)}
                badge={`${summary.activePoliciesCount} Active`}
                subtitle={`${summary.hasHealthInsurance ? 'Health ✓' : 'No Health'} · ${summary.hasTermInsurance ? 'Term ✓' : 'No Term'}`}
                tone={summary.hasHealthInsurance && summary.hasTermInsurance ? 'positive' : 'warning'}
              />
            </section>

            {/* Charts Grid */}
            <section className="dash-charts-grid">
              <div className="card card-pad">
                <div className="dash-card-head">
                  <div>
                    <h2 className="section-title">Monthly Income vs Expenses</h2>
                    <p className="field-hint">Actual monthly cashflow from your recorded entries</p>
                  </div>
                </div>
                <BarComparisonChart
                  data={monthlySeries.map((m) => ({ label: m.month, income: m.income, expenses: m.expenses }))}
                  keys={['income', 'expenses']}
                  labels={['Income', 'Expenses']}
                  colors={['#15803d', '#c93838']}
                  emptyTitle="No monthly cashflow history"
                  emptyDesc="Record income and expenses in Income & Expenses to view monthly comparisons."
                />
              </div>

              <div className="card card-pad">
                <div className="dash-card-head">
                  <div>
                    <h2 className="section-title">Monthly Savings Trend</h2>
                    <p className="field-hint">Net monthly savings (Income − Expenses)</p>
                  </div>
                </div>
                <LineTrendChart
                  xLabels={monthlySeries.map((m) => m.month)}
                  series={[
                    { name: 'Net Savings', color: '#1d6de3', data: monthlySeries.map((m) => m.netSavings) },
                  ]}
                  emptyTitle="No savings trend yet"
                  emptyDesc="Log income and expenses across months to track your savings trajectory."
                />
              </div>

              <div className="card card-pad">
                <div className="dash-card-head">
                  <div>
                    <h2 className="section-title">Asset Distribution</h2>
                    <p className="field-hint">Breakdown across physical & financial assets</p>
                  </div>
                </div>
                <DonutChart
                  items={charts.assetDistribution}
                  labelKey="category"
                  valueKey="value"
                  emptyTitle="No assets recorded"
                  emptyDesc="Add your gold, property, deposits, or investments in My Assets."
                />
              </div>

              <div className="card card-pad">
                <div className="dash-card-head">
                  <div>
                    <h2 className="section-title">Liability Distribution</h2>
                    <p className="field-hint">Outstanding loan and credit balances</p>
                  </div>
                </div>
                <DonutChart
                  items={charts.liabilityDistribution}
                  labelKey="category"
                  valueKey="value"
                  emptyTitle="No liabilities recorded"
                  emptyDesc="You have no active loans or credit card dues recorded."
                />
              </div>

              <div className="card card-pad">
                <div className="dash-card-head">
                  <div>
                    <h2 className="section-title">Net Worth Growth</h2>
                    <p className="field-hint">Historical snapshots recorded as your portfolio updates</p>
                  </div>
                </div>
                <LineTrendChart
                  xLabels={scoreHistory.map((h) => String(h.date).slice(0, 10))}
                  series={[
                    { name: 'Net Worth', color: '#15803d', data: scoreHistory.map((h) => h.netWorth) },
                  ]}
                  emptyTitle="No net worth history yet"
                  emptyDesc="Snapshots are recorded automatically as you add assets, savings, or loans."
                />
              </div>

              <div className="card card-pad">
                <div className="dash-card-head">
                  <div>
                    <h2 className="section-title">Expense Category Breakdown</h2>
                    <p className="field-hint">Distribution across food, rent, transport, utilities, and more</p>
                  </div>
                </div>
                <DonutChart
                  items={charts.expenseByCategory}
                  labelKey="category"
                  valueKey="amount"
                  emptyTitle="No categorized expenses yet"
                  emptyDesc="Log your expenses in Income & Expenses to view your category breakdown."
                />
              </div>
            </section>

            {/* AI Health Summary Callout */}
            <div className="card card-pad dash-ai-banner">
              <div>
                <span className="eyebrow">AI Financial Intelligence</span>
                <h2 className="section-title">Want predictions & personalized answers?</h2>
                <p className="section-desc">
                  Explore your 5-factor Financial Health Score breakdown, next-month expense forecast,
                  3/6/12-month savings projections, and net worth scenarios.
                </p>
              </div>
              <Link to="/ai-insights" className="btn btn-accent">
                Open AI Financial Insights
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
