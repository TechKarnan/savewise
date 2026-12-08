import React, { useCallback, useEffect, useRef, useState } from 'react';
import { banks } from './Investments.jsx';
import { dailyInterestSimulationConfig } from './dailyInterestSimulationConfig.js';
import { recordInterestStatementEntry } from './interestStatementStorage.js';
import { calculateDailyInterest } from './interestMath.js';

const money = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2
});

const notificationStateKey = 'savewise.daily-interest-notifications.v1';
const notificationLastSentKey = 'savewise.daily-interest-notifications.last-sent-at.v1';
const notificationRetryDelayMs = 60_000;
const notificationIconBackgrounds = {
  axis: '#97144d',
  canara: '#004b7a',
  idfc: '#9d1d27',
  kotak: '#ffffff',
  ujjivan: '#ffffff'
};
const notificationIconCache = new Map();
const bankById = Object.fromEntries(banks.map(bank => [bank.id, bank]));
const configuredBanks = dailyInterestSimulationConfig.banks.map(config => {
  const bank = bankById[config.bankId];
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

function getScheduledNotificationContent(config) {
  return {
    title: `${config.bank.label} · Interest estimate`,
    body: `Estimated interest: +${money.format(config.dailyInterest)} today. Savewise simulation — not a bank credit.`
  };
}

function getBankNotificationIcon(bank) {
  if (!notificationIconCache.has(bank.id)) {
    const icon = new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => {
        try {
          const size = 192;
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const context = canvas.getContext('2d');
          if (!context) throw new Error('Could not prepare the bank notification icon.');

          context.fillStyle = notificationIconBackgrounds[bank.id] || '#ffffff';
          context.fillRect(0, 0, size, size);
          const sourceSize = image.naturalHeight;
          const sourceWidth = Math.min(image.naturalWidth, sourceSize * (bank.id === 'axis' ? 1.16 : 1));
          context.drawImage(image, 0, 0, sourceWidth, sourceSize, 0, 0, size, size);
          resolve(canvas.toDataURL('image/png'));
        } catch (error) {
          reject(error);
        }
      };
      image.onerror = () => reject(new Error(`Could not load the ${bank.label} logo.`));
      image.src = new URL(bank.logo, window.location.href).href;
    });
    notificationIconCache.set(bank.id, icon);
  }

  return notificationIconCache.get(bank.id);
}

function getNotificationSupport() {
  if (!window.isSecureContext) return 'Notifications require HTTPS (or localhost during development).';
  if (!('Notification' in window)) return 'Browser notifications are not supported in this browser.';
  return '';
}

function showScheduledNotification(content, options) {
  return new Promise((resolve, reject) => {
    const notification = new Notification(content.title, options);
    let settled = false;
    const finish = error => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeoutId);
      if (error) {
        notification.close();
        reject(error);
      } else {
        resolve();
      }
    };
    const timeoutId = window.setTimeout(() => {
      finish(new Error('The browser did not confirm displaying this alert. Check browser and system notification settings.'));
    }, 10_000);

    notification.addEventListener('show', () => finish(), { once: true });
    notification.addEventListener('error', () => {
      finish(new Error('The browser could not display this alert.'));
    }, { once: true });
    notification.onclick = () => window.focus();
  });
}

function getTodayNotificationState(date, storageKey = notificationStateKey) {
  const storedState = localStorage.getItem(storageKey);
  if (!storedState) return {};

  const state = JSON.parse(storedState);
  if (!state || typeof state !== 'object' || Array.isArray(state)) {
    throw new Error('Saved notification history is invalid. Clear this site’s local storage to reset it.');
  }

  const today = state[date];
  return today && typeof today === 'object' && !Array.isArray(today)
    ? today
    : {};
}

function recordNotificationSent(date, bankId, notifyAt, storageKey = notificationStateKey) {
  const storedState = localStorage.getItem(storageKey);
  const state = storedState ? JSON.parse(storedState) : {};
  if (!state || typeof state !== 'object' || Array.isArray(state)) {
    throw new Error('Saved notification history is invalid and could not be updated.');
  }

  state[date] = { ...(state[date] || {}), [bankId]: notifyAt };
  localStorage.setItem(storageKey, JSON.stringify(state));
}

