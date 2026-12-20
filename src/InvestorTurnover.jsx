import React, { useState } from 'react';

const formatTurnover = amount => {
  if (amount >= 1e7) return `₹${(amount / 1e7).toFixed(2)} Cr`;
  if (amount >= 1e5) return `₹${(amount / 1e5).toFixed(2)} L`;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
};

export default function InvestorTurnover({ financials }) {
  const [showTurnover, setShowTurnover] = useState(false);
  const turnover = Number.isFinite(financials?.interest)
    ? Math.max(0, financials.interest)
    : null;

  return (
    <div className="investor-turnover">
      <div>
        <span className="investor-turnover-label">TURNOVER</span>
        <div className="investor-turnover-value">
          <strong aria-live="polite">
            {turnover === null ? '—' : showTurnover ? formatTurnover(turnover) : '••••••'}
          </strong>
          {turnover !== null && <span aria-hidden="true">↗</span>}
        </div>
      </div>
      <button
        type="button"
        className="investor-turnover-toggle"
        onClick={() => setShowTurnover(value => !value)}
        aria-label={showTurnover ? 'Hide projected turnover' : 'Show projected turnover'}
        aria-pressed={showTurnover}
      >
        {showTurnover ? (
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8" />
            <path d="M9.9 5.2A10.7 10.7 0 0112 5c5.5 0 9 7 9 7a14 14 0 01-3 3.8M6.2 6.2C3.9 7.7 3 12 3 12s3.5 7 9 7a9.5 9.5 0 004.1-.9" />
          </svg>
        ) : (
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="M3 12s3.5-7 9-7 9 7 9 7-3.5 7-9 7-9-7-9-7z" />
            <circle cx="12" cy="12" r="2.5" />
          </svg>
        )}
      </button>
    </div>
  );
}
