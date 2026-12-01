import React from 'react';
import './ScoreCard.css';

function ScoreCard({ title, value, subtitle, color = 'blue' }) {
  return (
    <div className={`score-card score-card-${color}`}>
      <div className="score-card-header">
        <span className="score-card-title">{title}</span>
      </div>
      <div className="score-card-value">{value}</div>
      {subtitle && <p className="score-card-subtitle">{subtitle}</p>}
    </div>
  );
}

export default ScoreCard;