export default function DailyInterestSimulation({ compact = false }) {
  const sectionRef = useRef(null);
  const processingRef = useRef(new Set());
  const retryAfterRef = useRef(new Map());
  const lastNotificationAtRef = useRef(0);
  const checkingRef = useRef(false);
  const [notificationStatus, setNotificationStatus] = useState(() => {
    const supportError = getNotificationSupport();
    if (supportError) return supportError;
    if (Notification.permission === 'granted') return 'Browser notifications are enabled.';
    if (Notification.permission === 'denied') return 'Notifications are blocked in browser settings.';
    return 'Enable notifications to receive a catch-up alert when you open Savewise after a scheduled time.';
  });
  const [notificationPermission, setNotificationPermission] = useState(() =>
    'Notification' in window ? Notification.permission : 'unsupported'
  );

  const checkSchedule = useCallback(async () => {
    if (
      checkingRef.current ||
      !('Notification' in window) ||
      Notification.permission !== 'granted'
    ) {
      return;
    }

    checkingRef.current = true;
    try {
      const now = getZonedDateTime(new Date());
      let sentToday;
      try {
        sentToday = getTodayNotificationState(now.date);
      } catch (error) {
        setNotificationStatus(error.message);
        return;
      }

      const dueNotifications = configuredBanks.filter(({ bankId, notifyAt }) =>
        notifyAt <= now.time &&
        sentToday[bankId] !== notifyAt &&
        !processingRef.current.has(`${now.date}:${bankId}:${notifyAt}`) &&
        (retryAfterRef.current.get(`${now.date}:${bankId}:${notifyAt}`) || 0) <= Date.now()
      ).slice(0, 1);
      if (dueNotifications.length === 0) return;

      const lastSentValue = localStorage.getItem(notificationLastSentKey);
      const storedLastSentAt = lastSentValue === null ? 0 : Number(lastSentValue);
      if (!Number.isFinite(storedLastSentAt)) {
        setNotificationStatus('Saved notification spacing data is invalid. Clear this site’s local storage to reset it.');
        return;
      }

      const nowMs = Date.now();
      const lastNotificationAt = Math.max(lastNotificationAtRef.current, storedLastSentAt);
      if (nowMs - lastNotificationAt < dailyInterestSimulationConfig.checkIntervalMs) return;

      try {
        localStorage.setItem(notificationLastSentKey, String(nowMs));
      } catch (error) {
        setNotificationStatus(`Could not save notification spacing state: ${error.message}`);
        return;
      }
      lastNotificationAtRef.current = nowMs;

      const deliveryErrors = [];
      for (const config of dueNotifications) {
        const notificationKey = `${now.date}:${config.bankId}:${config.notifyAt}`;
        processingRef.current.add(notificationKey);
        try {
          const notification = getScheduledNotificationContent(config);
          const icon = await getBankNotificationIcon(config.bank);
          await showScheduledNotification(notification, {
            body: notification.body,
            icon,
          });
          recordInterestStatementEntry({
            id: `${now.date}:${config.bankId}:${config.notifyAt}`,
            date: now.date,
            bankId: config.bankId,
            bankLabel: config.bank.label,
            principal: config.principal,
            annualRatePercent: config.annualRatePercent,
            amount: config.dailyInterest,
            createdAt: new Date().toISOString(),
            calculationMethod: 'effective-daily-compound-v1',
            type: 'scheduled-estimate'
          });
          recordNotificationSent(now.date, config.bankId, config.notifyAt, notificationStateKey);
          retryAfterRef.current.delete(notificationKey);
          setNotificationStatus(
            `The browser accepted ${config.bank.label}’s scheduled alert. Check system notification settings if no banner appears.`
          );
        } catch (error) {
          retryAfterRef.current.set(notificationKey, Date.now() + notificationRetryDelayMs);
          deliveryErrors.push(`${config.bank.label}: ${error.message}`);
        } finally {
          processingRef.current.delete(notificationKey);
        }
      }

      if (deliveryErrors.length > 0) {
        setNotificationStatus(`Some alerts were not confirmed as displayed: ${deliveryErrors.join('; ')}`);
      }
    } finally {
      checkingRef.current = false;
    }
  }, []);

  useEffect(() => {
    const handlePageReturn = () => {
      if ('Notification' in window) {
        setNotificationPermission(Notification.permission);
      }
      checkSchedule();
    };

    checkSchedule();
    const timerId = window.setInterval(
      checkSchedule,
      dailyInterestSimulationConfig.checkIntervalMs
    );
    document.addEventListener('visibilitychange', handlePageReturn);
    window.addEventListener('focus', handlePageReturn);

    return () => {
      window.clearInterval(timerId);
      document.removeEventListener('visibilitychange', handlePageReturn);
      window.removeEventListener('focus', handlePageReturn);
    };
  }, [checkSchedule]);

  const enableNotifications = async () => {
    const supportError = getNotificationSupport();
    if (supportError) {
      setNotificationStatus(supportError);
      return;
    }

    try {
      const permission = await Notification.requestPermission();
      setNotificationPermission(permission);
      if (permission !== 'granted') {
        setNotificationStatus(permission === 'denied'
          ? 'Notifications are blocked. Allow them in this site’s browser settings to enable alerts.'
          : 'Notification permission was not granted.');
        return;
      }

      setNotificationStatus('Browser notifications are enabled. Checking for any scheduled alerts missed today…');
      await checkSchedule();
    } catch (error) {
      setNotificationStatus(`Could not enable browser notifications: ${error.message}`);
    }
  };

  return (
    <section
      ref={sectionRef}
      className={compact ? 'daily-interest-header-prompt' : 'daily-interest-simulation'}
      aria-label="Daily interest notifications"
    >
      {compact ? (
        <>
          <div className="daily-interest-header-prompt-content">
            <span className="daily-interest-header-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
                <path d="M10 21h4" />
              </svg>
            </span>
            <div className="daily-interest-header-copy">
              <strong>
                {notificationPermission === 'granted'
                  ? 'Daily notifications are on'
                  : notificationPermission === 'denied'
                    ? 'Notifications are blocked'
                    : notificationPermission === 'unsupported'
                      ? 'Browser notifications unavailable'
                      : 'Turn on daily notifications?'}
              </strong>
              {notificationPermission === 'granted' &&
                notificationStatus.startsWith('Some alerts were not confirmed') && (
                  <small role="status">{notificationStatus}</small>
                )}
              {notificationPermission !== 'granted' && (
                <small>
                  {notificationPermission === 'denied'
                    ? 'Allow them in your browser or iPhone settings.'
                    : notificationPermission === 'unsupported'
                      ? getNotificationSupport()
                      : 'Get reminders for missed bank schedules when you open Savewise.'}
                </small>
              )}
            </div>
            {notificationPermission === 'default' && !getNotificationSupport() && (
              <button
                type="button"
                className="daily-interest-header-button"
                onClick={enableNotifications}
              >
                Turn on notifications
              </button>
            )}
            {notificationPermission === 'granted' && (
              <span className="daily-interest-header-enabled">Enabled</span>
            )}
            {notificationPermission === 'denied' && (
              <span className="daily-interest-header-blocked">Blocked</span>
            )}
          </div>
        </>
      ) : (
        <>
          <div className="daily-interest-simulation-heading">
            <div>
              <span className="daily-interest-simulation-kicker">FOREGROUND DEMO</span>
              <h2 id="dailyInterestSimulationTitle">Daily interest notification simulation</h2>
            </div>
          </div>
          <p className="daily-interest-simulation-note" role="status" aria-live="polite">
            {notificationStatus} Scheduled alerts are checked while Savewise is open and again when
            you return to it. Missed bank times trigger once per day. Sent status is stored in this
            browser’s local storage, not in the JavaScript config. iPhone Home Screen notifications
            require iOS 16.4+ and an installed app. Estimates are not confirmed bank credits.
            Sample balances, rates, and IST times are configured in
            <code> dailyInterestSimulationConfig.js</code>.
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
