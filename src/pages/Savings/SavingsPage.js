import React, { useState, useEffect, useCallback } from 'react';
import { savingsApi } from '../../api/financialApi';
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

const SAVINGS_CATEGORIES = [
  'Monthly Savings',
  'Bank Savings',
  'Savings Account Balance',
  'Emergency Fund',
  'Other Savings',
];

const EMPTY_FORM = {
  category: 'Emergency Fund',
  title: '',
  amount: '',
  target_amount: '',
  entry_date: toInputDate(new Date()),
  notes: '',
};

function SavingsPage() {
  const { isAuthenticated, refreshAnalytics, showToast } = useApp();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('All');
  const [sortBy, setSortBy] = useState('date_desc');

  const loadSavings = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const res = await savingsApi.list();
      setItems(res.data || []);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load savings', 'error');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, showToast]);

  useEffect(() => {
    loadSavings();
  }, [loadSavings]);

  const openAdd = () => {
    setEditingItem(null);
    setForm({ ...EMPTY_FORM, entry_date: toInputDate(new Date()) });
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (row) => {
    setEditingItem(row);
    setForm({
      category: row.category,
      title: row.title,
      amount: String(row.amount),
      target_amount: row.target_amount ? String(row.target_amount) : '',
      entry_date: toInputDate(row.entry_date),
      notes: row.notes || '',
    });
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const errs = {};
    if (!form.title.trim()) errs.title = 'Title is required';
    if (form.amount === '' || isNaN(Number(form.amount)) || Number(form.amount) < 0) {
      errs.amount = 'Enter a valid non-negative amount';
    }
    if (!form.entry_date) errs.entry_date = 'Date is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    const payload = {
      ...form,
      amount: Number(form.amount),
      target_amount: form.target_amount ? Number(form.target_amount) : 0,
    };
    try {
      if (editingItem) {
        await savingsApi.update(editingItem.id, payload);
        showToast('Savings entry updated');
      } else {
        await savingsApi.create(payload);
        showToast('Savings entry added');
      }
      setModalOpen(false);
      await loadSavings();
      refreshAnalytics();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await savingsApi.remove(deleteTarget.id);
      showToast('Savings entry deleted');
      setDeleteTarget(null);
      await loadSavings();
      refreshAnalytics();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const totalSaved = items.reduce((s, r) => s + (Number(r.amount) || 0), 0);
  const emergencyFund = items.filter((r) => r.category === 'Emergency Fund').reduce((s, r) => s + (Number(r.amount) || 0), 0);
  const bankBalances = items
    .filter((r) => r.category === 'Bank Savings' || r.category === 'Savings Account Balance')
    .reduce((s, r) => s + (Number(r.amount) || 0), 0);

  const columns = [
    { key: 'entry_date', label: 'Date', render: (r) => formatDate(r.entry_date) },
    { key: 'title', label: 'Account / Goal', render: (r) => <strong>{r.title}</strong> },
    { key: 'category', label: 'Category', render: (r) => <span className="badge badge-blue">{r.category}</span> },
    { key: 'amount', label: 'Amount', align: 'right', render: (r) => <strong className="text-success">{formatINR(r.amount)}</strong> },
    {
      key: 'target_amount',
      label: 'Target',
      align: 'right',
      render: (r) => (Number(r.target_amount) > 0 ? formatINR(r.target_amount) : '—'),
    },
    { key: 'notes', label: 'Notes', render: (r) => r.notes || '—' },
  ];

  return (
    <div className="page">
      <div className="container stack">
        <div className="page-header">
          <div>
            <h1 className="page-title">Savings & Emergency Fund</h1>
            <p className="page-subtitle">Track monthly savings, bank savings balances, and emergency reserves.</p>
          </div>
          {isAuthenticated && (
            <button type="button" className="btn btn-primary" onClick={openAdd}>
              + Add Savings
            </button>
          )}
        </div>

        {!isAuthenticated ? (
          <AuthPromptBanner title="Sign in to track your savings and emergency fund" />
        ) : (
          <>
            <div className="grid-3">
              <MetricCard title="Total Recorded Savings" value={formatINR(totalSaved)} subtitle={`${items.length} entries`} tone="positive" />
              <MetricCard title="Emergency Fund" value={formatINR(emergencyFund)} subtitle="Dedicated safety reserve" tone="info" />
              <MetricCard title="Bank & Account Savings" value={formatINR(bankBalances)} subtitle="Liquid bank balances" tone="neutral" />
            </div>

            <div className="card card-pad">
              <TableToolbar
                search={search}
                onSearchChange={setSearch}
                searchPlaceholder="Search savings title or notes..."
                filterValue={filterCat}
                onFilterChange={setFilterCat}
                filterOptions={SAVINGS_CATEGORIES}
                filterLabel="All Savings Categories"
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
              ) : (
                <DataTable
                  columns={columns}
                  rows={items
                    .filter((r) => {
                      if (filterCat !== 'All' && r.category !== filterCat) return false;
                      const q = search.trim().toLowerCase();
                      if (!q) return true;
                      return [r.title, r.category, r.notes].filter(Boolean).some((v) => String(v).toLowerCase().includes(q));
                    })
                    .sort((a, b) => {
                      if (sortBy === 'amount_desc') return Number(b.amount) - Number(a.amount);
                      if (sortBy === 'amount_asc') return Number(a.amount) - Number(b.amount);
                      if (sortBy === 'date_asc') return String(a.entry_date).localeCompare(String(b.entry_date));
                      return String(b.entry_date).localeCompare(String(a.entry_date));
                    })}
                  emptyTitle="No savings entries yet"
                  emptyDesc="Add your emergency fund, bank savings balance, or monthly savings goal."
                  onEdit={openEdit}
                  onDelete={(row) => setDeleteTarget(row)}
                />
              )}
            </div>
          </>
        )}

        <Modal open={modalOpen} title={editingItem ? 'Edit Savings' : 'Add Savings'} onClose={() => setModalOpen(false)}>
          <form onSubmit={handleSubmit} noValidate>
            <div className="form-grid-2">
              <div className="field">
                <label className="field-label">Category</label>
                <select className="select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {SAVINGS_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label className="field-label">Date *</label>
                <input
                  type="date"
                  className={`input ${errors.entry_date ? 'input-invalid' : ''}`}
                  value={form.entry_date}
                  onChange={(e) => setForm({ ...form, entry_date: e.target.value })}
                />
              </div>
            </div>

            <div className="field">
              <label className="field-label">Title / Account Name *</label>
              <input
                type="text"
                className={`input ${errors.title ? 'input-invalid' : ''}`}
                placeholder="e.g., HDFC Emergency Reserve, Monthly SIP Savings"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
              {errors.title && <span className="field-error">{errors.title}</span>}
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label className="field-label">Amount (₹) *</label>
                <div className="input-group">
                  <span className="input-prefix">₹</span>
                  <input
                    type="number"
                    min="0"
                    className={`input ${errors.amount ? 'input-invalid' : ''}`}
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  />
                </div>
                {errors.amount && <span className="field-error">{errors.amount}</span>}
              </div>
              <div className="field">
                <label className="field-label">Target Amount (₹, optional)</label>
                <div className="input-group">
                  <span className="input-prefix">₹</span>
                  <input
                    type="number"
                    min="0"
                    className="input"
                    value={form.target_amount}
                    onChange={(e) => setForm({ ...form, target_amount: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <div className="field">
              <label className="field-label">Notes</label>
              <input
                type="text"
                className="input"
                placeholder="Optional notes"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>

            <div className="confirm-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Saving...' : editingItem ? 'Update' : 'Save'}
              </button>
            </div>
          </form>
        </Modal>

        <ConfirmDialog
          open={Boolean(deleteTarget)}
          title="Delete Savings Entry"
          message={`Delete "${deleteTarget?.title}"?`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleting}
        />
      </div>
    </div>
  );
}

export default SavingsPage;
