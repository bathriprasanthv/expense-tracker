import React, { useState, useEffect, useCallback } from 'react';
import { insuranceApi, loansApi } from '../../api/financialApi';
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

const POLICY_TYPES = ['Health Insurance', 'Term Insurance', 'Life Insurance', 'Vehicle Insurance', 'Other Insurance'];
const POLICY_STATUSES = ['Active', 'Pending Renewal', 'Expired'];
const FREQUENCIES = ['Monthly', 'Quarterly', 'Yearly'];

const LOAN_TYPES = ['Personal Loan', 'Home Loan', 'Vehicle Loan', 'Education Loan', 'Credit Card Dues', 'Other Loan'];

function InsuranceLoansPage() {
  const { isAuthenticated, refreshAnalytics, showToast } = useApp();
  const [tab, setTab] = useState('insurance');
  const [policies, setPolicies] = useState([]);
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingRow, setEditingRow] = useState(null);
  const [form, setForm] = useState({});
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('All');
  const [sortBy, setSortBy] = useState('amount_desc');

  const loadData = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const [insRes, loanRes] = await Promise.all([insuranceApi.list(), loansApi.list()]);
      setPolicies(insRes.data || []);
      setLoans(loanRes.data || []);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load insurance & loans', 'error');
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
    if (tab === 'insurance') {
      setForm({
        policy_type: 'Health Insurance',
        provider: '',
        policy_name: '',
        policy_amount: '',
        premium_amount: '',
        premium_frequency: 'Yearly',
        renewal_date: '',
        policy_status: 'Active',
        notes: '',
      });
    } else {
      setForm({
        loan_type: 'Home Loan',
        lender: '',
        principal_amount: '',
        outstanding_balance: '',
        monthly_emi: '',
        interest_rate: '',
        start_date: '',
        end_date: '',
        notes: '',
      });
    }
    setModalOpen(true);
  };

  const openEdit = (row) => {
    setEditingRow(row);
    setErrors({});
    if (tab === 'insurance') {
      setForm({
        policy_type: row.policy_type,
        provider: row.provider || '',
        policy_name: row.policy_name,
        policy_amount: String(row.policy_amount),
        premium_amount: String(row.premium_amount),
        premium_frequency: row.premium_frequency || 'Yearly',
        renewal_date: row.renewal_date ? toInputDate(row.renewal_date) : '',
        policy_status: row.policy_status || 'Active',
        notes: row.notes || '',
      });
    } else {
      setForm({
        loan_type: row.loan_type,
        lender: row.lender || '',
        principal_amount: row.principal_amount ? String(row.principal_amount) : '',
        outstanding_balance: String(row.outstanding_balance),
        monthly_emi: String(row.monthly_emi),
        interest_rate: row.interest_rate !== null && row.interest_rate !== undefined ? String(row.interest_rate) : '',
        start_date: row.start_date ? toInputDate(row.start_date) : '',
        end_date: row.end_date ? toInputDate(row.end_date) : '',
        notes: row.notes || '',
      });
    }
    setModalOpen(true);
  };

  const validate = () => {
    const errs = {};
    if (tab === 'insurance') {
      if (!form.policy_name?.trim()) errs.policy_name = 'Policy name is required';
      if (form.policy_amount === '' || Number(form.policy_amount) < 0) errs.policy_amount = 'Enter valid cover amount';
      if (form.premium_amount === '' || Number(form.premium_amount) < 0) errs.premium_amount = 'Enter valid premium';
    } else {
      if (form.outstanding_balance === '' || Number(form.outstanding_balance) < 0) errs.outstanding_balance = 'Enter valid balance';
      if (form.monthly_emi === '' || Number(form.monthly_emi) < 0) errs.monthly_emi = 'Enter valid EMI';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    const api = tab === 'insurance' ? insuranceApi : loansApi;
    const payload =
      tab === 'insurance'
        ? {
            ...form,
            policy_amount: Number(form.policy_amount),
            premium_amount: Number(form.premium_amount),
            renewal_date: form.renewal_date || null,
          }
        : {
            ...form,
            principal_amount: form.principal_amount ? Number(form.principal_amount) : 0,
            outstanding_balance: Number(form.outstanding_balance),
            monthly_emi: Number(form.monthly_emi),
            interest_rate: form.interest_rate !== '' ? Number(form.interest_rate) : null,
            start_date: form.start_date || null,
          };

    try {
      if (editingRow) {
        await api.update(editingRow.id, payload);
        showToast(`${tab === 'insurance' ? 'Policy' : 'Loan'} updated`);
      } else {
        await api.create(payload);
        showToast(`${tab === 'insurance' ? 'Policy' : 'Loan'} added`);
      }
      setModalOpen(false);
      await loadData();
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
    const api = tab === 'insurance' ? insuranceApi : loansApi;
    try {
      await api.remove(deleteTarget.id);
      showToast('Record deleted');
      setDeleteTarget(null);
      await loadData();
      refreshAnalytics();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const totalCover = policies.filter((p) => p.policy_status === 'Active').reduce((s, p) => s + (Number(p.policy_amount) || 0), 0);
  const totalDebt = loans.reduce((s, l) => s + (Number(l.outstanding_balance) || 0), 0);
  const totalEmi = loans.reduce((s, l) => s + (Number(l.monthly_emi) || 0), 0);

  const insuranceCols = [
    { key: 'policy_name', label: 'Policy Name', render: (r) => <strong>{r.policy_name}</strong> },
    { key: 'policy_type', label: 'Type' },
    { key: 'provider', label: 'Provider', render: (r) => r.provider || '—' },
    { key: 'policy_amount', label: 'Cover Amount', align: 'right', render: (r) => <strong>{formatINR(r.policy_amount)}</strong> },
    {
      key: 'premium_amount',
      label: 'Premium',
      align: 'right',
      render: (r) => `${formatINR(r.premium_amount)} / ${r.premium_frequency}`,
    },
    { key: 'renewal_date', label: 'Renewal', render: (r) => formatDate(r.renewal_date) },
    {
      key: 'policy_status',
      label: 'Status',
      render: (r) => (
        <span className={`risk-badge ${r.policy_status === 'Active' ? 'risk-low' : r.policy_status === 'Pending Renewal' ? 'risk-medium' : 'risk-high'}`}>
          {r.policy_status}
        </span>
      ),
    },
  ];

  const loanCols = [
    { key: 'loan_type', label: 'Loan Type', render: (r) => <strong>{r.loan_type}</strong> },
    { key: 'lender', label: 'Lender', render: (r) => r.lender || '—' },
    { key: 'outstanding_balance', label: 'Outstanding', align: 'right', render: (r) => <strong className="text-danger">{formatINR(r.outstanding_balance)}</strong> },
    { key: 'monthly_emi', label: 'Monthly EMI', align: 'right', render: (r) => formatINR(r.monthly_emi) },
    { key: 'interest_rate', label: 'Interest Rate', align: 'right', render: (r) => (r.interest_rate !== null ? `${r.interest_rate}%` : '—') },
    { key: 'start_date', label: 'Started', render: (r) => formatDate(r.start_date) },
    { key: 'end_date', label: 'End Date', render: (r) => formatDate(r.end_date) },
  ];

  const q = search.trim().toLowerCase();
  const filteredPolicies = policies
    .filter((p) => {
      if (filterType !== 'All' && p.policy_type !== filterType) return false;
      if (!q) return true;
      return [p.policy_name, p.policy_type, p.provider, p.policy_status]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    })
    .sort((a, b) => {
      if (sortBy === 'amount_asc') return Number(a.policy_amount) - Number(b.policy_amount);
      if (sortBy === 'name_asc') return String(a.policy_name).localeCompare(String(b.policy_name));
      return Number(b.policy_amount) - Number(a.policy_amount);
    });

  const filteredLoans = loans
    .filter((l) => {
      if (filterType !== 'All' && l.loan_type !== filterType) return false;
      if (!q) return true;
      return [l.loan_type, l.lender, l.notes]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    })
    .sort((a, b) => {
      if (sortBy === 'amount_asc') return Number(a.outstanding_balance) - Number(b.outstanding_balance);
      if (sortBy === 'name_asc') return String(a.lender || a.loan_type).localeCompare(String(b.lender || b.loan_type));
      return Number(b.outstanding_balance) - Number(a.outstanding_balance);
    });

  return (
    <div className="page">
      <div className="container stack">
        <div className="page-header">
          <div>
            <h1 className="page-title">Insurance & Loans</h1>
            <p className="page-subtitle">Manage your protection policies alongside loans, credit card dues, and EMIs.</p>
          </div>
          {isAuthenticated && (
            <button type="button" className="btn btn-primary" onClick={openAdd}>
              + Add {tab === 'insurance' ? 'Policy' : 'Loan / Liability'}
            </button>
          )}
        </div>

        {!isAuthenticated ? (
          <AuthPromptBanner title="Sign in to manage insurance policies and liabilities" />
        ) : (
          <>
            <div className="grid-3">
              <MetricCard title="Active Insurance Cover" value={formatINR(totalCover)} subtitle={`${policies.length} policies tracked`} tone="positive" />
              <MetricCard title="Total Outstanding Debt" value={formatINR(totalDebt)} subtitle={`${loans.length} active liabilities`} tone={totalDebt > 0 ? 'warning' : 'positive'} />
              <MetricCard title="Total Monthly EMIs" value={formatINR(totalEmi)} subtitle="Monthly debt commitment" tone="neutral" />
            </div>

            <div className="card card-pad">
              <div className="section-toolbar">
                <div className="dash-filter-pills">
                  <button
                    type="button"
                    className={`filter-pill ${tab === 'insurance' ? 'is-active' : ''}`}
                    onClick={() => { setTab('insurance'); setFilterType('All'); setSearch(''); }}
                  >
                    Insurance Policies ({policies.length})
                  </button>
                  <button
                    type="button"
                    className={`filter-pill ${tab === 'loans' ? 'is-active' : ''}`}
                    onClick={() => { setTab('loans'); setFilterType('All'); setSearch(''); }}
                  >
                    Loans & Liabilities ({loans.length})
                  </button>
                </div>
              </div>

              <TableToolbar
                search={search}
                onSearchChange={setSearch}
                searchPlaceholder={tab === 'insurance' ? 'Search policy name, provider, status...' : 'Search loan type, lender, notes...'}
                filterValue={filterType}
                onFilterChange={setFilterType}
                filterOptions={tab === 'insurance' ? POLICY_TYPES : LOAN_TYPES}
                filterLabel={tab === 'insurance' ? 'All Policy Types' : 'All Loan Types'}
                sortValue={sortBy}
                onSortChange={setSortBy}
                sortOptions={[
                  { value: 'amount_desc', label: tab === 'insurance' ? 'Highest Cover' : 'Highest Balance' },
                  { value: 'amount_asc', label: tab === 'insurance' ? 'Lowest Cover' : 'Lowest Balance' },
                  { value: 'name_asc', label: 'Name (A–Z)' },
                ]}
              />

              {loading ? (
                <LoadingSpinner />
              ) : tab === 'insurance' ? (
                <DataTable
                  columns={insuranceCols}
                  rows={filteredPolicies}
                  emptyTitle="No insurance policies recorded"
                  emptyDesc="Add your health, term, or life insurance policies to include coverage in your Financial Health Score."
                  onEdit={openEdit}
                  onDelete={(row) => setDeleteTarget(row)}
                />
              ) : (
                <DataTable
                  columns={loanCols}
                  rows={filteredLoans}
                  emptyTitle="No loans or liabilities recorded"
                  emptyDesc="Add home, vehicle, personal, education loans or credit card dues to track net worth accurately."
                  onEdit={openEdit}
                  onDelete={(row) => setDeleteTarget(row)}
                />
              )}
            </div>
          </>
        )}

        <Modal
          open={modalOpen}
          title={`${editingRow ? 'Edit' : 'Add'} ${tab === 'insurance' ? 'Insurance Policy' : 'Loan / Liability'}`}
          onClose={() => setModalOpen(false)}
        >
          <form onSubmit={handleSubmit} noValidate>
            {tab === 'insurance' ? (
              <>
                <div className="form-grid-2">
                  <div className="field">
                    <label className="field-label">Policy Type</label>
                    <select className="select" value={form.policy_type || ''} onChange={(e) => setForm({ ...form, policy_type: e.target.value })}>
                      {POLICY_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div className="field">
                    <label className="field-label">Status</label>
                    <select className="select" value={form.policy_status || 'Active'} onChange={(e) => setForm({ ...form, policy_status: e.target.value })}>
                      {POLICY_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-grid-2">
                  <div className="field">
                    <label className="field-label">Policy Name *</label>
                    <input
                      type="text"
                      className={`input ${errors.policy_name ? 'input-invalid' : ''}`}
                      placeholder="e.g., Family Floater Health Plan"
                      value={form.policy_name || ''}
                      onChange={(e) => setForm({ ...form, policy_name: e.target.value })}
                    />
                    {errors.policy_name && <span className="field-error">{errors.policy_name}</span>}
                  </div>
                  <div className="field">
                    <label className="field-label">Provider</label>
                    <input
                      type="text"
                      className="input"
                      placeholder="e.g., HDFC ERGO, LIC"
                      value={form.provider || ''}
                      onChange={(e) => setForm({ ...form, provider: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-grid-2">
                  <div className="field">
                    <label className="field-label">Coverage / Policy Amount (₹) *</label>
                    <input
                      type="number"
                      min="0"
                      className={`input ${errors.policy_amount ? 'input-invalid' : ''}`}
                      value={form.policy_amount || ''}
                      onChange={(e) => setForm({ ...form, policy_amount: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label className="field-label">Premium Amount (₹) *</label>
                    <input
                      type="number"
                      min="0"
                      className={`input ${errors.premium_amount ? 'input-invalid' : ''}`}
                      value={form.premium_amount || ''}
                      onChange={(e) => setForm({ ...form, premium_amount: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-grid-2">
                  <div className="field">
                    <label className="field-label">Frequency</label>
                    <select className="select" value={form.premium_frequency || 'Yearly'} onChange={(e) => setForm({ ...form, premium_frequency: e.target.value })}>
                      {FREQUENCIES.map((f) => <option key={f} value={f}>{f}</option>)}
                    </select>
                  </div>
                  <div className="field">
                    <label className="field-label">Renewal Date</label>
                    <input type="date" className="input" value={form.renewal_date || ''} onChange={(e) => setForm({ ...form, renewal_date: e.target.value })} />
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="form-grid-2">
                  <div className="field">
                    <label className="field-label">Loan Type</label>
                    <select className="select" value={form.loan_type || ''} onChange={(e) => setForm({ ...form, loan_type: e.target.value })}>
                      {LOAN_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div className="field">
                    <label className="field-label">Lender</label>
                    <input
                      type="text"
                      className="input"
                      placeholder="e.g., SBI, ICICI Bank"
                      value={form.lender || ''}
                      onChange={(e) => setForm({ ...form, lender: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-grid-2">
                  <div className="field">
                    <label className="field-label">Outstanding Balance (₹) *</label>
                    <input
                      type="number"
                      min="0"
                      className={`input ${errors.outstanding_balance ? 'input-invalid' : ''}`}
                      value={form.outstanding_balance || ''}
                      onChange={(e) => setForm({ ...form, outstanding_balance: e.target.value })}
                    />
                    {errors.outstanding_balance && <span className="field-error">{errors.outstanding_balance}</span>}
                  </div>
                  <div className="field">
                    <label className="field-label">Monthly EMI (₹) *</label>
                    <input
                      type="number"
                      min="0"
                      className={`input ${errors.monthly_emi ? 'input-invalid' : ''}`}
                      value={form.monthly_emi || ''}
                      onChange={(e) => setForm({ ...form, monthly_emi: e.target.value })}
                    />
                    {errors.monthly_emi && <span className="field-error">{errors.monthly_emi}</span>}
                  </div>
                </div>
                <div className="form-grid-2">
                  <div className="field">
                    <label className="field-label">Original / Principal Amount (₹)</label>
                    <input
                      type="number"
                      min="0"
                      className="input"
                      value={form.principal_amount || ''}
                      onChange={(e) => setForm({ ...form, principal_amount: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label className="field-label">Interest Rate (% p.a., optional)</label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      className="input"
                      value={form.interest_rate || ''}
                      onChange={(e) => setForm({ ...form, interest_rate: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-grid-2">
                  <div className="field">
                    <label className="field-label">Start Date</label>
                    <input type="date" className="input" value={form.start_date || ''} onChange={(e) => setForm({ ...form, start_date: e.target.value })} />
                  </div>
                  <div className="field">
                    <label className="field-label">End Date</label>
                    <input type="date" className="input" value={form.end_date || ''} onChange={(e) => setForm({ ...form, end_date: e.target.value })} />
                  </div>
                </div>
              </>
            )}

            <div className="field">
              <label className="field-label">Notes</label>
              <input type="text" className="input" value={form.notes || ''} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </div>

            <div className="confirm-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Saving...' : editingRow ? 'Update' : 'Save'}
              </button>
            </div>
          </form>
        </Modal>

        <ConfirmDialog
          open={Boolean(deleteTarget)}
          title="Delete Record"
          message="Are you sure you want to delete this record?"
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleting}
        />
      </div>
    </div>
  );
}

export default InsuranceLoansPage;
