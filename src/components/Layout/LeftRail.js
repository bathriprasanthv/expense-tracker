import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  CalendarClock,
  Activity,
  TrendingUp,
  TrendingDown,
  Layers,
  Shield,
  CreditCard,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { incomeApi, expensesApi, assetsApi, insuranceApi, loansApi } from '../../api/financialApi';
import { formatINR, formatDate } from '../../utils/formatters';
import { QUICK_ADD_OPTIONS } from './navConfig';
import './LeftRail.css';

const QUICK_ICONS = {
  expense: TrendingDown,
  income: TrendingUp,
  asset: Layers,
  policy: Shield,
  loan: CreditCard,
};

function LeftRail() {
  const { isAuthenticated, railSheetOpen, setRailSheetOpen } = useApp();
  const location = useLocation();

  const [expanded, setExpanded] = useState(() => {
    try {
      const saved = window.localStorage.getItem('dat_rail_expanded');
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  const [upcomingDues, setUpcomingDues] = useState([]);
  const [recentTx, setRecentTx] = useState([]);

  useEffect(() => {
    try {
      window.localStorage.setItem('dat_rail_expanded', String(expanded));
    } catch {
      // ignore
    }
  }, [expanded]);

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    Promise.all([
      incomeApi.list({ limit: 4 }).catch(() => ({ data: [] })),
      expensesApi.list({ limit: 4 }).catch(() => ({ data: [] })),
      assetsApi.list({ limit: 3 }).catch(() => ({ data: [] })),
      insuranceApi.list({ limit: 5 }).catch(() => ({ data: [] })),
      loansApi.list({ limit: 5 }).catch(() => ({ data: [] })),
    ]).then(([inc, exp, ast, ins, lns]) => {
      if (!active) return;

      // Real Upcoming Dues from Insurance renewals and Active Loans
      const dues = [];
      for (const p of ins.data || []) {
        if (p.renewal_date && p.policy_status !== 'Expired') {
          dues.push({
            id: `ins-${p.id}`,
            title: `${p.policy_name} renewal`,
            date: p.renewal_date,
            amount: Number(p.premium_amount) || 0,
            to: '/insurance-loans?tab=insurance',
          });
        }
      }
      for (const l of lns.data || []) {
        if (Number(l.monthly_emi) > 0) {
          dues.push({
            id: `loan-${l.id}`,
            title: `${l.loan_type} EMI`,
            date: l.end_date || 'Monthly',
            amount: Number(l.monthly_emi) || 0,
            to: '/insurance-loans?tab=loans',
          });
        }
      }
      setUpcomingDues(dues.slice(0, 4));

      // Real Recent Activity from Income, Expenses, Assets
      const merged = [
        ...(inc.data || []).map((r) => ({
          id: `inc-${r.id}`,
          type: 'income',
          label: r.source_name || r.source_type,
          amount: Number(r.amount) || 0,
          date: r.entry_date,
        })),
        ...(exp.data || []).map((r) => ({
          id: `exp-${r.id}`,
          type: 'expense',
          label: r.description || r.category,
          amount: Number(r.amount) || 0,
          date: r.entry_date,
        })),
        ...(ast.data || []).map((r) => ({
          id: `ast-${r.id}`,
          type: 'asset',
          label: r.name,
          amount: Number(r.current_value) || 0,
          date: r.last_updated || r.created_at,
        })),
      ]
        .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')))
        .slice(0, 5);

      setRecentTx(merged);
    });
    return () => {
      active = false;
    };
  }, [isAuthenticated, location.pathname]);

  const railContent = (isMobileSheet = false) => (
    <div className="rail-inner">
      <div className="rail-head">
        {(expanded || isMobileSheet) && <span className="rail-head-title">Workspace</span>}
        {isMobileSheet ? (
          <button
            type="button"
            className="rail-toggle-btn"
            onClick={() => setRailSheetOpen(false)}
            aria-label="Close quick access sheet"
          >
            <X size={16} />
          </button>
        ) : (
          <button
            type="button"
            className="rail-toggle-btn"
            onClick={() => setExpanded((v) => !v)}
            aria-label={expanded ? 'Collapse left rail' : 'Expand left rail'}
            title={expanded ? 'Collapse rail' : 'Expand rail'}
          >
            {expanded ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
          </button>
        )}
      </div>

      {/* 1. QUICK ACTIONS */}
      <div className="rail-section">
        {(expanded || isMobileSheet) && <div className="rail-section-label">Quick Actions</div>}
        <div className="rail-actions-list">
          {QUICK_ADD_OPTIONS.map((act) => {
            const Icon = QUICK_ICONS[act.key] || Activity;
            return (
              <Link
                key={act.key}
                to={act.to}
                className="rail-action-item"
                title={!expanded && !isMobileSheet ? act.label : undefined}
                aria-label={act.label}
                onClick={() => isMobileSheet && setRailSheetOpen(false)}
              >
                <Icon size={16} className="rail-item-icon" />
                {(expanded || isMobileSheet) && <span>{act.label}</span>}
              </Link>
            );
          })}
        </div>
      </div>

      {/* 2. UPCOMING DUES */}
      {(expanded || isMobileSheet) && (
        <div className="rail-section rail-divider">
          <div className="rail-section-label">
            <CalendarClock size={12} style={{ marginRight: 6, verticalAlign: '-2px' }} />
            Upcoming Dues
          </div>
          {upcomingDues.length === 0 ? (
            <div className="rail-empty-note">
              No upcoming EMIs or insurance renewals recorded.
            </div>
          ) : (
            <div className="rail-tx-list">
              {upcomingDues.map((d) => (
                <Link
                  key={d.id}
                  to={d.to}
                  className="rail-tx-row"
                  onClick={() => isMobileSheet && setRailSheetOpen(false)}
                >
                  <div className="rail-tx-meta">
                    <span className="rail-tx-name">{d.title}</span>
                    <span className="rail-tx-date">
                      {d.date === 'Monthly' ? 'Monthly EMI' : formatDate(d.date)}
                    </span>
                  </div>
                  <span className="rail-tx-amt num">{formatINR(d.amount)}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. RECENT ACTIVITY */}
      {(expanded || isMobileSheet) && (
        <div className="rail-section rail-divider">
          <div className="rail-section-label">
            <Activity size={12} style={{ marginRight: 6, verticalAlign: '-2px' }} />
            Recent Activity
          </div>
          {recentTx.length === 0 ? (
            <div className="rail-empty-note">
              No recent activity yet. Add income, expenses, or assets to see them here.
            </div>
          ) : (
            <div className="rail-tx-list">
              {recentTx.map((tx) => (
                <div key={tx.id} className="rail-tx-row">
                  <div className="rail-tx-meta">
                    <span className="rail-tx-name">{tx.label}</span>
                    <span className="rail-tx-date">{formatDate(tx.date)}</span>
                  </div>
                  <span
                    className={`rail-tx-amt num ${
                      tx.type === 'income'
                        ? 'text-success'
                        : tx.type === 'expense'
                          ? 'text-danger'
                          : ''
                    }`}
                  >
                    {tx.type === 'income' ? '+' : tx.type === 'expense' ? '-' : ''}
                    {formatINR(tx.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );

  return (
    <>
      <aside className={`left-rail ${expanded ? 'is-expanded' : 'is-collapsed'}`} aria-label="Quick access rail">
        {railContent(false)}
      </aside>

      {railSheetOpen && (
        <div className="rail-sheet-backdrop" onClick={() => setRailSheetOpen(false)}>
          <div className="rail-bottom-sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Quick access">
            {railContent(true)}
          </div>
        </div>
      )}
    </>
  );
}

export default LeftRail;
