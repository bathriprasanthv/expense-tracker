import React from 'react';
import { Link } from 'react-router-dom';
import './UIComponents.css';

export function MetricCard({ title, value, subtitle, badge, tone = 'neutral' }) {
  return (
    <div className={`metric-card card tone-${tone}`}>
      <div className="metric-card-top">
        <span className="metric-card-title">{title}</span>
        {badge && <span className={`metric-badge badge-${tone}`}>{badge}</span>}
      </div>
      <div className="metric-card-value">{value}</div>
      {subtitle && <div className="metric-card-sub">{subtitle}</div>}
    </div>
  );
}

export function EmptyState({ title, description, actionLabel, actionTo, onAction }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon" aria-hidden="true">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
          <rect x="3" y="4" width="18" height="16" rx="3" />
          <path d="M7 9h10M7 13h6" />
        </svg>
      </div>
      <h3 className="empty-state-title">{title}</h3>
      <p className="empty-state-desc">{description}</p>
      {actionLabel && actionTo && (
        <Link to={actionTo} className="btn btn-primary btn-sm">
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && (
        <button type="button" className="btn btn-primary btn-sm" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function LoadingSpinner({ label = 'Loading financial data...' }) {
  return (
    <div className="loading-wrap" role="status">
      <span className="spinner" />
      <span className="loading-label">{label}</span>
    </div>
  );
}

export function Modal({ open, title, onClose, children, maxWidth = 540 }) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-panel card"
        style={{ maxWidth }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className="modal-head">
          <h2 className="modal-title">{title}</h2>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close modal">
            ×
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

export function ConfirmDialog({ open, title, message, confirmLabel = 'Delete', onConfirm, onCancel, loading }) {
  if (!open) return null;
  return (
    <Modal open={open} title={title} onClose={onCancel} maxWidth={420}>
      <p className="confirm-message">{message}</p>
      <div className="confirm-actions">
        <button type="button" className="btn btn-secondary btn-sm" onClick={onCancel} disabled={loading}>
          Cancel
        </button>
        <button type="button" className="btn btn-danger btn-sm" onClick={onConfirm} disabled={loading}>
          {loading ? 'Please wait...' : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

export function DataTable({ columns, rows, emptyTitle = 'No records yet', emptyDesc = 'Add your first entry to see it here.', onEdit, onDelete }) {
  if (!rows || rows.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDesc} />;
  }

  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key} className={col.align === 'right' ? 'text-right' : ''}>
                {col.label}
              </th>
            ))}
            {(onEdit || onDelete) && <th className="text-right">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id || JSON.stringify(row)}>
              {columns.map((col) => (
                <td key={col.key} className={col.align === 'right' ? 'text-right' : ''}>
                  {col.render ? col.render(row) : row[col.key] ?? '—'}
                </td>
              ))}
              {(onEdit || onDelete) && (
                <td className="text-right table-actions-cell">
                  <div className="table-actions">
                    {onEdit && (
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => onEdit(row)}>
                        Edit
                      </button>
                    )}
                    {onDelete && (
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => onDelete(row)}>
                        Delete
                      </button>
                    )}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function TableToolbar({
  search,
  onSearchChange,
  searchPlaceholder = 'Search records...',
  filterValue,
  onFilterChange,
  filterOptions = [],
  filterLabel = 'All Categories',
  sortValue,
  onSortChange,
  sortOptions = [],
}) {
  return (
    <div className="table-toolbar">
      <div className="table-toolbar-search">
        <input
          type="search"
          className="input input-sm"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
        />
      </div>
      {filterOptions.length > 0 && (
        <select
          className="input input-sm table-toolbar-select"
          value={filterValue}
          onChange={(e) => onFilterChange(e.target.value)}
          aria-label="Filter records"
        >
          <option value="All">{filterLabel}</option>
          {filterOptions.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      )}
      {sortOptions.length > 0 && (
        <select
          className="input input-sm table-toolbar-select"
          value={sortValue}
          onChange={(e) => onSortChange(e.target.value)}
          aria-label="Sort records"
        >
          {sortOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}

export function Toast({ toast, onDismiss }) {
  if (!toast) return null;
  return (
    <div className={`toast toast-${toast.type}`} role="alert">
      <span>{toast.message}</span>
      <button type="button" className="toast-close" onClick={onDismiss} aria-label="Dismiss notification">
        ×
      </button>
    </div>
  );
}

export function AuthPromptBanner({ title = 'Sign in to manage your personal financial data' }) {
  return (
    <div className="card card-pad auth-banner">
      <div>
        <h2 className="section-title">{title}</h2>
        <p className="section-desc">
          Your financial records, assets, insurance policies, and AI insights are privately stored in TiDB Cloud for your account.
        </p>
      </div>
      <Link to="/login" className="btn btn-primary">
        Sign In / Create Account
      </Link>
    </div>
  );
}
