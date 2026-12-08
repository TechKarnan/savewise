import React, { useState } from 'react';
import { appUnlockPin } from './appLockConfig.js';

const keypadRows = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['clear', '0', 'backspace']
];

export default function PinLockScreen({ onUnlock }) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const submitPin = value => {
    if (value === appUnlockPin) {
      setError('');
      onUnlock();
      return;
    }

    setPin('');
    setError('That PIN didn’t match. Try again.');
  };

  const pressKey = key => {
    setError('');
    if (key === 'clear') {
      setPin('');
      return;
    }
    if (key === 'backspace') {
      setPin(current => current.slice(0, -1));
      return;
    }

    if (pin.length >= 4) return;
    const next = pin + key;
    setPin(next);
    if (next.length === 4) window.setTimeout(() => submitPin(next), 0);
  };

  const handleKeyDown = event => {
    if (/^\d$/.test(event.key)) {
      event.preventDefault();
      pressKey(event.key);
    } else if (event.key === 'Backspace') {
      event.preventDefault();
      pressKey('backspace');
    } else if (event.key === 'Escape') {
      pressKey('clear');
    }
  };

  return (
    <main className="pin-lock-screen" onKeyDown={handleKeyDown}>
      <section className="pin-lock-card" aria-labelledby="pinLockTitle">
        <div className="pin-lock-brand" aria-label="Savewise">
          <span className="pin-lock-brand-mark" aria-hidden="true">✦</span>
          <span>save<strong>wise</strong></span>
        </div>
        <div className="pin-lock-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <rect x="4" y="10" width="16" height="11" rx="2" />
            <path d="M8 10V7a4 4 0 1 1 8 0v3M12 14v3" />
          </svg>
        </div>
        <span className="pin-lock-eyebrow">PRIVATE WORKSPACE</span>
        <h1 id="pinLockTitle">Welcome back</h1>
        <p className="pin-lock-subtitle">Enter your PIN to continue to Savewise</p>

        <div className="pin-lock-dots" role="status" aria-label={`${pin.length} of 4 digits entered`}>
          {[0, 1, 2, 3].map(index => (
            <span
              className={index < pin.length ? 'is-filled' : ''}
              key={index}
            />
          ))}
        </div>
        <p className={`pin-lock-error${error ? ' has-error' : ''}`} aria-live="polite">
          {error || 'Use your 4-digit access PIN'}
        </p>

        <div className="pin-keypad" aria-label="PIN keypad">
          {keypadRows.flatMap((row, rowIndex) => row.map(key => {
            const isAction = key === 'clear' || key === 'backspace';
            const label = key === 'clear'
              ? 'Clear PIN'
              : key === 'backspace'
                ? 'Delete last digit'
                : `Enter ${key}`;
            return (
              <button
                type="button"
                className={`pin-key${isAction ? ' pin-key-action' : ''}`}
                key={`${rowIndex}-${key}`}
                aria-label={label}
                onClick={() => pressKey(key)}
              >
                {key === 'clear'
                  ? 'Clear'
                  : key === 'backspace'
                    ? (
                      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <path d="M9 5H20a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H9l-6-7 6-7Z" />
                        <path d="m12 9 6 6m0-6-6 6" />
                      </svg>
                    )
                    : key}
              </button>
            );
          }))}
        </div>
        <div className="pin-lock-footer">
          <span className="pin-lock-footer-dot" aria-hidden="true" />
          <span>Savewise personal access</span>
        </div>
      </section>
    </main>
  );
}
