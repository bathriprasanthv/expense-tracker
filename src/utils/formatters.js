export function formatINR(amount, showDecimals = false) {
  const num = Number(amount);
  if (isNaN(num)) return '₹0';
  const abs = Math.abs(num).toLocaleString('en-IN', {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  });
  return num < 0 ? `-₹${abs}` : `₹${abs}`;
}

export function formatCompactINR(amount) {
  const num = Number(amount);
  if (isNaN(num)) return '₹0';
  const abs = Math.abs(num);
  const sign = num < 0 ? '-' : '';
  if (abs >= 10000000) return `${sign}₹${(abs / 10000000).toFixed(2)} Cr`;
  if (abs >= 100000) return `${sign}₹${(abs / 100000).toFixed(2)} L`;
  if (abs >= 1000) return `${sign}₹${(abs / 1000).toFixed(1)}K`;
  return `${sign}₹${Math.round(abs).toLocaleString('en-IN')}`;
}

export function formatDate(dateVal) {
  if (!dateVal) return '—';
  const d = new Date(dateVal);
  if (isNaN(d.getTime())) return String(dateVal).slice(0, 10);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function toInputDate(dateVal) {
  if (!dateVal) return new Date().toISOString().slice(0, 10);
  return String(dateVal).slice(0, 10);
}

export function getDateRangePreset(preset) {
  const end = new Date();
  const start = new Date();
  if (preset === '30d') {
    start.setDate(end.getDate() - 30);
  } else if (preset === '3m') {
    start.setMonth(end.getMonth() - 3);
  } else if (preset === '6m') {
    start.setMonth(end.getMonth() - 6);
  } else if (preset === '12m') {
    start.setFullYear(end.getFullYear() - 1);
  } else {
    return { startDate: '', endDate: '' };
  }
  return {
    startDate: start.toISOString().slice(0, 10),
    endDate: end.toISOString().slice(0, 10),
  };
}

export function exportToCSV(filename, rows) {
  if (!rows || rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const escape = (val) => {
    const s = val === null || val === undefined ? '' : String(val);
    return `"${s.replace(/"/g, '""')}"`;
  };
  const csv = [
    headers.join(','),
    ...rows.map((r) => headers.map((h) => escape(r[h])).join(',')),
  ].join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function printFinancialReport(title, subtitle, summaryPairs, tables) {
  const win = window.open('', '_blank', 'width=960,height=720');
  if (!win) return;

  const summaryHtml = summaryPairs
    .map(
      ([label, value]) =>
        `<div class="stat"><div class="stat-label">${label}</div><div class="stat-val">${value}</div></div>`
    )
    .join('');

  const tablesHtml = tables
    .map(({ heading, columns, rows }) => {
      if (!rows || rows.length === 0) {
        return `<h3>${heading}</h3><p class="empty">No records for selected period.</p>`;
      }
      const thead = columns.map((c) => `<th>${c.label}</th>`).join('');
      const tbody = rows
        .map(
          (r) =>
            `<tr>${columns.map((c) => `<td>${c.render ? c.render(r) : r[c.key] ?? '—'}</td>`).join('')}</tr>`
        )
        .join('');
      return `<h3>${heading}</h3><table><thead><tr>${thead}</tr></thead><tbody>${tbody}</tbody></table>`;
    })
    .join('');

  win.document.write(`
    <!doctype html>
    <html>
      <head>
        <title>${title}</title>
        <style>
          body { font-family: 'Inter', 'Segoe UI', sans-serif; color: #16233b; padding: 32px; line-height: 1.5; }
          h1 { margin: 0 0 4px; font-size: 22px; }
          .sub { color: #4b5a6e; font-size: 13px; margin-bottom: 24px; }
          .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 24px; }
          .stat { border: 1px solid #e3e8ef; border-radius: 8px; padding: 12px; }
          .stat-label { font-size: 11px; text-transform: uppercase; color: #4b5a6e; font-weight: 600; }
          .stat-val { font-size: 18px; font-weight: 700; margin-top: 4px; }
          h3 { margin: 24px 0 8px; font-size: 15px; border-bottom: 1px solid #e3e8ef; padding-bottom: 4px; }
          table { width: 100%; border-collapse: collapse; font-size: 12px; margin-bottom: 16px; }
          th, td { border-bottom: 1px solid #e3e8ef; padding: 8px; text-align: left; }
          th { background: #f3f5f9; font-weight: 700; }
          .empty { color: #8492a6; font-size: 12px; }
          @media print { body { padding: 16px; } }
        </style>
      </head>
      <body>
        <h1>${title}</h1>
        <div class="sub">${subtitle} • Generated on ${new Date().toLocaleDateString('en-IN')}</div>
        <div class="stats">${summaryHtml}</div>
        ${tablesHtml}
        <script>window.onload = function() { window.print(); };</script>
      </body>
    </html>
  `);
  win.document.close();
}
