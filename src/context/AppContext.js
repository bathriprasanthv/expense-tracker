import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getAnalyticsSummary, getProfile } from '../api/financialApi';

const AppContext = createContext();

export function AppProvider({ children }) {
  const [user, setUser] = useState(() => {
    if (typeof window === 'undefined') return null;
    try {
      const stored = window.localStorage.getItem('user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => {
    if (typeof window === 'undefined') return null;
    return window.localStorage.getItem('token') || null;
  });

  const [analytics, setAnalytics] = useState(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [analyticsError, setAnalyticsError] = useState('');
  const [dateFilter, setDateFilter] = useState({ preset: '12m', startDate: '', endDate: '' });
  const [toast, setToast] = useState(null);

  const [theme, setTheme] = useState(() => {
    if (typeof window === 'undefined') return 'light';
    return window.localStorage.getItem('dat_theme') || 'light';
  });

  const [pinnedPages, setPinnedPages] = useState(() => {
    if (typeof window === 'undefined') return ['/dashboard', '/income-expenses', '/assets'];
    try {
      const saved = window.localStorage.getItem('dat_pinned_pages');
      return saved ? JSON.parse(saved) : ['/dashboard', '/income-expenses', '/assets'];
    } catch {
      return ['/dashboard', '/income-expenses', '/assets'];
    }
  });

  const [copilotOpen, setCopilotOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [railSheetOpen, setRailSheetOpen] = useState(false);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', theme);
      window.localStorage.setItem('dat_theme', theme);
    }
  }, [theme]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('dat_pinned_pages', JSON.stringify(pinnedPages));
    }
  }, [pinnedPages]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const togglePinPage = useCallback((path) => {
    setPinnedPages((prev) =>
      prev.includes(path) ? prev.filter((p) => p !== path) : [...prev, path]
    );
  }, []);

  useEffect(() => {
    if (user) {
      window.localStorage.setItem('user', JSON.stringify(user));
    } else {
      window.localStorage.removeItem('user');
    }
  }, [user]);

  useEffect(() => {
    if (token) {
      window.localStorage.setItem('token', token);
    } else {
      window.localStorage.removeItem('token');
    }
  }, [token]);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 3800 ? null : prev));
    }, 4000);
  }, []);

  const refreshAnalytics = useCallback(
    async (overrideRange) => {
      if (!token) {
        setAnalytics(null);
        return null;
      }
      setAnalyticsLoading(true);
      setAnalyticsError('');
      try {
        const range = overrideRange || dateFilter;
        const params = {};
        if (range.startDate) params.startDate = range.startDate;
        if (range.endDate) params.endDate = range.endDate;
        const res = await getAnalyticsSummary(params);
        setAnalytics(res.data);
        return res.data;
      } catch (err) {
        const status = err.response?.status;
        if (status === 401) {
          setUser(null);
          setToken(null);
        }
        setAnalyticsError(err.response?.data?.message || 'Unable to load financial summary');
        return null;
      } finally {
        setAnalyticsLoading(false);
      }
    },
    [token, dateFilter]
  );

  const refreshProfile = useCallback(async () => {
    if (!token) return;
    try {
      const res = await getProfile();
      if (res.success && res.user) setUser(res.user);
    } catch {
      // Ignore silent profile refresh error
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      refreshAnalytics();
      refreshProfile();
    } else {
      setAnalytics(null);
    }
  }, [token, refreshAnalytics, refreshProfile]);

  const loginSession = (userData, authToken) => {
    setUser(userData);
    setToken(authToken);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setAnalytics(null);
  };

  const summary = analytics?.summary || {
    totalIncome: 0,
    totalExpenses: 0,
    monthlyIncome: 0,
    monthlyExpenses: 0,
    monthlySavings: 0,
    savingsRate: 0,
    totalAssets: 0,
    physicalAssetsTotal: 0,
    financialAssetsTotal: 0,
    totalLiabilities: 0,
    totalMonthlyEmi: 0,
    netWorth: 0,
    emergencyFundTotal: 0,
    totalSavingsRecorded: 0,
    totalInsuranceCover: 0,
    activePoliciesCount: 0,
    hasHealthInsurance: false,
    hasTermInsurance: false,
    financialScore: 0,
    previousScore: null,
    scoreDelta: 0,
  };

  const getHealthStatus = (score = summary.financialScore) => {
    if (score >= 80) return { label: 'Excellent', color: '#15803d', bg: '#e6f6ec' };
    if (score >= 60) return { label: 'Good', color: '#1d6de3', bg: '#e8f1fd' };
    if (score >= 40) return { label: 'Average', color: '#b45309', bg: '#fdf1e2' };
    return { label: 'Needs Attention', color: '#c93838', bg: '#fcecec' };
  };

  return (
    <AppContext.Provider
      value={{
        user,
        setUser,
        token,
        loginSession,
        logout,
        isAuthenticated: Boolean(token && user),
        analytics,
        summary,
        analyticsLoading,
        analyticsError,
        refreshAnalytics,
        dateFilter,
        setDateFilter,
        getHealthStatus,
        toast,
        showToast,
        dismissToast: () => setToast(null),
        theme,
        toggleTheme,
        pinnedPages,
        togglePinPage,
        copilotOpen,
        setCopilotOpen,
        commandOpen,
        setCommandOpen,
        quickAddOpen,
        setQuickAddOpen,
        railSheetOpen,
        setRailSheetOpen,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
