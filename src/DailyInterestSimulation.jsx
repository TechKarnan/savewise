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

export default function DailyInterestSimulation() {
  const checkingRef = useRef(false);
  const [status, setStatus] = useState('Scheduled estimates are checked while Savewise is open.');
  const [notificationVisible, setNotificationVisible] = useState(false);

  const showDailyNotification = useCallback(() => {
    setNotificationVisible(true);
    window.setTimeout(() => setNotificationVisible(false), 7000);
  }, []);

  const saveDueEstimates = useCallback(() => {
    if (checkingRef.current) return;
    checkingRef.current = true;

    try {
      const now = getZonedDateTime(new Date());
      const entries = getInterestStatementEntries();
      const id = `${now.date}:daily-interest-total`;
      const existingEntry = entries.find(entry => entry.id === id);
      const dailyTotal = configuredBanks.reduce((total, config) => total + config.dailyInterest, 0);
      if (existingEntry) {
        setStatus(`Today’s combined estimate is already saved: ${money.format(dailyTotal)}.`);
        return;
      }

      recordInterestStatementEntry({
        id,
        date: now.date,
        amount: dailyTotal,
        createdAt: new Date().toISOString(),
        calculationMethod: 'effective-daily-compound-v1',
        type: 'daily-total',
        bankLabel: 'All configured banks'
      });

      if (!getInterestStatementEntries().some(entry => entry.id === id)) {
        throw new Error('The daily interest total could not be verified in local storage.');
      }

      setStatus(`Interest credited: ${money.format(dailyTotal)}.`);
      showDailyNotification();
    } catch (error) {
      setStatus(`Could not save today’s estimate: ${error.message}`);
    } finally {
      checkingRef.current = false;
    }
  }, [showDailyNotification]);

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
    notificationVisible ? (
      <div className="daily-interest-toast" role="status" aria-live="polite">
        <span aria-hidden="true">₹</span>
        <div>
          <strong>Interest credited</strong>
          <small>{money.format(configuredBanks.reduce((total, config) => total + config.dailyInterest, 0))}</small>
        </div>
      </div>
    ) : null
  );
}
