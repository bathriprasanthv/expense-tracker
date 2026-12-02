import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { askFinancialAssistant } from '../../api/financialApi';
import { formatINR } from '../../utils/formatters';
import { MetricCard, AuthPromptBanner, LoadingSpinner, EmptyState } from '../../components/UI/UIComponents';
import SafeMarkdown from '../../components/UI/SafeMarkdown';
import { LineTrendChart, BarComparisonChart } from '../../components/Charts/Charts';
import './AiInsightsPage.css';

const SAMPLE_QUESTIONS = [
  'What can I invest in?',
  'How can I reduce my monthly expenses?',
  'Do I need more insurance?',
  'Should I prepay my loan?',
  'What happens if my salary stops for 6 months?',
  'Which category consumes most of my income?',
  'How much emergency savings should I build?',
  'How is my financial health changing?',
];

function AiInsightsPage() {
  const { isAuthenticated, analytics, analyticsLoading, summary, getHealthStatus } = useApp();
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [asking, setAsking] = useState(false);

  const health = getHealthStatus(summary.financialScore);
  const ha = analytics?.healthAnalysis;
  const preds = analytics?.predictions;
  const charts = analytics?.charts;

  const sendQuestion = async (qText) => {
    const trimmed = (qText ?? question).trim();
    if (!trimmed || asking) return;
    setMessages((prev) => [...prev, { role: 'user', text: trimmed }]);
    if (!qText) setQuestion('');
    setAsking(true);
    try {
      const res = await askFinancialAssistant(trimmed, '/ai-insights');
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: res.answer,
          provider: res.provider,
          mode: res.mode,
          banner: res.banner,
          whyThisAnswer: res.whyThisAnswer,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: err.response?.data?.message || 'Unable to analyze your question right now.',
          mode: 'error',
        },
      ]);
    } finally {
      setAsking(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="page">
        <div className="container">
          <div className="page-header">
            <div>
              <h1 className="page-title">AI Financial Insights</h1>
              <p className="page-subtitle">Transparent health scoring, forecasting, and data-backed Q&A.</p>
            </div>
          </div>
          <AuthPromptBanner title="Sign in to unlock AI Financial Insights" />
        </div>
      </div>
    );
  }

  if (analyticsLoading && !analytics) {
    return (
      <div className="page">
        <div className="container">
          <LoadingSpinner label="Analyzing your financial history..." />
        </div>
      </div>
    );
  }

  const expFc = preds?.expenseForecast;
  const savFc = preds?.savingsForecast;
  const nwProj = preds?.netWorthProjections;
  const monthlySeries = charts?.monthlySeries || [];

  const expenseChartData = [
    ...monthlySeries.map((m) => ({ label: m.month, actual: m.expenses, predicted: null })),
    ...(expFc?.sufficientHistory && expFc.predictedNextMonth !== null
      ? [{ label: 'Next Mo (Est.)', actual: 0, predicted: expFc.predictedNextMonth, isForecast: true }]
      : []),
  ];

  const savingsLabels = [...monthlySeries.map((m) => m.month), '+3M (Est.)', '+6M (Est.)', '+12M (Est.)'];
  const actualSavData = [...monthlySeries.map((m) => m.netSavings), null, null, null];
  const forecastSavData = [
    ...monthlySeries.map((_, i) => (i === monthlySeries.length - 1 ? monthlySeries[i].netSavings : null)),
    savFc?.expectedMonthlySavings ?? null,
    savFc?.expectedMonthlySavings ?? null,
    savFc?.expectedMonthlySavings ?? null,
  ];

  const nwLabels = ['Current', '6 Mo', '12 Mo', '24 Mo', '36 Mo'];

  return (
    <div className="page">
      <div className="container stack">
        <div className="page-header">
          <div>
            <h1 className="page-title">AI Financial Insights & Forecasting</h1>
            <p className="page-subtitle">
              Computed strictly from your recorded TiDB Cloud financial history with transparent formulas.
            </p>
          </div>
          <div className="page-score-chip">
            <span className="badge" style={{ backgroundColor: health.bg, color: health.color }}>
              {health.label}
            </span>
            <span className="page-score-value">{summary.financialScore} / 100</span>
          </div>
        </div>

        {/* Section A: Health Score Breakdown */}
        <section className="card card-pad">
          <div className="ai-section-head">
            <div>
              <h2 className="section-title">Financial Health Score Analysis</h2>
              <p className="section-desc">
                Score: <strong>{summary.financialScore}/100</strong>
                {summary.previousScore !== null && (
                  <> · Previous: {summary.previousScore}/100 ({summary.scoreDelta >= 0 ? `+${summary.scoreDelta}` : summary.scoreDelta} pts)</>
                )}
              </p>
            </div>
          </div>

          <div className="ai-breakdown-grid">
            {(ha?.breakdown || []).map((b) => (
              <div key={b.factor} className="ai-factor-card">
                <div className="ai-factor-top">
                  <span className="ai-factor-name">{b.factor}</span>
                  <span className="ai-factor-pts">{b.score} / {b.max}</span>
                </div>
                <div className="ai-progress-track">
                  <div className="ai-progress-fill" style={{ width: `${(b.score / b.max) * 100}%` }} />
                </div>
                <span className="field-hint">{b.metric}</span>
              </div>
            ))}
          </div>

          <div className="ai-insights-cols">
            <div>
              <h3 className="ai-subhead">Key Strengths</h3>
              {ha?.reasons?.length ? (
                <ul className="ai-list">
                  {ha.reasons.map((r) => <li key={r}>{r}</li>)}
                </ul>
              ) : (
                <p className="field-hint">Add income, savings, and asset records to identify strengths.</p>
              )}
            </div>
            <div>
              <h3 className="ai-subhead">Actionable Recommendations</h3>
              {ha?.actions?.length ? (
                <ul className="ai-list">
                  {ha.actions.map((a) => <li key={a}>{a}</li>)}
                </ul>
              ) : (
                <p className="field-hint">All 5 financial health factors are in strong shape.</p>
              )}
            </div>
          </div>
        </section>

        {/* Section B & C: Expense & Savings Predictions */}
        <div className="grid-2">
          <section className="card card-pad">
            <h2 className="section-title">Expense Prediction</h2>
            <p className="field-hint mb-4">{expFc?.method}</p>

            {!expFc?.sufficientHistory ? (
              <EmptyState
                title="Insufficient Historical Data"
                description={`At least 2 months of expense entries are required for reliable forecasting (currently ${expFc?.monthsAnalyzed || 0} month(s)).`}
                actionLabel="Log Expenses"
                actionTo="/income-expenses"
              />
            ) : (
              <>
                <div className="grid-3 mb-4">
                  <MetricCard title="Avg Monthly" value={formatINR(expFc.currentAverage)} />
                  <MetricCard title="Next Month Est." value={formatINR(expFc.predictedNextMonth)} tone="info" />
                  <MetricCard
                    title="Trend"
                    value={`${expFc.growthPct >= 0 ? '+' : ''}${expFc.growthPct}%`}
                    tone={expFc.growthPct > 5 ? 'warning' : 'positive'}
                  />
                </div>
                <BarComparisonChart
                  data={expenseChartData}
                  keys={['actual', 'predicted']}
                  labels={['Actual Expenses', 'Forecasted Next Month']}
                  colors={['#1d6de3', '#b45309']}
                />
                {expFc.categoryForecasts?.length > 0 && (
                  <div className="mt-4">
                    <h3 className="ai-subhead">Category-Wise Expected Next Month</h3>
                    <div className="ai-breakdown-list">
                      {expFc.categoryForecasts.slice(0, 5).map((cf) => (
                        <div key={cf.category} className="ai-breakdown-row">
                          <div className="ai-breakdown-top">
                            <strong>{cf.category}</strong>
                            <span>Est: {formatINR(cf.predictedNextMonth)} (Avg: {formatINR(cf.averageMonthly)})</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {expFc.unusualPatterns?.length > 0 && (
                  <div className="alert alert-info mt-4">
                    <div>
                      <strong>Unusual Spending Detected:</strong>{' '}
                      {expFc.unusualPatterns.map((u) => `${u.category} (+${u.increasePct}% vs avg)`).join(', ')}
                    </div>
                  </div>
                )}
              </>
            )}
          </section>

          <section className="card card-pad">
            <h2 className="section-title">Savings Prediction</h2>
            <p className="field-hint mb-4">{savFc?.method} — clearly separating actual vs forecasted.</p>

            {!savFc?.sufficientHistory ? (
              <EmptyState
                title="Insufficient Cashflow History"
                description="Record income and expenses across at least 2 months to forecast 3, 6, and 12-month savings."
                actionLabel="Add Income & Expenses"
                actionTo="/income-expenses"
              />
            ) : (
              <>
                <div className="grid-3 mb-4">
                  <MetricCard title="3-Mo Forecast" value={formatINR(savFc.projected3Months)} subtitle="Estimated" tone="info" />
                  <MetricCard title="6-Mo Forecast" value={formatINR(savFc.projected6Months)} subtitle="Estimated" tone="info" />
                  <MetricCard title="12-Mo Forecast" value={formatINR(savFc.projected12Months)} subtitle={`Actual saved: ${formatINR(savFc.actualTotalRecorded)}`} tone="positive" />
                </div>
                <LineTrendChart
                  xLabels={savingsLabels}
                  series={[
                    { name: 'Actual Monthly Net Savings', color: '#15803d', data: actualSavData },
                    { name: 'Forecasted Monthly Rate', color: '#1d6de3', dashed: true, data: forecastSavData },
                  ]}
                />
              </>
            )}
          </section>
        </div>

        {/* Section D: Net Worth Scenarios & Health Score History */}
        <div className="grid-2">
          <section className="card card-pad">
            <h2 className="section-title">Net Worth Projection (3 Scenarios)</h2>
            <p className="field-hint mb-4">
              Current Net Worth: <strong>{formatINR(summary.netWorth)}</strong>. Projections are illustrative estimates, not guaranteed results.
            </p>
            {nwProj && (
              <>
                <LineTrendChart
                  xLabels={nwLabels}
                  series={[
                    { name: 'Conservative (5% p.a.)', color: '#64748b', data: [summary.netWorth, ...nwProj.conservative.map((p) => p.value)] },
                    { name: 'Moderate (9% p.a.)', color: '#1d6de3', data: [summary.netWorth, ...nwProj.moderate.map((p) => p.value)] },
                    { name: 'Optimistic (13% p.a.)', color: '#15803d', data: [summary.netWorth, ...nwProj.optimistic.map((p) => p.value)] },
                  ]}
                />
                <div className="ai-assumptions mt-4">
                  <div><strong>Conservative:</strong> {nwProj.assumptions.conservative}</div>
                  <div><strong>Moderate:</strong> {nwProj.assumptions.moderate}</div>
                  <div><strong>Optimistic:</strong> {nwProj.assumptions.optimistic}</div>
                </div>
              </>
            )}
          </section>

          <section className="card card-pad">
            <h2 className="section-title">Historical Financial Health Score</h2>
            <p className="field-hint mb-4">Score snapshots recorded automatically over time</p>
            <LineTrendChart
              xLabels={(charts?.scoreHistory || []).map((h) => String(h.date).slice(0, 10))}
              series={[
                { name: 'Health Score (0-100)', color: '#1d6de3', isScore: true, data: (charts?.scoreHistory || []).map((h) => h.score) },
              ]}
              emptyTitle="No score history yet"
              emptyDesc="Score history builds automatically as you update your financial profile."
            />
          </section>
        </div>

        {/* Section E: AI Financial Assistant */}
        <section className="card card-pad">
          <h2 className="section-title">AI Financial Assistant</h2>
          <p className="section-desc mb-4">
            Ask questions about your actual income, expenses, savings, emergency fund, and net worth.
          </p>

          <div className="ai-chips mb-4">
            {SAMPLE_QUESTIONS.map((q) => (
              <button key={q} type="button" className="filter-pill" onClick={() => sendQuestion(q)}>
                {q}
              </button>
            ))}
          </div>

          <div className="ai-chat-box">
            {messages.length === 0 ? (
              <p className="empty-note">Select a question above or type your own financial question below.</p>
            ) : (
              messages.map((m, i) => (
                <div key={i} className={`ai-msg ai-msg-${m.role}`}>
                  {m.banner && (
                    <div className="alert alert-warning mb-2" style={{ fontSize: '0.78rem', padding: '0.45rem 0.65rem' }}>
                      {m.banner}
                    </div>
                  )}
                  <div className="ai-msg-text">
                    {m.role === 'assistant' ? <SafeMarkdown content={m.text} /> : m.text}
                  </div>
                  {m.provider && (
                    <div className="ai-msg-meta">
                      Source: {m.provider}
                      {m.whyThisAnswer?.toolsUsed?.length > 0 && (
                        <span> · Tools: {m.whyThisAnswer.toolsUsed.map((t) => t.name).join(', ')}</span>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          <form
            className="ai-chat-form"
            onSubmit={(e) => {
              e.preventDefault();
              sendQuestion();
            }}
          >
            <input
              type="text"
              className="input"
              placeholder="Ask e.g. 'What happens if my expenses increase by 10%?'"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
            />
            <button type="submit" className="btn btn-primary" disabled={asking || !question.trim()}>
              {asking ? 'Analyzing...' : 'Ask'}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}

export default AiInsightsPage;
