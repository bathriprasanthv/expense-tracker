import React, { createContext, useContext, useState, useMemo, useEffect } from 'react';

const AppContext = createContext();

export function AppProvider({ children }) {
  const [user, setUser] = useState(() => {
    if (typeof window === 'undefined') return null;
    const stored = window.localStorage.getItem('user');
    if (!stored) return null;
    try {
      return JSON.parse(stored);
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (user) {
      window.localStorage.setItem('user', JSON.stringify(user));
    } else {
      window.localStorage.removeItem('user');
    }
  }, [user]);

  const [salary, setSalary]                   = useState(50000);
  const [monthlyExpenses, setMonthlyExpenses] = useState(20000);
  const [assets, setAssets]                   = useState([]);
  const [assetValues, setAssetValues]         = useState({});
  const [investments, setInvestments]         = useState([]);
  const [scoreGenerated, setScoreGenerated]   = useState(false);

  // ── Sanitized numeric values (handles strings, empty strings, null, NaN, negatives) ──
  const numSalary = useMemo(() => {
    const val = Number(salary);
    return isNaN(val) ? 0 : Math.max(0, val);
  }, [salary]);

  const numExpenses = useMemo(() => {
    const val = Number(monthlyExpenses);
    return isNaN(val) ? 0 : Math.max(0, val);
  }, [monthlyExpenses]);

  // ── Derived values (live, instant automatic recalculation) ────────────────
  // 1. Monthly Savings = Monthly Salary - Monthly Expenses
  const monthlySavings = useMemo(() => {
    return numSalary - numExpenses;
  }, [numSalary, numExpenses]);

  // 2. Savings Rate (% of salary saved)
  const savingsRate = useMemo(() => {
    if (numSalary <= 0) return 0;
    return Math.max(0, Math.min(100, Math.round((monthlySavings / numSalary) * 100)));
  }, [numSalary, monthlySavings]);

  // 3. Total Assets: only count active/selected assets with positive values
  const totalAssets = useMemo(() => {
    return (assets || []).reduce((sum, key) => {
      const val = Number(assetValues[key]);
      return sum + (isNaN(val) || val <= 0 ? 0 : val);
    }, 0);
  }, [assets, assetValues]);

  // 4. Net Worth = Total Assets + Monthly Savings
  const netWorth = useMemo(() => {
    return totalAssets + monthlySavings;
  }, [totalAssets, monthlySavings]);

  // ── Financial Health Score (live) ─────────────────────────────────────────
  const financialScore = useMemo(() => {
    let score = 40;

    // Savings rate contribution (max 25 pts)
    if (savingsRate >= 30) score += 25;
    else if (savingsRate >= 20) score += 18;
    else if (savingsRate >= 10) score += 10;
    else if (savingsRate > 0)   score += 5;

    // Asset value contribution (max 20 pts)
    if (totalAssets >= 2000000) score += 20;
    else if (totalAssets >= 1000000) score += 15;
    else if (totalAssets >= 500000)  score += 10;
    else if (totalAssets >= 100000)  score += 5;

    // Investment diversity (max 10 pts)
    score += Math.min((investments || []).length * 2, 10);

    // Expense ratio penalty
    if (numSalary > 0) {
      if (numExpenses > numSalary * 0.8) score -= 15;
      else if (numExpenses > numSalary * 0.7) score -= 8;
    } else if (numExpenses > 0) {
      score -= 15;
    }

    return Math.max(0, Math.min(100, score));
  }, [savingsRate, totalAssets, investments, numExpenses, numSalary]);

  // ── Financial Health Label ───────────────────────────────────────────────
  const getHealthStatus = () => {
    if (financialScore >= 80) return { label: 'Excellent', color: '#10b981', bg: '#d1fae5' };
    if (financialScore >= 60) return { label: 'Good',      color: '#0ea5e9', bg: '#e0f2fe' };
    if (financialScore >= 40) return { label: 'Average',   color: '#f59e0b', bg: '#fef3c7' };
    return                           { label: 'Poor',      color: '#ef4444', bg: '#fee2e2' };
  };

  const getSuggestion = () => {
    if (financialScore < 40)  return 'Start with Fixed Deposits and Digital Gold to build a safe foundation.';
    if (financialScore < 60)  return 'Good start! Consider SIP in Mutual Funds and Nifty 50 Index Funds.';
    if (financialScore < 80)  return 'Great progress! Explore Stocks, Real Estate, and diversified portfolios.';
    return 'Excellent! You can explore advanced options like direct equity, REITs, and international funds.';
  };

  const getInvestmentSuggestions = () => {
    if (financialScore < 40) return [
      { name: 'Fixed Deposit',  risk: 'Low',    description: 'Safe guaranteed returns with capital protection. Ideal for beginners.' },
      { name: 'Digital Gold',   risk: 'Low',    description: 'Buy gold online without physical storage. Hedge against inflation.' },
    ];
    if (financialScore < 60) return [
      { name: 'Mutual Funds',   risk: 'Medium', description: 'Professionally managed diversified portfolios for steady growth.' },
      { name: 'SIP',            risk: 'Medium', description: 'Systematic Investment Plan — invest small amounts regularly.' },
      { name: 'Nifty 50',       risk: 'Medium', description: 'Track India\'s top 50 companies with low-cost index funds.' },
    ];
    if (financialScore < 80) return [
      { name: 'Stocks',         risk: 'High',   description: 'Direct equity investments in top Indian companies.' },
      { name: 'Real Estate',    risk: 'Medium', description: 'Property investments for rental income and long-term appreciation.' },
      { name: 'Gold ETF',       risk: 'Low',    description: 'Exchange-traded gold funds — liquid and cost-effective.' },
    ];
    return [
      { name: 'Stocks',         risk: 'High',   description: 'Direct equity for maximum long-term wealth creation.' },
      { name: 'Cryptocurrency', risk: 'High',   description: 'High-risk, high-reward digital assets for aggressive investors.' },
      { name: 'Real Estate',    risk: 'Medium', description: 'Premium property investments for passive income.' },
    ];
  };

  const calculateCompoundGrowth = (monthlyInvestment, years, rate = 12) => {
    const monthlyRate = rate / 100 / 12;
    const months = years * 12;
    return Math.round(monthlyInvestment * (((1 + monthlyRate) ** months - 1) / monthlyRate));
  };

  const calculateScore = () => {
    setScoreGenerated(true);
    return financialScore;
  };

  const logout = () => setUser(null);

  return (
    <AppContext.Provider value={{
      user,
      setUser,
      logout,
      salary, setSalary,
      numSalary,
      assets, setAssets,
      assetValues, setAssetValues,
      investments, setInvestments,
      monthlyExpenses, setMonthlyExpenses,
      numExpenses,
      financialScore,
      scoreGenerated, setScoreGenerated,
      monthlySavings,
      savingsRate,
      totalAssets,
      netWorth,
      calculateScore,
      getSuggestion,
      getHealthStatus,
      getInvestmentSuggestions,
      calculateCompoundGrowth,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
