import React from 'react';
import { Link } from 'react-router-dom';

function renderInline(text) {
  // Split by markdown links [label](url) and bold **text**
  const parts = [];
  let remaining = String(text || '');
  let key = 0;

  while (remaining.length > 0) {
    const linkMatch = remaining.match(/\[([^\]]+)\]\(([^)]+)\)/);
    const boldMatch = remaining.match(/\*\*([^*]+)\*\*/);
    const italicMatch = remaining.match(/\*([^*]+)\*/);

    const candidates = [
      linkMatch ? { type: 'link', match: linkMatch, index: linkMatch.index } : null,
      boldMatch ? { type: 'bold', match: boldMatch, index: boldMatch.index } : null,
      italicMatch ? { type: 'italic', match: italicMatch, index: italicMatch.index } : null,
    ].filter(Boolean);

    if (candidates.length === 0) {
      parts.push(remaining);
      break;
    }

    candidates.sort((a, b) => a.index - b.index);
    const first = candidates[0];

    if (first.index > 0) {
      parts.push(remaining.slice(0, first.index));
    }

    if (first.type === 'link') {
      const label = first.match[1];
      const href = first.match[2];
      if (href.startsWith('/')) {
        parts.push(
          <Link key={`k-${key++}`} to={href} className="md-link">
            {label}
          </Link>
        );
      } else {
        parts.push(
          <a key={`k-${key++}`} href={href} target="_blank" rel="noopener noreferrer" className="md-link">
            {label}
          </a>
        );
      }
    } else if (first.type === 'bold') {
      parts.push(<strong key={`k-${key++}`}>{first.match[1]}</strong>);
    } else if (first.type === 'italic') {
      parts.push(<em key={`k-${key++}`}>{first.match[1]}</em>);
    }

    remaining = remaining.slice(first.index + first.match[0].length);
  }

  return parts;
}

function SafeMarkdown({ content }) {
  const lines = String(content || '').split(/\r?\n/);
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Table block
    if (line.trim().startsWith('|') && i + 1 < lines.length && lines[i + 1].includes('---')) {
      const headers = line.split('|').slice(1, -1).map((c) => c.trim());
      i += 2; // skip separator
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(lines[i].split('|').slice(1, -1).map((c) => c.trim()));
        i++;
      }
      blocks.push(
        <div key={`tbl-${i}`} className="md-table-wrap">
          <table className="md-table">
            <thead>
              <tr>{headers.map((h, idx) => <th key={idx}>{renderInline(h)}</th>)}</tr>
            </thead>
            <tbody>
              {rows.map((r, rIdx) => (
                <tr key={rIdx}>{r.map((c, cIdx) => <td key={cIdx}>{renderInline(c)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Bullet list
    if (/^\s*[-•]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*[-•]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-•]\s+/, ''));
        i++;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="md-list">
          {items.map((it, idx) => <li key={idx}>{renderInline(it)}</li>)}
        </ul>
      );
      continue;
    }

    // Numbered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+\.\s+/, ''));
        i++;
      }
      blocks.push(
        <ol key={`ol-${i}`} className="md-list">
          {items.map((it, idx) => <li key={idx}>{renderInline(it)}</li>)}
        </ol>
      );
      continue;
    }

    // Headings
    if (line.startsWith('### ')) {
      blocks.push(<h4 key={`h4-${i}`} className="md-h4">{renderInline(line.slice(4))}</h4>);
      i++;
      continue;
    }
    if (line.startsWith('## ')) {
      blocks.push(<h3 key={`h3-${i}`} className="md-h3">{renderInline(line.slice(3))}</h3>);
      i++;
      continue;
    }

    if (!line.trim()) {
      i++;
      continue;
    }

    blocks.push(<p key={`p-${i}`} className="md-p">{renderInline(line)}</p>);
    i++;
  }

  return <div className="safe-md">{blocks}</div>;
}

export default SafeMarkdown;
