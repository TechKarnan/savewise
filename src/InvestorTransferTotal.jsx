import React, { useEffect, useMemo, useState } from 'react';
import {
  getInterestStatementEntries,
  interestStatementUpdatedEvent
} from './interestStatementStorage.js';

const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

export default function InvestorTransferTotal() {
  const [entries, setEntries] = useState([]);
  const [showTotal, setShowTotal] = useState(false);
  const [error, setError] = useState('');
  const totalTransferred = useMemo(
    () => entries.reduce(
      (total, entry) => total + (entry.type === 'demo-transfer' ? entry.amount : 0),
      0
    ),
    [entries]
  );

  useEffect(() => {
    const refresh = () => {
      try {
        setEntries(getInterestStatementEntries());
        setError('');
      } catch (loadError) {
        setError(`Could not load demo transfer total: ${loadError.message}`);
      }
    };

    refresh();
    window.addEventListener(interestStatementUpdatedEvent, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(interestStatementUpdatedEvent, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  return (
    <div className="investor-transfer-total">
      <div>
        <span className="investor-transfer-label">TOTAL TRANSFERRED · DEMO</span>
        <strong aria-live="polite">
          {error ? 'Unavailable' : showTotal ? currency.format(totalTransferred) : '••••••'}
        </strong>
        <span className="investor-transfer-note">
          {error || 'Simulated amount · no real funds transferred'}
        </span>
      </div>
      <button
        type="button"
        className="investor-transfer-toggle"
        onClick={() => setShowTotal(value => !value)}
        aria-label={showTotal ? 'Hide total demo transfers' : 'Show total demo transfers'}
        aria-pressed={showTotal}
      >
        {showTotal ? (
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
