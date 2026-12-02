import React, { useState } from 'react';
import { formatCompactINR, formatINR } from '../../utils/formatters';
import { EmptyState } from '../UI/UIComponents';
import './Charts.css';

const PALETTE = ['#1d6de3', '#15803d', '#0ea5e9', '#b45309', '#6366f1', '#c93838', '#0d9488', '#64748b'];

export function BarComparisonChart({ data, keys, labels, colors = ['#15803d', '#c93838'], emptyTitle = 'No monthly data yet', emptyDesc = 'Add income and expense records to view monthly comparisons.' }) {
  const [hovered, setHovered] = useState(null);

  if (!data || data.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDesc} />;
  }

  const width = 640;
  const height = 240;
  const pad = { top: 20, right: 16, bottom: 36, left: 56 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const maxVal = Math.max(
    1,
    ...data.flatMap((d) => keys.map((k) => Math.max(0, Number(d[k]) || 0)))
  );
  const groupW = plotW / data.length;
  const barW = Math.min(24, Math.max(8, (groupW - 12) / keys.length));

  return (
    <div className="chart-box">
      <div className="chart-legend">
        {labels.map((lbl, idx) => (
          <span key={lbl} className="chart-legend-item">
            <span className="chart-legend-dot" style={{ background: colors[idx % colors.length] }} />
            {lbl}
          </span>
        ))}
      </div>
      <div className="chart-svg-wrap">
        <svg viewBox={`0 0 ${width} ${height}`} className="chart-svg" role="img">
          {[0, 0.25, 0.5, 0.75, 1].map((t) => {
            const y = pad.top + plotH * (1 - t);
            return (
              <g key={t}>
                <line x1={pad.left} y1={y} x2={width - pad.right} y2={y} stroke="#e3e8ef" strokeDasharray={t === 0 ? '' : '3 3'} />
                <text x={pad.left - 8} y={y + 4} textAnchor="end" className="chart-axis-text">
                  {formatCompactINR(maxVal * t)}
                </text>
              </g>
            );
          })}

          {data.map((d, i) => {
            const groupX = pad.left + i * groupW + (groupW - barW * keys.length - 4) / 2;
            return (
              <g key={d.label || d.month || i} onMouseEnter={() => setHovered({ d, i })} onMouseLeave={() => setHovered(null)}>
                {keys.map((k, ki) => {
                  const val = Math.max(0, Number(d[k]) || 0);
                  const barH = (val / maxVal) * plotH;
                  const x = groupX + ki * (barW + 4);
                  const y = pad.top + plotH - barH;
                  return (
                    <rect
                      key={k}
                      x={x}
                      y={y}
                      width={barW}
                      height={Math.max(barH, 1)}
                      rx="3"
                      fill={colors[ki % colors.length]}
                      opacity={d.isForecast ? 0.55 : 0.92}
                    />
                  );
                })}
                <text
                  x={pad.left + i * groupW + groupW / 2}
                  y={height - 12}
                  textAnchor="middle"
                  className="chart-axis-text"
                >
                  {String(d.label || d.month || '').slice(-5)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      {hovered && (
        <div className="chart-tooltip-bar">
          <strong>{hovered.d.label || hovered.d.month}</strong>
          {keys.map((k, ki) => (
            <span key={k}>
              {labels[ki]}: {formatINR(hovered.d[k])}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export function LineTrendChart({ series, xLabels, emptyTitle = 'Not enough history yet', emptyDesc = 'Trend chart will appear once data points are recorded.' }) {
  if (!series || series.length === 0 || !xLabels || xLabels.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDesc} />;
  }

  const allVals = series.flatMap((s) => s.data.filter((v) => v !== null && v !== undefined).map(Number));
  if (allVals.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDesc} />;
  }

  const minVal = Math.min(0, ...allVals);
  const maxVal = Math.max(1, ...allVals);
  const range = maxVal - minVal || 1;

  const width = 640;
  const height = 230;
  const pad = { top: 18, right: 20, bottom: 34, left: 58 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const xFor = (i) =>
    xLabels.length === 1 ? pad.left + plotW / 2 : pad.left + (i / (xLabels.length - 1)) * plotW;
  const yFor = (val) => pad.top + plotH - ((val - minVal) / range) * plotH;

  return (
    <div className="chart-box">
      <div className="chart-legend">
        {series.map((s, idx) => (
          <span key={s.name} className="chart-legend-item">
            <span
              className="chart-legend-dot"
              style={{ background: s.color || PALETTE[idx % PALETTE.length] }}
            />
            {s.name}
          </span>
        ))}
      </div>
      <div className="chart-svg-wrap">
        <svg viewBox={`0 0 ${width} ${height}`} className="chart-svg" role="img">
          {[0, 0.25, 0.5, 0.75, 1].map((t) => {
            const val = minVal + range * t;
            const y = yFor(val);
            return (
              <g key={t}>
                <line x1={pad.left} y1={y} x2={width - pad.right} y2={y} stroke="#e3e8ef" strokeDasharray="3 3" />
                <text x={pad.left - 8} y={y + 4} textAnchor="end" className="chart-axis-text">
                  {series[0]?.isScore ? Math.round(val) : formatCompactINR(val)}
                </text>
              </g>
            );
          })}

          {series.map((s, idx) => {
            const color = s.color || PALETTE[idx % PALETTE.length];
            const pts = s.data
              .map((v, i) => (v === null || v === undefined ? null : `${xFor(i)},${yFor(Number(v))}`))
              .filter(Boolean);
            return (
              <g key={s.name}>
                {pts.length > 1 && (
                  <polyline
                    fill="none"
                    stroke={color}
                    strokeWidth="2.5"
                    strokeDasharray={s.dashed ? '6 4' : ''}
                    points={pts.join(' ')}
                  />
                )}
                {s.data.map((v, i) =>
                  v === null || v === undefined ? null : (
                    <circle key={i} cx={xFor(i)} cy={yFor(Number(v))} r="3.8" fill={color} stroke="#fff" strokeWidth="1.5">
                      <title>{`${xLabels[i]} — ${s.name}: ${s.isScore ? v : formatINR(v)}`}</title>
                    </circle>
                  )
                )}
              </g>
            );
          })}

          {xLabels.map((lbl, i) => {
            const step = Math.max(1, Math.ceil(xLabels.length / 7));
            if (i % step !== 0 && i !== xLabels.length - 1) return null;
            return (
              <text key={lbl + i} x={xFor(i)} y={height - 10} textAnchor="middle" className="chart-axis-text">
                {lbl}
              </text>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

export function DonutChart({ items, labelKey = 'category', valueKey = 'value', emptyTitle = 'No breakdown data', emptyDesc = 'Add records to visualize distribution.' }) {
  const filtered = (items || []).filter((it) => Number(it[valueKey]) > 0);
  if (filtered.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDesc} />;
  }

  const total = filtered.reduce((s, it) => s + Number(it[valueKey]), 0);
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="donut-layout">
      <svg viewBox="0 0 150 150" className="donut-svg" role="img">
        {filtered.map((item, idx) => {
          const val = Number(item[valueKey]);
          const dash = (val / total) * circumference;
          const seg = (
            <circle
              key={item[labelKey]}
              cx="75"
              cy="75"
              r={radius}
              fill="transparent"
              stroke={PALETTE[idx % PALETTE.length]}
              strokeWidth="22"
              strokeDasharray={`${dash} ${circumference - dash}`}
              strokeDashoffset={-offset}
              transform="rotate(-90 75 75)"
            >
              <title>{`${item[labelKey]}: ${formatINR(val)} (${Math.round((val / total) * 100)}%)`}</title>
            </circle>
          );
          offset += dash;
          return seg;
        })}
        <text x="75" y="71" textAnchor="middle" className="donut-total-label">Total</text>
        <text x="75" y="88" textAnchor="middle" className="donut-total-val">{formatCompactINR(total)}</text>
      </svg>

      <div className="donut-legend">
        {filtered.map((item, idx) => {
          const val = Number(item[valueKey]);
          const pct = Math.round((val / total) * 100);
          return (
            <div key={item[labelKey]} className="donut-legend-row">
              <span className="donut-legend-left">
                <span className="chart-legend-dot" style={{ background: PALETTE[idx % PALETTE.length] }} />
                <span className="donut-legend-name">{item[labelKey]}</span>
              </span>
              <span className="donut-legend-val">
                {formatINR(val)} <span className="donut-legend-pct">({pct}%)</span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
