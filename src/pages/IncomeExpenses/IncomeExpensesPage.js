import React, { useState, useEffect, useCallback } from 'react';
import { incomeApi, expensesApi } from '../../api/financialApi';
import { useApp } from '../../context/AppContext';
import { formatINR, formatDate, toInputDate } from '../../utils/formatters';
import {
  MetricCard,
  DataTable,
  TableToolbar,
  Modal,
  ConfirmDialog,
  LoadingSpinner,
  AuthPromptBanner,
} from '../../components/UI/UIComponents';

const INCOME_SOURCES = [
  'Monthly Salary',
  'Additional Income',
  'Freelance Income',
  'Business Income',
  'Other Income',
];

const EXPENSE_CATEGORIES = [
  'Food',
  'Rent',
  'Transportation',
  'Education',
  'Shopping',
  'Healthcare',
  'Entertainment',
  'Utilities',
  'Other',
];

const PAYMENT_METHODS = ['UPI', 'Bank Transfer', 'Credit Card', 'Debit Card', 'Cash', 'Other'];

function IncomeExpensesPage() {
  const { isAuthenticated, refreshAnalytics, showToast } = useApp();
  const [tab, setTab] = useState('income');
  const [incomeList, setIncomeList] = useState([]);
  const [expenseList, setExpenseList] = useState([]);
  const [loading, setLoading] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingRow, setEditingRow] = useState(null);
  const [form, setForm] = useState({});
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('All');
  const [sortBy, setSortBy] = useState('date_desc');

  const loadData = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const [incRes, expRes] = await Promise.all([incomeApi.list(), expensesApi.list()]);
      setIncomeList(incRes.data || []);
      setExpenseList(expRes.data || []);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load cashflow records', 'error');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openAdd = () => {
    setEditingRow(null);
    setErrors({});
    if (tab === 'income') {
      setForm({
        source_type: 'Monthly Salary',
        source_name: '',
        amount: '',
        entry_date: toInputDate(new Date()),
        description: '',
        is_recurring: false,
      });
    } else {
      setForm({
        category: 'Food',
        amount: '',
        entry_date: toInputDate(new Date()),
        description: '',
        payment_method: 'UPI',
      });
    }
    setModalOpen(true);
  };

  const openEdit = (row) => {
    setEditingRow(row);
    setErrors({});
    if (tab === 'income') {
      setForm({
        source_type: row.source_type,
        source_name: row.source_name || '',
        amount: String(row.amount),
        entry_date: toInputDate(row.entry_date),
        description: row.description || '',
        is_recurring: Boolean(row.is_recurring),
      });
    } else {
      setForm({
        category: row.category,
        amount: String(row.amount),
        entry_date: toInputDate(row.entry_date),
        description: row.description || '',
        payment_method: row.payment_method,
      });
    }
    setModalOpen(true);
  };

  const validate = () => {
    const errs = {};
    const amt = Number(form.amount);
    if (!form.amount || isNaN(amt) || amt <= 0) errs.amount = 'Enter a positive amount';
    if (!form.entry_date) errs.entry_date = 'Date is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    const api = tab === 'income' ? incomeApi : expensesApi;
    const payload = { ...form, amount: Number(form.amount) };
    try {
      if (editingRow) {
        await api.update(editingRow.id, payload);
        showToast(`${tab === 'income' ? 'Income' : 'Expense'} updated`);
      } else {
        await api.create(payload);
        showToast(`${tab === 'income' ? 'Income' : 'Expense'} added`);
      }
      setModalOpen(false);
      await loadData();
      refreshAnalytics();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save entry', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const api = tab === 'income' ? incomeApi : expensesApi;
    try {
      await api.remove(deleteTarget.id);
      showToast('Record deleted');
      setDeleteTarget(null);
      await loadData();
      refreshAnalytics();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete record', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const totalIncome = incomeList.reduce((s, r) => s + (Number(r.amount) || 0), 0);
  const totalExpenses = expenseList.reduce((s, r) => s + (Number(r.amount) || 0), 0);
  const netCashflow = totalIncome - totalExpenses;

  const incomeCols = [
    { key: 'entry_date', label: 'Date', render: (r) => formatDate(r.entry_date) },
    { key: 'source_type', label: 'Category', render: (r) => <strong>{r.source_type}</strong> },
    { key: 'source_name', label: 'Source', render: (r) => r.source_name || '—' },
    { key: 'description', label: 'Description', render: (r) => r.description || '—' },
    {
      key: 'is_recurring',
      label: 'Type',
      render: (r) => <span className={`badge ${r.is_recurring ? 'badge-blue' : 'badge-gray'}`}>{r.is_recurring ? 'Recurring' : 'One-time'}</span>,
    },
    { key: 'amount', label: 'Amount', align: 'right', render: (r) => <strong className="text-success">{formatINR(r.amount)}</strong> },
  ];

  const filterAndSort = (rows, catKey) => {
    const q = search.trim().toLowerCase();
    return rows
      .filter((r) => {
        if (filterCat !== 'All' && r[catKey] !== filterCat) return false;
        if (!q) return true;
        return [r[catKey], r.source_name, r.description, r.payment_method]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(q));
      })
      .sort((a, b) => {
        if (sortBy === 'amount_desc') return Number(b.amount) - Number(a.amount);
        if (sortBy === 'amount_asc') return Number(a.amount) - Number(b.amount);
        if (sortBy === 'date_asc') return String(a.entry_date).localeCompare(String(b.entry_date));
        return String(b.entry_date).localeCompare(String(a.entry_date));
      });
  };

  const filteredIncome = filterAndSort(incomeList, 'source_type');
  const filteredExpenses = filterAndSort(expenseList, 'category');

  const expenseCols = [
    { key: 'entry_date', label: 'Date', render: (r) => formatDate(r.entry_date) },
    { key: 'category', label: 'Category', render: (r) => <strong>{r.category}</strong> },
    { key: 'description', label: 'Description', render: (r) => r.description || '—' },
    { key: 'payment_method', label: 'Payment Method', render: (r) => <span className="badge badge-gray">{r.payment_method}</span> },
    { key: 'amount', label: 'Amount', align: 'right', render: (r) => <strong className="text-danger">{formatINR(r.amount)}</strong> },
  ];

  return (
    <div className="page">
      <div className="container stack">
        <div className="page-header">
          <div>
            <h1 className="page-title">Income & Expenses</h1>
            <p className="page-subtitle">Record all income streams and categorized expenses with payment methods.</p>
          </div>
          {isAuthenticated && (
            <button type="button" className="btn btn-primary" onClick={openAdd}>
              + Add {tab === 'income' ? 'Income' : 'Expense'}
            </button>
          )}
        </div>

        {!isAuthenticated ? (
          <AuthPromptBanner title="Sign in to track your income and expenses" />
        ) : (
          <>
            <div className="grid-3">
              <MetricCard title="Total Recorded Income" value={formatINR(totalIncome)} subtitle={`${incomeList.length} entries`} tone="positive" />
              <MetricCard title="Total Recorded Expenses" value={formatINR(totalExpenses)} subtitle={`${expenseList.length} entries`} tone="danger" />
              <MetricCard
                title="Net Cashflow"
                value={formatINR(netCashflow)}
                subtitle="Recorded income minus expenses"
                tone={netCashflow >= 0 ? 'positive' : 'negative'}
              />
            </div>

            <div className="card card-pad">
              <div className="section-toolbar">
                <div className="dash-filter-pills">
                  <button
                    type="button"
                    className={`filter-pill ${tab === 'income' ? 'is-active' : ''}`}
                    onClick={() => { setTab('income'); setFilterCat('All'); setSearch(''); }}
                  >
                    Income ({incomeList.length})
                  </button>
                  <button
                    type="button"
                    className={`filter-pill ${tab === 'expenses' ? 'is-active' : ''}`}
                    onClick={() => { setTab('expenses'); setFilterCat('All'); setSearch(''); }}
                  >
                    Expenses ({expenseList.length})
                  </button>
                </div>
              </div>

              <TableToolbar
                search={search}
                onSearchChange={setSearch}
                searchPlaceholder={tab === 'income' ? 'Search source or description...' : 'Search category, method, or description...'}
                filterValue={filterCat}
                onFilterChange={setFilterCat}
                filterOptions={tab === 'income' ? INCOME_SOURCES : EXPENSE_CATEGORIES}
                filterLabel={tab === 'income' ? 'All Income Categories' : 'All Expense Categories'}
                sortValue={sortBy}
                onSortChange={setSortBy}
                sortOptions={[
                  { value: 'date_desc', label: 'Newest First' },
                  { value: 'date_asc', label: 'Oldest First' },
                  { value: 'amount_desc', label: 'Highest Amount' },
                  { value: 'amount_asc', label: 'Lowest Amount' },
                ]}
              />

              {loading ? (
                <LoadingSpinner />
              ) : tab === 'income' ? (
                <DataTable
                  columns={incomeCols}
                  rows={filteredIncome}
                  emptyTitle="No income entries match"
                  emptyDesc="Add your monthly salary, freelance, or business income to begin tracking."
                  onEdit={openEdit}
                  onDelete={(row) => setDeleteTarget(row)}
                />
              ) : (
                <DataTable
                  columns={expenseCols}
                  rows={filteredExpenses}
                  emptyTitle="No expense entries match"
                  emptyDesc="Add your daily or monthly expenses to unlock spending analysis and AI predictions."
                  onEdit={openEdit}
                  onDelete={(row) => setDeleteTarget(row)}
                />
              )}
            </div>
          </>
        )}

        <Modal
          open={modalOpen}
          title={`${editingRow ? 'Edit' : 'Add'} ${tab === 'income' ? 'Income' : 'Expense'}`}
          onClose={() => setModalOpen(false)}
        >
          <form onSubmit={handleSubmit} noValidate>
            {tab === 'income' ? (
              <>
                <div className="form-grid-2">
                  <div className="field">
                    <label className="field-label">Income Category</label>
                    <select className="select" value={form.source_type || ''} onChange={(e) => setForm({ ...form, source_type: e.target.value })}>
                      {INCOME_SOURCES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label className="field-label">Source / Employer</label>
                    <input
                      type="text"
                      className="input"
                      placeholder="e.g., Acme Corp, Client Name"
                      value={form.source_name || ''}
                      onChange={(e) => setForm({ ...form, source_name: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-grid-2">
                  <div className="field">
                    <label className="field-label">Amount (₹) *</label>
                    <div className="input-group">
                      <span className="input-prefix">₹</span>
                      <input
                        type="number"
                        min="1"
                        className={`input ${errors.amount ? 'input-invalid' : ''}`}
                        value={form.amount || ''}
                        onChange={(e) => setForm({ ...form, amount: e.target.value })}
                      />
                    </div>
                    {errors.amount && <span className="field-error">{errors.amount}</span>}
                  </div>
                  <div className="field">
                    <label className="field-label">Date *</label>
                    <input
                      type="date"
                      className={`input ${errors.entry_date ? 'input-invalid' : ''}`}
                      value={form.entry_date || ''}
                      onChange={(e) => setForm({ ...form, entry_date: e.target.value })}
                    />
                    {errors.entry_date && <span className="field-error">{errors.entry_date}</span>}
                  </div>
                </div>
                <div className="field">
                  <label className="field-label">Description</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g., April Salary, Consulting project"
                    value={form.description || ''}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label className="check-row">
                    <input
                      type="checkbox"
                      checked={Boolean(form.is_recurring)}
                      onChange={(e) => setForm({ ...form, is_recurring: e.target.checked })}
                    />
                    <span className="field-label">Recurring monthly income</span>
                  </label>
                </div>
              </>
            ) : (
              <>
                <div className="form-grid-2">
                  <div className="field">
                    <label className="field-label">Category</label>
                    <select className="select" value={form.category || ''} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                      {EXPENSE_CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label className="field-label">Payment Method</label>
                    <select className="select" value={form.payment_method || ''} onChange={(e) => setForm({ ...form, payment_method: e.target.value })}>
                      {PAYMENT_METHODS.map((m) => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="form-grid-2">
                  <div className="field">
                    <label className="field-label">Amount (₹) *</label>
                    <div className="input-group">
                      <span className="input-prefix">₹</span>
                      <input
                        type="number"
                        min="1"
                        className={`input ${errors.amount ? 'input-invalid' : ''}`}
                        value={form.amount || ''}
                        onChange={(e) => setForm({ ...form, amount: e.target.value })}
                      />
                    </div>
                    {errors.amount && <span className="field-error">{errors.amount}</span>}
                  </div>
                  <div className="field">
                    <label className="field-label">Date *</label>
                    <input
                      type="date"
                      className={`input ${errors.entry_date ? 'input-invalid' : ''}`}
                      value={form.entry_date || ''}
                      onChange={(e) => setForm({ ...form, entry_date: e.target.value })}
                    />
                    {errors.entry_date && <span className="field-error">{errors.entry_date}</span>}
                  </div>
                </div>
                <div className="field">
                  <label className="field-label">Description</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g., Groceries, House rent, Electricity bill"
                    value={form.description || ''}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                  />
                </div>
              </>
            )}

            <div className="confirm-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Saving...' : editingRow ? 'Update' : 'Save'}
              </button>
            </div>
          </form>
        </Modal>

        <ConfirmDialog
          open={Boolean(deleteTarget)}
          title="Delete Record"
          message="Are you sure you want to delete this entry? This action cannot be undone."
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleting}
        />
      </div>
    </div>
  );
}

export default IncomeExpensesPage;
