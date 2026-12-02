import React, { useState, useEffect, useCallback } from 'react';
import { assetsApi } from '../../api/financialApi';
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
import './AssetsPage.css';

const PHYSICAL_CATEGORIES = ['Gold', 'Silver', 'Land', 'House/Property', 'Vehicles', 'Other Physical Assets'];
const FINANCIAL_CATEGORIES = ['Fixed Deposits', 'Recurring Deposits', 'Mutual Funds', 'Stocks', 'Bonds', 'Bank Deposits', 'Other Investments'];

const EMPTY_FORM = {
  asset_class: 'Physical',
  category: 'Gold',
  name: '',
  current_value: '',
  purchase_value: '',
  purchase_date: '',
  notes: '',
};

function AssetsPage() {
  const { isAuthenticated, refreshAnalytics, showToast } = useApp();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterClass, setFilterClass] = useState('All');
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [sortBy, setSortBy] = useState('value_desc');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadAssets = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const res = await assetsApi.list();
      setItems(res.data || []);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load assets', 'error');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, showToast]);

  useEffect(() => {
    loadAssets();
  }, [loadAssets]);

  const openAdd = () => {
    setEditingItem(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (row) => {
    setEditingItem(row);
    setForm({
      asset_class: row.asset_class,
      category: row.category,
      name: row.name,
      current_value: String(row.current_value ?? ''),
      purchase_value: row.purchase_value !== null && row.purchase_value !== undefined ? String(row.purchase_value) : '',
      purchase_date: row.purchase_date ? toInputDate(row.purchase_date) : '',
      notes: row.notes || '',
    });
    setErrors({});
    setModalOpen(true);
  };

  const handleClassChange = (assetClass) => {
    const cats = assetClass === 'Physical' ? PHYSICAL_CATEGORIES : FINANCIAL_CATEGORIES;
    setForm((prev) => ({
      ...prev,
      asset_class: assetClass,
      category: cats.includes(prev.category) ? prev.category : cats[0],
    }));
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Asset name is required';
    const cur = Number(form.current_value);
    if (form.current_value === '' || isNaN(cur) || cur < 0) {
      errs.current_value = 'Enter a valid non-negative current value';
    }
    if (form.purchase_value !== '' && (isNaN(Number(form.purchase_value)) || Number(form.purchase_value) < 0)) {
      errs.purchase_value = 'Purchase value must be non-negative';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    const payload = {
      ...form,
      current_value: Number(form.current_value),
      purchase_value: form.purchase_value === '' ? null : Number(form.purchase_value),
      purchase_date: form.purchase_date || null,
    };
    try {
      if (editingItem) {
        await assetsApi.update(editingItem.id, payload);
        showToast('Asset updated successfully');
      } else {
        await assetsApi.create(payload);
        showToast('Asset added successfully');
      }
      setModalOpen(false);
      await loadAssets();
      refreshAnalytics();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save asset', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await assetsApi.remove(deleteTarget.id);
      showToast('Asset deleted');
      setDeleteTarget(null);
      await loadAssets();
      refreshAnalytics();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete asset', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const allCategories = Array.from(new Set([...PHYSICAL_CATEGORIES, ...FINANCIAL_CATEGORIES]));
  const q = search.trim().toLowerCase();
  const filtered = items
    .filter((i) => {
      if (filterClass !== 'All' && i.asset_class !== filterClass) return false;
      if (filterCategory !== 'All' && i.category !== filterCategory) return false;
      if (!q) return true;
      return [i.name, i.category, i.asset_class, i.notes]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    })
    .sort((a, b) => {
      if (sortBy === 'value_asc') return Number(a.current_value) - Number(b.current_value);
      if (sortBy === 'name_asc') return String(a.name).localeCompare(String(b.name));
      if (sortBy === 'updated_desc') return String(b.last_updated || '').localeCompare(String(a.last_updated || ''));
      return Number(b.current_value) - Number(a.current_value);
    });
  const totalValue = items.reduce((s, a) => s + (Number(a.current_value) || 0), 0);
  const physicalTotal = items.filter((a) => a.asset_class === 'Physical').reduce((s, a) => s + (Number(a.current_value) || 0), 0);
  const financialTotal = items.filter((a) => a.asset_class === 'Financial').reduce((s, a) => s + (Number(a.current_value) || 0), 0);

  const columns = [
    { key: 'name', label: 'Asset Name', render: (r) => <strong>{r.name}</strong> },
    {
      key: 'asset_class',
      label: 'Class',
      render: (r) => <span className={`badge ${r.asset_class === 'Financial' ? 'badge-blue' : 'badge-gray'}`}>{r.asset_class}</span>,
    },
    { key: 'category', label: 'Category' },
    { key: 'current_value', label: 'Current Value', align: 'right', render: (r) => <strong>{formatINR(r.current_value)}</strong> },
    {
      key: 'purchase_value',
      label: 'Purchase Value',
      align: 'right',
      render: (r) => (r.purchase_value !== null && r.purchase_value !== undefined ? formatINR(r.purchase_value) : '—'),
    },
    { key: 'purchase_date', label: 'Purchased', render: (r) => formatDate(r.purchase_date) },
    { key: 'last_updated', label: 'Updated', render: (r) => formatDate(r.last_updated) },
  ];

  const categoryOptions = form.asset_class === 'Physical' ? PHYSICAL_CATEGORIES : FINANCIAL_CATEGORIES;

  return (
    <div className="page">
      <div className="container stack">
        <div className="page-header">
          <div>
            <h1 className="page-title">My Assets</h1>
            <p className="page-subtitle">
              Track physical and financial assets with separate purchase and current estimated values.
            </p>
          </div>
          {isAuthenticated && (
            <button type="button" className="btn btn-primary" onClick={openAdd}>
              + Add Asset
            </button>
          )}
        </div>

        {!isAuthenticated ? (
          <AuthPromptBanner title="Sign in to manage your physical and financial assets" />
        ) : (
          <>
            <div className="grid-3">
              <MetricCard title="Total Asset Value" value={formatINR(totalValue)} subtitle={`${items.length} tracked assets`} tone="info" />
              <MetricCard title="Physical Assets" value={formatINR(physicalTotal)} subtitle="Gold, silver, land, house, vehicles" tone="neutral" />
              <MetricCard title="Financial Assets" value={formatINR(financialTotal)} subtitle="Deposits, mutual funds, stocks, bonds" tone="positive" />
            </div>

            <div className="card card-pad">
              <div className="section-toolbar">
                <div className="dash-filter-pills">
                  {['All', 'Physical', 'Financial'].map((cls) => (
                    <button
                      key={cls}
                      type="button"
                      className={`filter-pill ${filterClass === cls ? 'is-active' : ''}`}
                      onClick={() => setFilterClass(cls)}
                    >
                      {cls}
                    </button>
                  ))}
                </div>
              </div>

              <TableToolbar
                search={search}
                onSearchChange={setSearch}
                searchPlaceholder="Search asset name, category, or notes..."
                filterValue={filterCategory}
                onFilterChange={setFilterCategory}
                filterOptions={allCategories}
                filterLabel="All Categories"
                sortValue={sortBy}
                onSortChange={setSortBy}
                sortOptions={[
                  { value: 'value_desc', label: 'Highest Value' },
                  { value: 'value_asc', label: 'Lowest Value' },
                  { value: 'name_asc', label: 'Name (A–Z)' },
                  { value: 'updated_desc', label: 'Recently Updated' },
                ]}
              />

              {loading ? (
                <LoadingSpinner />
              ) : (
                <DataTable
                  columns={columns}
                  rows={filtered}
                  emptyTitle="No assets recorded yet"
                  emptyDesc="Click '+ Add Asset' to record your gold, property, bank deposits, or investments."
                  onEdit={openEdit}
                  onDelete={(row) => setDeleteTarget(row)}
                />
              )}
            </div>
          </>
        )}

        <Modal open={modalOpen} title={editingItem ? 'Edit Asset' : 'Add New Asset'} onClose={() => setModalOpen(false)}>
          <form onSubmit={handleSubmit} noValidate>
            <div className="form-grid-2">
              <div className="field">
                <label className="field-label">Asset Class</label>
                <select className="select" value={form.asset_class} onChange={(e) => handleClassChange(e.target.value)}>
                  <option value="Physical">Physical Asset</option>
                  <option value="Financial">Financial Asset</option>
                </select>
              </div>
              <div className="field">
                <label className="field-label">Category</label>
                <select className="select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {categoryOptions.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="field">
              <label className="field-label">Asset Name *</label>
              <input
                type="text"
                className={`input ${errors.name ? 'input-invalid' : ''}`}
                placeholder="e.g., 24K Gold Coins, Nifty 50 Index Fund, Residential Plot"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              {errors.name && <span className="field-error">{errors.name}</span>}
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label className="field-label">Current Estimated Value (₹) *</label>
                <div className="input-group">
                  <span className="input-prefix">₹</span>
                  <input
                    type="number"
                    min="0"
                    className={`input ${errors.current_value ? 'input-invalid' : ''}`}
                    value={form.current_value}
                    onChange={(e) => setForm({ ...form, current_value: e.target.value })}
                  />
                </div>
                {errors.current_value && <span className="field-error">{errors.current_value}</span>}
              </div>

              <div className="field">
                <label className="field-label">Purchase Value (₹, optional)</label>
                <div className="input-group">
                  <span className="input-prefix">₹</span>
                  <input
                    type="number"
                    min="0"
                    className={`input ${errors.purchase_value ? 'input-invalid' : ''}`}
                    placeholder="Leave blank if unknown"
                    value={form.purchase_value}
                    onChange={(e) => setForm({ ...form, purchase_value: e.target.value })}
                  />
                </div>
                {errors.purchase_value && <span className="field-error">{errors.purchase_value}</span>}
              </div>
            </div>

            <div className="field">
              <label className="field-label">Purchase Date (optional)</label>
              <input
                type="date"
                className="input"
                value={form.purchase_date}
                onChange={(e) => setForm({ ...form, purchase_date: e.target.value })}
              />
            </div>

            <div className="field">
              <label className="field-label">Notes</label>
              <textarea
                rows="2"
                className="textarea"
                placeholder="Optional valuation notes, folio number, or location"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>

            <div className="confirm-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Saving...' : editingItem ? 'Update Asset' : 'Save Asset'}
              </button>
            </div>
          </form>
        </Modal>

        <ConfirmDialog
          open={Boolean(deleteTarget)}
          title="Delete Asset"
          message={`Are you sure you want to delete "${deleteTarget?.name}"? This cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleting}
        />
      </div>
    </div>
  );
}

export default AssetsPage;
