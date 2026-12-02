export const TOP_NAV_ITEMS = [
  {
    key: 'home',
    label: 'Home',
    to: '/home',
  },
  {
    key: 'dashboard',
    label: 'Dashboard',
    to: '/dashboard',
  },
  {
    key: 'money',
    label: 'Money',
    items: [
      {
        to: '/income-expenses',
        label: 'Income & Expenses',
        desc: 'Log salaries, freelance income, and categorized expenses',
      },
      {
        to: '/savings',
        label: 'Savings & Emergency Fund',
        desc: 'Track bank balances, monthly savings, and emergency reserves',
      },
    ],
  },
  {
    key: 'wealth',
    label: 'Wealth',
    items: [
      {
        to: '/assets',
        label: 'My Assets',
        desc: 'Physical gold, property, vehicles & financial investments',
      },
      {
        to: '/investments',
        label: 'Investment Recommendations',
        desc: 'Educational allocation guidance tailored to your profile',
      },
    ],
  },
  {
    key: 'protection',
    label: 'Protection',
    items: [
      {
        to: '/insurance-loans?tab=insurance',
        label: 'Insurance',
        desc: 'Health, term life, renewal dates & coverage gaps',
      },
      {
        to: '/insurance-loans?tab=loans',
        label: 'Loans & EMIs',
        desc: 'Outstanding balances, EMIs & payoff planning',
      },
      {
        to: '/insurance-loans?tab=cards',
        label: 'Credit Cards',
        desc: 'Card dues, utilization % & high-interest alerts',
      },
    ],
  },
  {
    key: 'ai',
    label: 'AI Advisor',
    items: [
      {
        to: '/ai-insights',
        label: 'Insights',
        desc: 'Health score breakdown, expense & savings forecasts',
      },
      {
        to: '/ai-insights?tab=ask',
        label: 'Ask AI',
        desc: 'Data-backed Q&A over your MySQL financial records',
      },
      {
        to: '/ai-insights?tab=simulator',
        label: 'Scenario Simulator',
        desc: 'Test salary hikes, expense changes & emergency runway',
      },
    ],
  },
  {
    key: 'reports',
    label: 'Reports',
    to: '/reports',
  },
];

export const ALL_PINNABLE_PAGES = [
  { path: '/dashboard', label: 'Dashboard' },
  { path: '/income-expenses', label: 'Income & Expenses' },
  { path: '/savings', label: 'Savings & Reserves' },
  { path: '/assets', label: 'My Assets' },
  { path: '/investments', label: 'Investments' },
  { path: '/insurance-loans', label: 'Insurance & Loans' },
  { path: '/ai-insights', label: 'AI Insights' },
  { path: '/reports', label: 'Reports' },
];

export const QUICK_ADD_OPTIONS = [
  { key: 'expense', label: 'Add Expense', to: '/income-expenses?tab=expenses&add=1', shortcut: 'E' },
  { key: 'income', label: 'Add Income', to: '/income-expenses?tab=income&add=1', shortcut: 'I' },
  { key: 'asset', label: 'Add Asset', to: '/assets?add=1', shortcut: 'A' },
  { key: 'policy', label: 'Add Policy', to: '/insurance-loans?tab=insurance&add=1', shortcut: 'P' },
  { key: 'loan', label: 'Add Loan', to: '/insurance-loans?tab=loans&add=1', shortcut: 'L' },
];

export const COPILOT_SUGGESTIONS_BY_ROUTE = {
  '/dashboard': [
    'What is my current financial health score and why?',
    'How is my net worth changing?',
    'What should I focus on over the next 6 months?',
  ],
  '/income-expenses': [
    'Which category consumes most of my income?',
    'How can I reduce my monthly expenses?',
    'What happens if my expenses increase by 10%?',
  ],
  '/savings': [
    'How much emergency savings should I build?',
    'Am I saving enough each month?',
  ],
  '/assets': [
    'How diversified are my physical and financial assets?',
    'How can I improve my net worth?',
  ],
  '/insurance-loans': [
    'What is my current EMI burden relative to income?',
    'Do I have sufficient health and term insurance?',
  ],
  '/ai-insights': [
    'Explain my 5-factor Financial Health Score',
    'Am I saving enough?',
  ],
};
