import React, { useState } from 'react';
import { appUnlockPin } from './appLockConfig.js';
import packageJson from '../package.json';
import {
  FestivalDecoration,
  FestivalEffects
} from './FestivalEffects.jsx';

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
      <FestivalDecoration className="festival-art--login" />
      <FestivalEffects className="festival-effects--login" />
      <svg className="pin-lock-vault" viewBox="0 0 640 640" aria-hidden="true">
        <circle cx="320" cy="320" r="298" fill="#102d24" fillOpacity=".12" stroke="#fff" strokeOpacity=".08" strokeWidth="2" />
        <circle cx="320" cy="320" r="282" fill="none" stroke="#fff" strokeOpacity=".12" strokeWidth="2" />
        <circle cx="320" cy="320" r="254" fill="#173e31" fillOpacity=".34" stroke="#fff" strokeOpacity=".2" strokeWidth="4" />
        <circle cx="320" cy="320" r="224" fill="#1a4a38" fillOpacity=".46" stroke="#fff" strokeOpacity=".13" strokeWidth="2" />
        <circle cx="320" cy="320" r="184" fill="none" stroke="#fff" strokeOpacity=".22" strokeWidth="3" />
        <circle cx="320" cy="320" r="158" fill="#102d24" fillOpacity=".2" stroke="#fff" strokeOpacity=".18" strokeWidth="3" />
        <g stroke="#fff" strokeOpacity=".25" strokeWidth="3" strokeLinecap="round">
          <path d="M320 75v14M320 551v14M75 320h14M551 320h14" />
          <path d="m147 147 10 10m326 326 10 10m0-346-10 10M157 483l-10 10" />
          <path d="M242 103v9m156 416v9M103 242h9m416 156h9M242 537v-9m156-416v-9M537 242h-9M112 398h-9" />
        </g>
        <g stroke="#fff" strokeOpacity=".3" strokeWidth="12" strokeLinecap="round">
          <path d="M320 168v-45M320 517v-45M168 320h-45M517 320h-45" />
          <path d="m212 212-32-32m280 280-32-32m0-216 32-32m-280 280 32-32" />
        </g>
        <g fill="#fff" fillOpacity=".42" stroke="#102d24" strokeOpacity=".45" strokeWidth="5">
          <circle cx="320" cy="68" r="13" /><circle cx="320" cy="572" r="13" />
          <circle cx="68" cy="320" r="13" /><circle cx="572" cy="320" r="13" />
          <circle cx="142" cy="142" r="11" /><circle cx="498" cy="142" r="11" />
          <circle cx="142" cy="498" r="11" /><circle cx="498" cy="498" r="11" />
        </g>
        <circle cx="320" cy="320" r="91" fill="#173e31" fillOpacity=".84" stroke="#fff" strokeOpacity=".4" strokeWidth="6" />
        <circle cx="320" cy="320" r="73" fill="none" stroke="#fff" strokeOpacity=".18" strokeWidth="2" />
        <g className="pin-lock-vault-handle">
          <circle cx="320" cy="320" r="59" fill="none" stroke="#fff" strokeOpacity=".48" strokeWidth="4" />
          <path d="M320 261v13" stroke="#fff" strokeOpacity=".8" strokeWidth="5" strokeLinecap="round" />
          <path d="M320 278v84m-42-42h84m-72-30 60 60m0-60-60 60" fill="none" stroke="#fff" strokeOpacity=".44" strokeWidth="8" strokeLinecap="round" />
          <circle cx="320" cy="320" r="16" fill="#fff" fillOpacity=".62" />
        </g>
      </svg>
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
        <span className="pin-lock-eyebrow">SECURE VAULT · PRIVATE ACCESS</span>
        <h1 id="pinLockTitle">VAULT</h1>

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
          <span>Made with <span className="pin-lock-heart" aria-label="love">♥</span> by Savewise</span>
          <span className="pin-lock-version">App v{packageJson.version}</span>
        </div>
      </section>
    </main>
  );
}
