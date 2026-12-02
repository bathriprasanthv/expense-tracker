import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { updateProfile, changePassword, incomeApi, expensesApi, assetsApi } from '../../api/financialApi';
import { exportToCSV } from '../../utils/formatters';
import { AuthPromptBanner } from '../../components/UI/UIComponents';

function ProfilePage() {
  const { user, setUser, isAuthenticated, logout, refreshAnalytics, showToast } = useApp();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    phone: '',
    occupation: '',
    risk_preference: 'Moderate',
    investment_horizon: 'Long-term (5+ yrs)',
    monthly_budget_target: '',
    emergency_fund_months: 6,
  });
  const [saving, setSaving] = useState(false);

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [pwSaving, setPwSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        phone: user.phone || '',
        occupation: user.occupation || '',
        risk_preference: user.risk_preference || 'Moderate',
        investment_horizon: user.investment_horizon || 'Long-term (5+ yrs)',
        monthly_budget_target: user.monthly_budget_target ? String(user.monthly_budget_target) : '',
        emergency_fund_months: user.emergency_fund_months || 6,
      });
    }
  }, [user]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      showToast('Full name is required', 'error');
      return;
    }
    setSaving(true);
    try {
      const res = await updateProfile({
        ...form,
        monthly_budget_target: form.monthly_budget_target ? Number(form.monthly_budget_target) : 0,
        emergency_fund_months: Number(form.emergency_fund_months) || 6,
      });
      if (res.success && res.user) {
        setUser(res.user);
        showToast('Profile and financial preferences updated');
        refreshAnalytics();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword.length < 6) {
      showToast('New password must be at least 6 characters', 'error');
      return;
    }
    setPwSaving(true);
    try {
      await changePassword(pwForm);
      setPwForm({ currentPassword: '', newPassword: '' });
      showToast('Password updated successfully');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update password', 'error');
    } finally {
      setPwSaving(false);
    }
  };

  const handleExportAllData = async () => {
    try {
      const [inc, exp, ast] = await Promise.all([incomeApi.list(), expensesApi.list(), assetsApi.list()]);
      const combined = [
        ...(inc.data || []).map((r) => ({ module: 'Income', date: r.entry_date, title: r.source_type, amount: r.amount })),
        ...(exp.data || []).map((r) => ({ module: 'Expense', date: r.entry_date, title: r.category, amount: r.amount })),
        ...(ast.data || []).map((r) => ({ module: 'Asset', date: r.purchase_date || '', title: r.name, amount: r.current_value })),
      ];
      if (!combined.length) {
        showToast('No records to export yet', 'info');
        return;
      }
      exportToCSV('my-financial-backup.csv', combined);
      showToast('Financial data backup downloaded');
    } catch {
      showToast('Failed to export data', 'error');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="page">
      <div className="container stack">
        <div className="page-header">
          <div>
            <h1 className="page-title">Profile & Settings</h1>
            <p className="page-subtitle">Manage your account details, investment preferences, and data controls.</p>
          </div>
          {isAuthenticated && (
            <button type="button" className="btn btn-danger btn-sm" onClick={handleLogout}>
              Sign Out
            </button>
          )}
        </div>

        {!isAuthenticated ? (
          <AuthPromptBanner title="Sign in to view and manage your profile" />
        ) : (
          <div className="grid-2">
            <form className="card card-pad" onSubmit={handleSaveProfile}>
              <h2 className="section-title mb-4">Personal & Financial Preferences</h2>

              <div className="field">
                <label className="field-label">Full Name</label>
                <input
                  type="text"
                  className="input"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>

              <div className="field">
                <label className="field-label">Email Address</label>
                <input type="email" className="input" value={user?.email || ''} disabled />
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label className="field-label">Phone (optional)</label>
                  <input
                    type="text"
                    className="input"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label className="field-label">Occupation (optional)</label>
                  <input
                    type="text"
                    className="input"
                    value={form.occupation}
                    onChange={(e) => setForm({ ...form, occupation: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label className="field-label">Risk Preference</label>
                  <select
                    className="select"
                    value={form.risk_preference}
                    onChange={(e) => setForm({ ...form, risk_preference: e.target.value })}
                  >
                    <option value="Conservative">Conservative</option>
                    <option value="Moderate">Moderate</option>
                    <option value="Aggressive">Aggressive</option>
                  </select>
                </div>
                <div className="field">
                  <label className="field-label">Investment Horizon</label>
                  <select
                    className="select"
                    value={form.investment_horizon}
                    onChange={(e) => setForm({ ...form, investment_horizon: e.target.value })}
                  >
                    <option value="Short-term (< 2 yrs)">Short-term (&lt; 2 yrs)</option>
                    <option value="Medium-term (2-5 yrs)">Medium-term (2–5 yrs)</option>
                    <option value="Long-term (5+ yrs)">Long-term (5+ yrs)</option>
                  </select>
                </div>
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label className="field-label">Monthly Expense Budget Target (₹)</label>
                  <input
                    type="number"
                    min="0"
                    className="input"
                    value={form.monthly_budget_target}
                    onChange={(e) => setForm({ ...form, monthly_budget_target: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label className="field-label">Emergency Fund Target (Months)</label>
                  <input
                    type="number"
                    min="1"
                    max="36"
                    className="input"
                    value={form.emergency_fund_months}
                    onChange={(e) => setForm({ ...form, emergency_fund_months: e.target.value })}
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save Preferences'}
              </button>
            </form>

            <div className="stack">
              <form className="card card-pad" onSubmit={handlePasswordChange}>
                <h2 className="section-title mb-4">Security & Password</h2>
                <div className="field">
                  <label className="field-label">Current Password</label>
                  <input
                    type="password"
                    className="input"
                    value={pwForm.currentPassword}
                    onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label className="field-label">New Password</label>
                  <input
                    type="password"
                    className="input"
                    placeholder="At least 6 characters"
                    value={pwForm.newPassword}
                    onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                  />
                </div>
                <button type="submit" className="btn btn-secondary" disabled={pwSaving}>
                  {pwSaving ? 'Updating...' : 'Update Password'}
                </button>
              </form>

              <div className="card card-pad">
                <h2 className="section-title mb-2">Data Management</h2>
                <p className="field-hint mb-4">
                  Download a CSV backup of your income, expenses, and assets stored in TiDB Cloud.
                </p>
                <button type="button" className="btn btn-outline" onClick={handleExportAllData}>
                  Download CSV Backup
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ProfilePage;
