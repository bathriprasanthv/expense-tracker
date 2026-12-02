import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { Sparkles, X, Send, Copy, Check, Info, RotateCcw, Trash2, AlertTriangle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  streamCopilotChat,
  getAiHistory,
  clearAiHistory,
  getAiStatus,
} from '../../api/financialApi';
import SafeMarkdown from '../UI/SafeMarkdown';
import './CopilotDrawer.css';

function getContextualSuggestions(pathname, summary) {
  const hasExpenses = Boolean(summary?.hasExpenseData);
  if (pathname.includes('/assets')) {
    return ['What is my total asset value?', 'How is my asset allocation?'];
  }
  if (pathname.includes('/investments')) {
    return ['What can I invest in?', 'Explain different investment options.'];
  }
  if (pathname.includes('/insurance')) {
    return ['Do I need more insurance?', 'Should I prepay my loan?'];
  }
  if (!hasExpenses) {
    return [
      'Help me add my monthly expenses.',
      'How should I start tracking expenses?',
      'What can I invest in?',
    ];
  }
  return [
    'How can I reduce my expenses?',
    'Which category consumes most of my income?',
    'What happens if my salary stops for 6 months?',
  ];
}

function CopilotDrawer() {
  const { isAuthenticated, copilotOpen, setCopilotOpen, summary, showToast } = useApp();
  const location = useLocation();
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [streaming, setStreaming] = useState(false);
  const [banner, setBanner] = useState('');
  const [copiedIdx, setCopiedIdx] = useState(null);
  const [expandedWhy, setExpandedWhy] = useState({});
  const [lastFailedQ, setLastFailedQ] = useState('');
  const endRef = useRef(null);
  const abortRef = useRef(null);

  useEffect(() => {
    if (!copilotOpen || !isAuthenticated) return;
    getAiStatus()
      .then((res) => {
        setBanner(res.banner || '');
      })
      .catch(() => {});

    getAiHistory()
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          setMessages(
            res.data.map((m) => ({
              role: m.role,
              text: m.content,
              whyThisAnswer: m.toolsUsed?.length ? { toolsUsed: m.toolsUsed } : null,
            }))
          );
        }
      })
      .catch(() => {});
  }, [copilotOpen, isAuthenticated]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streaming]);

  if (!copilotOpen) return null;

  const suggestions = getContextualSuggestions(location.pathname, summary);

  const handleSend = async (textOverride) => {
    const q = (textOverride ?? question).trim();
    if (!q || streaming) return;

    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLastFailedQ('');
    setMessages((prev) => [
      ...prev,
      { role: 'user', text: q },
      { role: 'assistant', text: '', streaming: true, toolsActivity: [] },
    ]);
    if (!textOverride) setQuestion('');
    setStreaming(true);

    try {
      await streamCopilotChat({
        question: q,
        pageContext: location.pathname,
        signal: controller.signal,
        onTool: (toolInfo) => {
          setMessages((prev) => {
            const next = [...prev];
            const last = next[next.length - 1];
            if (last && last.role === 'assistant') {
              last.toolsActivity = [...(last.toolsActivity || []), toolInfo];
            }
            return next;
          });
        },
        onToken: (delta) => {
          setMessages((prev) => {
            const next = [...prev];
            const last = { ...next[next.length - 1] };
            if (last && last.role === 'assistant') {
              last.text = (last.text || '') + delta;
              next[next.length - 1] = last;
            }
            return next;
          });
        },
        onDone: (meta) => {
          if (meta.banner) setBanner(meta.banner);
          else setBanner('');
          setMessages((prev) => {
            const next = [...prev];
            const last = { ...next[next.length - 1] };
            if (last && last.role === 'assistant') {
              last.streaming = false;
              last.mode = meta.mode;
              last.provider = meta.provider;
              last.whyThisAnswer = meta.whyThisAnswer;
              next[next.length - 1] = last;
            }
            return next;
          });
        },
        onError: (errPayload) => {
          setLastFailedQ(q);
          setMessages((prev) => {
            const next = [...prev];
            next[next.length - 1] = {
              role: 'assistant',
              text: errPayload?.message || 'Unable to process your request right now.',
              mode: 'error',
              streaming: false,
            };
            return next;
          });
        },
      });
    } catch (err) {
      if (err.name !== 'AbortError') {
        setLastFailedQ(q);
        setMessages((prev) => {
          const next = [...prev];
          next[next.length - 1] = {
            role: 'assistant',
            text: err.message || 'Connection error while streaming AI response.',
            mode: 'error',
            streaming: false,
          };
          return next;
        });
      }
    } finally {
      setStreaming(false);
    }
  };

  const handleClear = async () => {
    try {
      await clearAiHistory();
      setMessages([]);
      showToast('Conversation cleared', 'info');
    } catch {
      showToast('Failed to clear history', 'error');
    }
  };

  const handleCopy = (text, idx) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      showToast('Copied to clipboard', 'info');
      setTimeout(() => setCopiedIdx(null), 1500);
    }
  };

  return (
    <aside className="copilot-drawer" aria-label="AI Copilot">
      <div className="copilot-head">
        <div className="copilot-title-wrap">
          <Sparkles size={16} className="copilot-spark" />
          <div>
            <div className="copilot-title">AI Copilot</div>
            <div className="copilot-context">{location.pathname}</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.35rem' }}>
          {messages.length > 0 && (
            <button
              type="button"
              className="rail-toggle-btn"
              onClick={handleClear}
              aria-label="Clear conversation"
              title="Clear history"
            >
              <Trash2 size={14} />
            </button>
          )}
          <button
            type="button"
            className="rail-toggle-btn"
            onClick={() => setCopilotOpen(false)}
            aria-label="Close AI Copilot"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {banner && (
        <div className="copilot-banner" role="status">
          <AlertTriangle size={14} />
          <span>{banner}</span>
        </div>
      )}

      <div className="copilot-body">
        <div className="copilot-suggestions">
          <div className="copilot-sug-label">Suggested for this page</div>
          <div className="copilot-sug-list">
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                className="copilot-sug-chip"
                onClick={() => handleSend(s)}
                disabled={streaming}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="copilot-messages">
          {messages.length === 0 ? (
            <div className="copilot-empty">
              Ask any question about investing, expenses, insurance, loans, or your financial health.
              Answers are grounded in your MySQL records.
            </div>
          ) : (
            messages.map((m, idx) => (
              <div key={idx} className={`copilot-msg copilot-msg-${m.role}`}>
                {m.role === 'user' ? (
                  <div className="copilot-msg-text">{m.text}</div>
                ) : (
                  <div className="copilot-msg-text">
                    {m.text ? <SafeMarkdown content={m.text} /> : <span className="copilot-typing">Thinking...</span>}
                  </div>
                )}

                {m.role === 'assistant' && !m.streaming && m.mode !== 'error' && m.text && (
                  <div className="copilot-msg-actions">
                    <button type="button" className="copilot-mini-btn" onClick={() => handleCopy(m.text, idx)}>
                      {copiedIdx === idx ? <Check size={12} /> : <Copy size={12} />}
                      <span>{copiedIdx === idx ? 'Copied' : 'Copy'}</span>
                    </button>
                    {m.whyThisAnswer && (
                      <button
                        type="button"
                        className="copilot-mini-btn"
                        onClick={() => setExpandedWhy((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                      >
                        <Info size={12} />
                        <span>Why this answer?</span>
                      </button>
                    )}
                    {m.provider && <span className="copilot-provider-tag">{m.provider}</span>}
                  </div>
                )}

                {m.mode === 'error' && lastFailedQ && (
                  <button type="button" className="copilot-mini-btn mt-2" onClick={() => handleSend(lastFailedQ)}>
                    <RotateCcw size={12} /> Retry
                  </button>
                )}

                {expandedWhy[idx] && m.whyThisAnswer && (
                  <div className="copilot-why-box">
                    {m.whyThisAnswer.toolsUsed?.length > 0 && (
                      <div>
                        <strong>Tools used:</strong>
                        <ul className="copilot-why-list">
                          {m.whyThisAnswer.toolsUsed.map((t, i) => (
                            <li key={i}>
                              <span className="mono">{t.name}</span> — {t.reason}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {m.whyThisAnswer.calculations?.length > 0 && (
                      <div className="mt-2">
                        <strong>Calculations:</strong> {m.whyThisAnswer.calculations.join('; ')}
                      </div>
                    )}
                    {m.whyThisAnswer.assumptions?.length > 0 && (
                      <div className="mt-2">
                        <strong>Assumptions:</strong> {m.whyThisAnswer.assumptions.join('; ')}
                      </div>
                    )}
                    {m.whyThisAnswer.missingInformation?.length > 0 && (
                      <div className="mt-2 text-danger">
                        <strong>Missing data:</strong> {m.whyThisAnswer.missingInformation.join(', ')}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
          <div ref={endRef} />
        </div>
      </div>

      <div className="copilot-foot">
        <form
          className="copilot-form"
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
        >
          <input
            type="text"
            className="input input-sm"
            placeholder="Ask AI Copilot..."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            disabled={streaming}
          />
          <button
            type="submit"
            className="btn btn-accent btn-sm"
            disabled={streaming || !question.trim()}
            aria-label="Send question"
          >
            <Send size={15} />
          </button>
        </form>
        <div className="copilot-disclaimer">
          Educational financial guidance only, not SEBI/IRDAI-registered advice.
        </div>
      </div>
    </aside>
  );
}

export default CopilotDrawer;
