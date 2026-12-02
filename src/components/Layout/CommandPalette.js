import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ArrowRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ALL_PINNABLE_PAGES, QUICK_ADD_OPTIONS } from './navConfig';
import './CommandPalette.css';

function CommandPalette() {
  const { commandOpen, setCommandOpen, setCopilotOpen } = useApp();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (commandOpen) setQuery('');
  }, [commandOpen]);

  if (!commandOpen) return null;

  const allEntries = [
    ...ALL_PINNABLE_PAGES.map((p) => ({ label: p.label, to: p.path, group: 'Navigate' })),
    { label: 'Home Overview', to: '/home', group: 'Navigate' },
    { label: 'Profile & Settings', to: '/profile', group: 'Navigate' },
    ...QUICK_ADD_OPTIONS.map((q) => ({ label: q.label, to: q.to, group: 'Quick Add' })),
    { label: 'Open AI Copilot Drawer', action: () => setCopilotOpen(true), group: 'AI' },
  ];

  const q = query.trim().toLowerCase();
  const filtered = allEntries.filter((e) => !q || e.label.toLowerCase().includes(q) || e.group.toLowerCase().includes(q));

  const runItem = (item) => {
    setCommandOpen(false);
    if (item.action) item.action();
    else if (item.to) navigate(item.to);
  };

  return (
    <div className="cmd-backdrop" onClick={() => setCommandOpen(false)}>
      <div className="cmd-panel" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Command palette">
        <div className="cmd-input-wrap">
          <Search size={16} className="cmd-search-icon" />
          <input
            type="text"
            className="cmd-input"
            placeholder="Jump to page or quick action..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
          <kbd className="top-kbd">ESC</kbd>
        </div>

        <div className="cmd-list">
          {filtered.length === 0 ? (
            <div className="cmd-empty">No matching commands found.</div>
          ) : (
            filtered.map((item) => (
              <button
                key={`${item.group}-${item.label}`}
                type="button"
                className="cmd-item"
                onClick={() => runItem(item)}
              >
                <div>
                  <span className="cmd-group">{item.group}</span>
                  <span className="cmd-label">{item.label}</span>
                </div>
                <ArrowRight size={14} className="cmd-arrow" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default CommandPalette;
