import React, { useState, useEffect, useCallback } from 'react';
import {
  incomeApi,
  expensesApi,
  savingsApi,
  assetsApi,
  loansApi,
} from '../../api/financialApi';
import { useApp } from '../../context/AppContext';
import { formatINR, formatDate, exportToCSV, printFinancialReport } from '../../utils/formatters';
import { DataTable, LoadingSpinner, AuthPromptBanner, MetricCard } from '../../components/UI/UIComponents';
import { BarComparisonChart, DonutChart } from '../../components/Charts/Charts';

const REPORT_TYPES = [
  { key: 'monthly', label: 'Monthly Financial Report' },
  { key: 'annual', label: 'Annual Financial Report' },
  { key: 'income', label: 'Income Report' },
  { key: 'expense', label: 'Expense Report' },
  { key: 'asset', label: 'Asset Report' },
  { key: 'liability', label: 'Liability Report' },
  { key: 'savings', label: 'Savings Report' },
  { key: 'networth', label: 'Net Worth Report' },
];

function ReportsPage() {
  const { isAuthenticated, user, analytics, summary, refreshAnalytics, showToast } = useApp();
  const [reportType, setReportType] = useState('monthly');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(false);

  const [data, setData] = useState({
    income: [],
    expenses: [],
    savings: [],
    assets: [],
    loans: [],
  });

  const loadReportData = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const params = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const [inc, exp, sav, ast, ln] = await Promise.all([
        incomeApi.list(params),
        expensesApi.list(params),
        savingsApi.list(params),
        assetsApi.list(),
        loansApi.list(),
      ]);
      setData({
        income: inc.data || [],
        expenses: exp.data || [],
        savings: sav.data || [],
        assets: ast.data || [],
        loans: ln.data || [],
      });
      refreshAnalytics({ startDate, endDate });
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load report data', 'error');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, startDate, endDate, refreshAnalytics, showToast]);

  useEffect(() => {
    loadReportData();
  }, [loadReportData]);

  const activeRows = () => {
    switch (reportType) {
      case 'income': return data.income;
      case 'expense': return data.expenses;
      case 'asset': return data.assets;
      case 'liability': return data.loans;
      case 'savings': return data.savings;
      default: return [...data.income.map((i) => ({ ...i, type: 'Income' })), ...data.expenses.map((e) => ({ ...e, type: 'Expense' }))];
    }
  };

  const handleExportCSV = () => {
    const rows = activeRows();
    if (!rows.length) {
      showToast('No rows available to export for this report', 'info');
      return;
    }
    exportToCSV(`digital-asset-tracker-${reportType}-report.csv`, rows);
    showToast('CSV report exported');
  };

  const handleExportPDF = () => {
    const title = REPORT_TYPES.find((r) => r.key === reportType)?.label || 'Financial Report';
    const subtitle = `Account: ${user?.name || 'User'} (${user?.email || ''})`;
    const summaryPairs = [
      ['Monthly Income', formatINR(summary.monthlyIncome)],
      ['Monthly Expenses', formatINR(summary.monthlyExpenses)],
      ['Monthly Savings', `${formatINR(summary.monthlySavings)} (${summary.savingsRate}%)`],
      ['Total Assets', formatINR(summary.totalAssets)],
      ['Total Liabilities', formatINR(summary.totalLiabilities)],
      ['Net Worth', formatINR(summary.netWorth)],
    ];

    const tables = [
      {
        heading: 'Income Entries',
        columns: [
          { key: 'entry_date', label: 'Date', render: (r) => formatDate(r.entry_date) },
          { key: 'source_type', label: 'Source' },
          { key: 'description', label: 'Description' },
          { key: 'amount', label: 'Amount', render: (r) => formatINR(r.amount) },
        ],
        rows: data.income,
      },
      {
        heading: 'Expense Entries',
        columns: [
          { key: 'entry_date', label: 'Date', render: (r) => formatDate(r.entry_date) },
          { key: 'category', label: 'Category' },
          { key: 'payment_method', label: 'Method' },
          { key: 'amount', label: 'Amount', render: (r) => formatINR(r.amount) },
        ],
        rows: data.expenses,
      },
      {
        heading: 'Assets',
        columns: [
          { key: 'name', label: 'Name' },
          { key: 'asset_class', label: 'Class' },
          { key: 'category', label: 'Category' },
          { key: 'current_value', label: 'Current Value', render: (r) => formatINR(r.current_value) },
        ],
        rows: data.assets,
      },
      {
        heading: 'Liabilities & Loans',
        columns: [
          { key: 'loan_type', label: 'Loan Type' },
          { key: 'lender', label: 'Lender' },
          { key: 'monthly_emi', label: 'EMI', render: (r) => formatINR(r.monthly_emi) },
          { key: 'outstanding_balance', label: 'Outstanding', render: (r) => formatINR(r.outstanding_balance) },
        ],
        rows: data.loans,
      },
    ];

    printFinancialReport(title, subtitle, summaryPairs, tables);
  };

  if (!isAuthenticated) {
    return (
      <div className="page">
        <div className="container">
          <div className="page-header">
            <div>
              <h1 className="page-title">Financial Reports & Exports</h1>
              <p className="page-subtitle">Generate real-data reports and export them to PDF or CSV.</p>
            </div>
          </div>
          <AuthPromptBanner title="Sign in to generate and export financial reports" />
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="container stack">
        <div className="page-header">
          <div>
            <h1 className="page-title">Financial Reports & Exports</h1>
            <p className="page-subtitle">Select a report type and date range to view tables, charts, and export to PDF or CSV.</p>
          </div>
          <div className="dash-quick-links">
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleExportCSV}>
              Export CSV
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={handleExportPDF}>
              Export PDF
            </button>
          </div>
        </div>

        <div className="card card-pad">
          <div className="inv-pref-bar">
            <div className="field" style={{ marginBottom: 0 }}>
              <label className="field-label">Report Type</label>
              <select className="select" value={reportType} onChange={(e) => setReportType(e.target.value)}>
                {REPORT_TYPES.map((r) => (
                  <option key={r.key} value={r.key}>{r.label}</option>
                ))}
              </select>
            </div>
            <div className="field" style={{ marginBottom: 0 }}>
              <label className="field-label">From Date</label>
              <input type="date" className="input" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div className="field" style={{ marginBottom: 0 }}>
              <label className="field-label">To Date</label>
              <input type="date" className="input" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
          </div>
        </div>

        <div className="grid-3">
          <MetricCard title="Net Worth" value={formatINR(summary.netWorth)} subtitle={`Assets ${formatINR(summary.totalAssets)} − Debt ${formatINR(summary.totalLiabilities)}`} tone="info" />
          <MetricCard title="Period Income" value={formatINR(data.income.reduce((s, r) => s + Number(r.amount), 0))} subtitle={`${data.income.length} entries`} tone="positive" />
          <MetricCard title="Period Expenses" value={formatINR(data.expenses.reduce((s, r) => s + Number(r.amount), 0))} subtitle={`${data.expenses.length} entries`} tone="danger" />
        </div>

        <div className="grid-2">
          <div className="card card-pad">
            <h2 className="section-title mb-4">Cashflow Overview</h2>
            <BarComparisonChart
              data={(analytics?.charts?.monthlySeries || []).map((m) => ({ label: m.month, income: m.income, expenses: m.expenses }))}
              keys={['income', 'expenses']}
              labels={['Income', 'Expenses']}
              colors={['#15803d', '#c93838']}
            />
          </div>
          <div className="card card-pad">
            <h2 className="section-title mb-4">Expense Breakdown</h2>
            <DonutChart items={analytics?.charts?.expenseByCategory || []} labelKey="category" valueKey="amount" />
          </div>
        </div>

        <div className="card card-pad">
          <h2 className="section-title mb-4">
            {REPORT_TYPES.find((r) => r.key === reportType)?.label} Data
          </h2>
          {loading ? (
            <LoadingSpinner />
          ) : reportType === 'asset' ? (
            <DataTable
              columns={[
                { key: 'name', label: 'Asset' },
                { key: 'asset_class', label: 'Class' },
                { key: 'category', label: 'Category' },
                { key: 'current_value', label: 'Current Value', align: 'right', render: (r) => formatINR(r.current_value) },
              ]}
              rows={data.assets}
            />
          ) : reportType === 'liability' ? (
            <DataTable
              columns={[
                { key: 'loan_type', label: 'Loan Type' },
                { key: 'lender', label: 'Lender' },
                { key: 'monthly_emi', label: 'EMI', align: 'right', render: (r) => formatINR(r.monthly_emi) },
                { key: 'outstanding_balance', label: 'Outstanding', align: 'right', render: (r) => formatINR(r.outstanding_balance) },
              ]}
              rows={data.loans}
            />
          ) : reportType === 'savings' ? (
            <DataTable
              columns={[
                { key: 'entry_date', label: 'Date', render: (r) => formatDate(r.entry_date) },
                { key: 'title', label: 'Title' },
                { key: 'category', label: 'Category' },
                { key: 'amount', label: 'Amount', align: 'right', render: (r) => formatINR(r.amount) },
              ]}
              rows={data.savings}
            />
          ) : (
            <DataTable
              columns={[
                { key: 'entry_date', label: 'Date', render: (r) => formatDate(r.entry_date) },
                { key: 'type', label: 'Type', render: (r) => r.type || (reportType === 'income' ? 'Income' : 'Expense') },
                { key: 'category', label: 'Category / Source', render: (r) => r.category || r.source_type },
                { key: 'description', label: 'Description', render: (r) => r.description || '—' },
                { key: 'amount', label: 'Amount', align: 'right', render: (r) => formatINR(r.amount) },
              ]}
              rows={activeRows()}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default ReportsPage;
