import React, { useEffect, useMemo, useState } from 'react';
import { appUnlockPin } from './appLockConfig.js';
import { getInterestStatementEntries, recordDemoTransfer } from './interestStatementStorage.js';

const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

export default function StatementPaymentDemo() {
  const [amount, setAmount] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState('');
  const [entries, setEntries] = useState([]);
  const [historyError, setHistoryError] = useState('');
  const [step, setStep] = useState('amount');

  useEffect(() => {
    const refresh = () => {
      try {
        setEntries(getInterestStatementEntries());
        setHistoryError('');
      } catch (loadError) {
        setHistoryError(`Could not load saved estimate balance: ${loadError.message}`);
      }
    };
    refresh();
    window.addEventListener('savewise:interest-statement-updated', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('savewise:interest-statement-updated', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const availableBalance = useMemo(
    () => entries.reduce((balance, entry) =>
      balance + (
        entry.type === 'scheduled-estimate' || entry.type === 'daily-total'
          ? entry.amount
          : -entry.amount
      ), 0),
    [entries]
  );

  const close = () => {
    setIsOpen(false);
    setPin('');
    setError('');
    setReceipt('');
    setStep('amount');
  };

  const submitDemoPayment = () => {
    if (pin !== appUnlockPin) {
      setPin('');
      setError('Incorrect Savewise PIN. Try again.');
      return;
    }

    try {
      const transfer = recordDemoTransfer(numericAmount);
      setReceipt(transfer.id);
      setError('');
    } catch (saveError) {
      setError(`Could not save this demo transfer: ${saveError.message}`);
    }
  };

  const pressPin = digit => {
    setError('');
    if (pin.length >= 4) return;
    const next = pin + digit;
    setPin(next);
  };

  const numericAmount = Number(amount);
  const isAmountValid = Number.isFinite(numericAmount) && numericAmount > 0;

  return (
    <section className="statement-pay-action" aria-label="Make a demo payment">
      <button
        type="button"
        id="statementPayTitle"
        className="statement-pay-trigger"
        onClick={() => {
          setError('');
          setReceipt('');
          setPin('');
          setStep('amount');
          setIsOpen(true);
        }}
        disabled={Boolean(historyError) || availableBalance <= 0}
      >
        Pay
      </button>
      {historyError && <span className="statement-pay-trigger-error" role="alert">{historyError}</span>}

      {isOpen && (
        <div
          className="statement-pay-overlay"
          onMouseDown={event => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <section
            className="statement-pay-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="statementPayDialogTitle"
          >
            <button type="button" className="statement-pay-close" onClick={close} aria-label="Close payment demo">
              ×
            </button>
            <div className="statement-pay-dialog-brand">
              <span className="statement-pay-upi-mark" aria-hidden="true">U</span>
              <span>Payment <small>DEMO</small></span>
            </div>

            {receipt ? (
              <div className="statement-pay-success" role="status">
                <span className="statement-pay-success-icon" aria-hidden="true">✓</span>
                <h2 id="statementPayDialogTitle">Transfer complete</h2>
                <p>This demo transfer was recorded and deducted from your saved estimated interest. No real money moved.</p>
                <div className="statement-pay-receipt">
                  <span>Demo reference · {currency.format(numericAmount)}</span>
                  <strong>{receipt}</strong>
                </div>
                <button type="button" onClick={close}>Done</button>
              </div>
            ) : (
              <>
                <h2 id="statementPayDialogTitle">{step === 'amount' ? 'Pay Preetham Private Limited' : 'Enter your Savewise PIN'}</h2>
                <div className="statement-pay-recipient">
                  <span className="statement-pay-recipient-avatar" aria-hidden="true">PPL</span>
                  <span><strong>Preetham Private Limited</strong><small>Simulated recipient · demo only</small></span>
                  <span className="statement-pay-demo-badge">DEMO</span>
                </div>
                {step === 'amount' ? (
                  <>
                    <div className="statement-pay-balance">
                      <span>Available saved estimated interest</span>
                      <strong>{currency.format(Math.max(0, availableBalance))}</strong>
                    </div>
                    <label className="statement-pay-amount-label" htmlFor="statementPayAmount">Amount</label>
                    <div className="statement-pay-amount-field">
                      <span aria-hidden="true">₹</span>
                      <input
                        id="statementPayAmount"
                        type="number"
                        min="0.01"
                        max={Math.max(0, availableBalance).toFixed(2)}
                        step="0.01"
                        inputMode="decimal"
                        placeholder="0.00"
                        value={amount}
                        onChange={event => setAmount(event.target.value)}
                        required
                      />
                    </div>
                    <p className="statement-pay-simulation-notice">
                      Demo only. No bank or UPI payment is made; the amount will be recorded as a debit in this local statement.
                    </p>
                    <button
                      type="button"
                      className="statement-pay-confirm"
                      disabled={!isAmountValid || numericAmount > availableBalance}
                      onClick={() => {
                        setError('');
                        setStep('pin');
                      }}
                    >
                      Continue
                    </button>
                  </>
                ) : (
                  <>
                    <div className="statement-pay-review-amount">{currency.format(numericAmount)}</div>
                    <p className="statement-pay-simulation-notice">Enter the same 4-digit Savewise app PIN to record this demo transfer.</p>
                    <div className="statement-pay-pin-dots" aria-label={`${pin.length} of 4 PIN digits entered`}>
                      {[0, 1, 2, 3].map(index => (
                        <span className={index < pin.length ? 'is-filled' : ''} key={index} />
                      ))}
                    </div>
                    <p className="statement-pay-error" aria-live="polite">{error || '\u00a0'}</p>
                    <div className="statement-pay-keypad" aria-label="Demo PIN keypad">
                      {'123456789'.split('').map(digit => (
                        <button type="button" key={digit} onClick={() => pressPin(digit)} aria-label={`Enter ${digit}`}>
                          {digit}
                        </button>
                      ))}
                      <button type="button" className="statement-pay-key-action" onClick={() => { setPin(''); setError(''); }}>
                        Clear
                      </button>
                      <button type="button" onClick={() => pressPin('0')} aria-label="Enter 0">0</button>
                      <button
                        type="button"
                        className="statement-pay-key-action"
                        onClick={() => { setPin(current => current.slice(0, -1)); setError(''); }}
                        aria-label="Delete last digit"
                      >
                        ⌫
                      </button>
                    </div>
                    <button
                      type="button"
                      className="statement-pay-confirm"
                      disabled={pin.length !== 4}
                      onClick={submitDemoPayment}
                    >
                      Confirm demo transfer
                    </button>
                    <button type="button" className="statement-pay-cancel" onClick={() => { setStep('amount'); setPin(''); setError(''); }}>Back</button>
                  </>
                )}
                <button type="button" className="statement-pay-cancel" onClick={close}>Cancel</button>
              </>
            )}
          </section>
        </div>
      )}
    </section>
  );
}
