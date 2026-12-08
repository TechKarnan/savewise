import React, { useCallback, useEffect, useRef, useState } from 'react';
import { banks } from './Investments.jsx';
import { dailyInterestSimulationConfig } from './dailyInterestSimulationConfig.js';
import {
  getInterestStatementEntries,
  recordInterestStatementEntry
} from './interestStatementStorage.js';
import { calculateDailyInterest } from './interestMath.js';

const money = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2
});
let lastEstimateSavedAt = 0;

const bankById = new Map(banks.map(bank => [bank.id, bank]));
const configuredBanks = dailyInterestSimulationConfig.banks.map(config => {
  const bank = bankById.get(config.bankId);
  if (!bank) {
    throw new Error(`Unknown bank in daily interest configuration: ${config.bankId}`);
  }

  return {
    ...config,
    bank,
    dailyInterest: calculateDailyInterest(config.principal, config.annualRatePercent)
  };
});

function getZonedDateTime(date) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: dailyInterestSimulationConfig.timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));

  return {
    date: `${values.year}-${values.month}-${values.day}`,
    time: `${values.hour}:${values.minute}`
  };
}

function formatTime(time) {
  const [hour, minute] = time.split(':').map(Number);
  const suffix = hour >= 12 ? 'PM' : 'AM';
  return `${hour % 12 || 12}:${String(minute).padStart(2, '0')} ${suffix} IST`;
}

export default function DailyInterestSimulation({ compact = false }) {
  const checkingRef = useRef(false);
  const attemptedEntryIdsRef = useRef(new Set());
  const [status, setStatus] = useState('Scheduled estimates are checked while Savewise is open.');

  const saveDueEstimates = useCallback(() => {
    if (checkingRef.current) return;
    checkingRef.current = true;

    const updateSavedCount = (date, prefix = '') => {
      const entries = getInterestStatementEntries();
      const savedIds = new Set(entries.map(({ id }) => id));
      const todayCount = configuredBanks.filter(config =>
        savedIds.has(`${date}:${config.bankId}:${config.notifyAt}`)
      ).length;
      setStatus(`${prefix}${todayCount} of ${configuredBanks.length} scheduled estimates recorded today.`);
    };

    try {
      const now = getZonedDateTime(new Date());
      const entries = getInterestStatementEntries();
      const savedIds = new Set(entries.map(({ id }) => id));
      const latestSavedEntryAt = entries.reduce((latest, entry) => {
        const createdAt = Date.parse(entry.createdAt);
        return Number.isFinite(createdAt) ? Math.max(latest, createdAt) : latest;
      }, 0);
      lastEstimateSavedAt = Math.max(lastEstimateSavedAt, latestSavedEntryAt);

      const nextConfig = configuredBanks.find(config => {
        const id = `${now.date}:${config.bankId}:${config.notifyAt}`;
        return config.notifyAt <= now.time &&
          !savedIds.has(id) &&
          !attemptedEntryIdsRef.current.has(id);
      });

      if (!nextConfig) {
        updateSavedCount(now.date);
        return;
      }

      const nowMs = Date.now();
      const waitMs = dailyInterestSimulationConfig.checkIntervalMs -
        (nowMs - lastEstimateSavedAt);
      if (waitMs > 0) {
        const seconds = Math.ceil(waitMs / 1000);
        updateSavedCount(now.date, `Next missing estimate will be added in ${seconds} seconds. `);
        return;
      }

      const id = `${now.date}:${nextConfig.bankId}:${nextConfig.notifyAt}`;
      attemptedEntryIdsRef.current.add(id);
      recordInterestStatementEntry({
        id,
        date: now.date,
        bankId: nextConfig.bankId,
        bankLabel: nextConfig.bank.label,
        principal: nextConfig.principal,
        annualRatePercent: nextConfig.annualRatePercent,
        amount: nextConfig.dailyInterest,
        createdAt: new Date().toISOString(),
        calculationMethod: 'effective-daily-compound-v1',
        type: 'scheduled-estimate'
      });

      if (!getInterestStatementEntries().some(entry => entry.id === id)) {
        throw new Error(`The ${nextConfig.bank.label} entry could not be verified in local storage.`);
      }

      lastEstimateSavedAt = Date.now();
      updateSavedCount(now.date, `Saved ${nextConfig.bank.label}. `);
    } catch (error) {
      setStatus(`Could not save scheduled estimates: ${error.message}`);
    } finally {
      checkingRef.current = false;
    }
  }, []);

  useEffect(() => {
    saveDueEstimates();
    const timerId = window.setInterval(
      saveDueEstimates,
      dailyInterestSimulationConfig.checkIntervalMs
    );
    document.addEventListener('visibilitychange', saveDueEstimates);
    window.addEventListener('focus', saveDueEstimates);

    return () => {
      window.clearInterval(timerId);
      document.removeEventListener('visibilitychange', saveDueEstimates);
      window.removeEventListener('focus', saveDueEstimates);
    };
  }, [saveDueEstimates]);

  return (
    <section
      className={compact ? 'daily-interest-header-prompt' : 'daily-interest-simulation'}
      aria-label="Scheduled interest estimates"
    >
      {compact ? (
        <div className="daily-interest-header-prompt-content">
          <span className="daily-interest-header-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="8" />
              <path d="M12 7v5l3 2" />
            </svg>
          </span>
          <div className="daily-interest-header-copy">
            <strong>Scheduled estimates</strong>
            <small role="status">{status} Estimates are saved on this device when you open or return to Savewise.</small>
          </div>
        </div>
      ) : (
        <>
          <div className="daily-interest-simulation-heading">
            <div>
              <span className="daily-interest-simulation-kicker">SCHEDULED ESTIMATES</span>
              <h2 id="dailyInterestSimulationTitle">Daily interest statement entries</h2>
            </div>
          </div>
          <p className="daily-interest-simulation-note" role="status" aria-live="polite">
            {status} Entries are saved locally when each configured time is due and Savewise is open
            or reopened. Missing entries are added one at a time, at least 15 seconds apart. No
            retries or push notifications are sent. Estimates are simulations, not confirmed bank
            credits.
          </p>
          <div className="daily-interest-simulation-list">
            {configuredBanks.map(({ bank, principal, annualRatePercent, notifyAt, dailyInterest }) => (
              <div className="daily-interest-simulation-row" key={bank.id}>
                <strong>{bank.label}</strong>
                <span>{formatTime(notifyAt)}</span>
                <span>{money.format(principal)} · {annualRatePercent}% p.a.</span>
                <b>{money.format(dailyInterest)} / day</b>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
