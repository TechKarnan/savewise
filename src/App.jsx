import React, { useEffect, useState } from 'react';
import Investments, { BankLogo, banks } from './Investments.jsx';
import InvestmentJar from './InvestmentJar.jsx';
import InterestProgress from './InterestProgress.jsx';
import ShareMarket from './ShareMarket.jsx';
import HourglassPage from './HourglassPage.jsx';
import TechIndustryPage from './TechIndustryPage.jsx';
import DailyInterestSimulation from './DailyInterestSimulation.jsx';
import PinLockScreen from './PinLockScreen.jsx';
import StatementPaymentDemo from './StatementPaymentDemo.jsx';
import InvestorTransferTotal from './InvestorTransferTotal.jsx';
import {
  getInterestStatementEntries,
  interestStatementUpdatedEvent
} from './interestStatementStorage.js';
import { getEffectiveDailyRate } from './interestMath.js';
import { dailyInterestSimulationConfig } from './dailyInterestSimulationConfig.js';

const MONTHLY_LIVING_EXPENSES = 15_000;
const CONTRIBUTION_SHARE = 0.1;
const JAR_COVERAGE_SCALE_YEARS = 10;

export default function App() {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [currentView, setCurrentView] = useState(
    () => new URLSearchParams(window.location.search).get('view') || 'dashboard'
  );

  useEffect(() => {
    if (!isUnlocked) return;

    const $ = id => document.getElementById(id);

    const fmt = n =>
      new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
      }).format(Number.isFinite(n) ? n : 0);

    const compact = n => {
      if (n >= 1e7) return '₹' + (n / 1e7).toFixed(2) + ' Cr';
      if (n >= 1e5) return '₹' + (n / 1e5).toFixed(2) + ' L';
      return fmt(n);
    };

    function updateGrowthProgress(element, percentage) {
      const progress = Math.min(100, Math.max(0, percentage));
      element.querySelector('.progress-fill').style.width = progress + '%';
      element.querySelector('.progress-label').textContent =
        progress.toFixed(1) + '%';
      element.classList.toggle('has-centered-fill', progress >= 50);
      element.setAttribute('aria-valuenow', progress.toFixed(1));
    }

    function updateInvestmentJar(principal) {
      const spendableAmount = principal * CONTRIBUTION_SHARE;
      const yearsCovered = spendableAmount
        / (MONTHLY_LIVING_EXPENSES * 12);
      const monthsCovered = yearsCovered * 12;
      const coverageLevel = Math.min(
        yearsCovered / JAR_COVERAGE_SCALE_YEARS,
        1
      ) * 100;
      const formatDurationValue = months => {
        const isAtLeastYear = months >= 12;
        const value = isAtLeastYear ? months / 12 : months;
        return new Intl.NumberFormat('en-IN', {
          maximumFractionDigits: 1
        }).format(value);
      };
      const formatDuration = months => {
        const isAtLeastYear = months >= 12;
        const value = isAtLeastYear ? months / 12 : months;
        const unit = isAtLeastYear
          ? (value === 1 ? 'year' : 'years')
          : (value === 1 ? 'month' : 'months');
        return `${formatDurationValue(months)} ${unit}`;
      };
      $('investmentJarIncome').textContent = compact(spendableAmount);
      $('investmentJarCoverage').textContent = formatDuration(monthsCovered);
      $('investmentJarCoverageLabel').textContent =
        `${formatDurationValue(monthsCovered)} ${monthsCovered >= 12 ? 'yrs' : 'mos'}`;
      const jar = $('investmentJarGlass');
      jar.style.setProperty('--jar-coverage-level', coverageLevel + '%');
      jar.style.setProperty(
        '--jar-remaining-level',
        Math.max(0, 100 - coverageLevel) + '%'
      );
      $('investmentJarNote').textContent =
        'Estimate uses 10% of total contributions as a one-time amount; excludes growth, inflation and taxes.';
    }

    function updateTimeProgress() {
      const now = new Date();
      const startOfDay = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate()
      ).getTime();
      const elapsedToday = (now.getTime() - startOfDay) / 86_400_000;
      const dayPercentage = Math.min(100, Math.max(0, elapsedToday * 100));
      const startOfMonth = new Date(
        now.getFullYear(),
        now.getMonth(),
        1
      ).getTime();
      const startOfNextMonth = new Date(
        now.getFullYear(),
        now.getMonth() + 1,
        1
      ).getTime();
      const elapsedThisMonth =
        (now.getTime() - startOfMonth) /
        (startOfNextMonth - startOfMonth);
      const daysInMonth = new Date(
        now.getFullYear(),
        now.getMonth() + 1,
        0
      ).getDate();
      const daysElapsed = now.getDate();
      const monthPlant = $('monthProgressPlant');
      const monthProgress = Math.min(
        1,
        Math.max(0, (daysElapsed - 1 + elapsedToday) / daysInMonth)
      );
      monthPlant.style.setProperty(
        '--seed-opacity',
        Math.max(0, 1 - monthProgress / 0.12)
      );
      monthPlant.style.setProperty(
        '--sprout-growth',
        Math.min(1, Math.max(0, (monthProgress - 0.08) / 0.18))
      );
      monthPlant.style.setProperty(
        '--sprout-opacity',
        Math.max(0, 1 - Math.max(0, monthProgress - 0.23) / 0.08)
      );
      monthPlant.style.setProperty(
        '--sapling-growth',
        Math.min(1, Math.max(0, (monthProgress - 0.18) / 0.34))
      );
      monthPlant.style.setProperty(
        '--sapling-opacity',
        Math.max(0, 1 - Math.max(0, monthProgress - 0.48) / 0.12)
      );
      monthPlant.style.setProperty(
        '--tree-growth',
        Math.min(1, Math.max(0, (monthProgress - 0.48) / 0.48))
      );
      monthPlant.dataset.harvestReady = String(daysElapsed === daysInMonth);

      const progressItems = [
        {
          barId: 'todayInterestBar',
          detailId: 'todayInterestDetail',
          percentage: elapsedToday * 100,
          ariaDescription: '24-hour day elapsed',
          description: 'of 24 hours elapsed today'
        },
        {
          barId: 'cumulativeInterestBar',
          detailId: 'cumulativeInterestDetail',
          percentage: elapsedThisMonth * 100,
          ariaDescription: 'current month elapsed',
          description: 'of this month elapsed'
        }
      ];

      progressItems.forEach(item => {
        const percentage = Math.min(100, Math.max(0, item.percentage));
        const bar = $(item.barId);
        bar.setAttribute('aria-valuenow', percentage.toFixed(1));
        bar.setAttribute(
          'aria-valuetext',
          percentage.toFixed(1) + '% ' + item.ariaDescription
        );
        updateGrowthProgress(bar, percentage);
        $(item.detailId).textContent =
          percentage.toFixed(1) + '% ' + item.description;
      });
    }

    function updateInterestCalendar(today, cumulativeInterest) {
      const monthTitle = $('interestCalendarMonth');
      const total = $('interestCalendarTotal');
      const daysWithGrowth = $('interestCalendarGrowthDays');
      const calendarDays = $('interestCalendarDays');
      const year = today.getFullYear();
      const month = today.getMonth();
      const dayCount = new Date(year, month + 1, 0).getDate();

      monthTitle.textContent = today.toLocaleDateString('en-IN', {
        month: 'long',
        year: 'numeric'
      });
      total.textContent = compact(cumulativeInterest);

      const cells = [];
      for (let blank = 0; blank < new Date(year, month, 1).getDay(); blank++) {
        const spacer = document.createElement('span');
        spacer.className = 'interest-calendar-spacer';
        spacer.setAttribute('role', 'presentation');
        spacer.setAttribute('aria-hidden', 'true');
        cells.push(spacer);
      }

      for (let date = 1; date <= dayCount; date++) {
        const cell = document.createElement('span');
        const isToday = date === today.getDate();
        cell.dataset.day = String(date);
        cell.className = [
          'interest-calendar-day',
          isToday ? 'is-today' : '',
          date > today.getDate() ? 'is-future' : ''
        ].filter(Boolean).join(' ');
        cell.setAttribute('role', 'listitem');

        const number = document.createElement('span');
        number.className = 'interest-calendar-date';
        number.textContent = String(date);
        cell.appendChild(number);

        cells.push(cell);
      }

      calendarDays.replaceChildren(...cells);
      updateInterestCalendarCompletion();
    }

    function updateInterestCalendarCompletion() {
      const calendarDays = $('interestCalendarDays');
      const daysWithGrowth = $('interestCalendarGrowthDays');
      const now = new Date();
      const year = now.getFullYear();
      const month = now.getMonth();
      const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}-`;
      const requiredBankIds = dailyInterestSimulationConfig.banks.map(({ bankId }) => bankId);
      const savedBanksByDate = new Map();

      let savedEntries;
      try {
        savedEntries = getInterestStatementEntries();
      } catch {
        daysWithGrowth.textContent = 'History unavailable';
        for (const cell of calendarDays.querySelectorAll('.interest-calendar-day')) {
          cell.classList.remove('has-interest');
          cell.querySelector('.interest-calendar-check')?.remove();
          cell.setAttribute('aria-label', `${cell.dataset.day}: notification history unavailable`);
        }
        return;
      }

      for (const entry of savedEntries) {
        if (
          entry.type !== 'scheduled-estimate' ||
          !entry.date.startsWith(monthPrefix) ||
          !requiredBankIds.includes(entry.bankId)
        ) continue;

        if (!savedBanksByDate.has(entry.date)) {
          savedBanksByDate.set(entry.date, new Set());
        }
        savedBanksByDate.get(entry.date).add(entry.bankId);
      }

      let completeDays = 0;
      for (const cell of calendarDays.querySelectorAll('.interest-calendar-day')) {
        const day = Number(cell.dataset.day);
        const dateKey = `${monthPrefix}${String(day).padStart(2, '0')}`;
        const savedBankIds = savedBanksByDate.get(dateKey) || new Set();
        const isComplete = requiredBankIds.every(bankId => savedBankIds.has(bankId));
        const isFuture = day > now.getDate();
        cell.classList.toggle('has-interest', isComplete);
        cell.querySelector('.interest-calendar-check')?.remove();

        if (isComplete) {
          completeDays += 1;
          const check = document.createElement('span');
          check.className = 'interest-calendar-check';
          check.setAttribute('aria-hidden', 'true');
          check.textContent = '✓';
          cell.appendChild(check);
        }

        const progress = `${savedBankIds.size} of ${requiredBankIds.length} bank estimates saved`;
        cell.setAttribute(
          'aria-label',
          `${day}: ${isComplete
            ? 'all bank estimates saved'
            : isFuture
              ? 'upcoming'
              : day === now.getDate()
                ? `today, ${progress}`
                : progress}`
        );
      }

      daysWithGrowth.textContent = `${completeDays} complete ${completeDays === 1 ? 'day' : 'days'}`;
    }

    let interval = 'monthly';
    let model = null;
    let dirty = false;
    let calendarDateKey = '';
    let statementOffset = 0;

    const inputs = [
      'initial',
      'contribution',
      'frequency',
      'rate',
      'years'
    ];

    function addDays(d, n) {
      let x = new Date(d);
      x.setDate(x.getDate() + n);
      return x;
    }

    function isDeposit(day, freq, start, scheduleStart = start) {
      let d = addDays(start, day);
      let anchor = new Date(scheduleStart);
      anchor.setHours(12, 0, 0, 0);
      const offset = Math.round((d.getTime() - anchor.getTime()) / 86_400_000);

      if (offset === 0) return true;

      if (freq === 'daily') return true;
      if (freq === 'weekly') return offset % 7 === 0;

      if (freq === 'monthly') {
        return d.getDate() === 1;
      }

      if (freq === 'yearly') {
        return (
          d.getMonth() === anchor.getMonth() &&
          d.getDate() === anchor.getDate()
        );
      }

      return false;
    }

    function simulate(days, startDate = new Date(), scheduleStartDate = startDate) {
      let initial = Math.max(0, +$('initial').value || 0);
      let c = Math.max(0, +$('contribution').value || 0);
      let freq = $('frequency').value;
      let per = getEffectiveDailyRate($('rate').value);

      let start = new Date(startDate);
      start.setHours(12, 0, 0, 0);
      let scheduleStart = new Date(scheduleStartDate);
      scheduleStart.setHours(12, 0, 0, 0);

      let bal = initial;
      let principal = initial;
      let interest = 0;

      let rows = [];
      let daily = [];

      for (let day = 0; day <= days; day++) {
        const contribution = day > 0 && isDeposit(day, freq, start, scheduleStart)
          ? c
          : 0;
        if (contribution > 0) {
          bal += c;
          principal += c;
        }

        let earned = bal * per;

        bal += earned;
        interest += earned;

        let d = addDays(start, day);

        let row = {
          day,
          date: d,
          balance: bal,
          principal,
          interest,
          earned,
          contribution
        };

        daily.push(row);
      }

      return {
        daily,
        bal,
        principal,
        interest,
        start
      };
    }

    function updateStatement() {
      const monthTitle = $('statementMonth');
      const rowsContainer = $('statementRows');
      const now = new Date();
      const selectedStart = new Date(
        now.getFullYear(),
        now.getMonth() + statementOffset,
        1,
        12
      );
      const isCurrentMonth = statementOffset === 0;
      const isFutureMonth = statementOffset > 0;
      const monthKey = `${selectedStart.getFullYear()}-${String(selectedStart.getMonth() + 1).padStart(2, '0')}`;
      const preciseFmt = new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      });
      const shortTimeFmt = new Intl.DateTimeFormat('en-IN', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
        timeZone: 'Asia/Kolkata'
      });

      monthTitle.textContent = selectedStart.toLocaleDateString('en-IN', {
        month: 'long',
        year: 'numeric'
      });
      $('statementPeriodType').textContent = isCurrentMonth
        ? 'Current month'
        : isFutureMonth
          ? 'No scheduled entries yet'
          : 'Saved notification history';
      $('statementPeriodTypeFoot').textContent = isCurrentMonth
        ? 'Saved during this month’s scheduled alerts'
        : isFutureMonth
          ? 'Entries appear when scheduled alerts trigger'
          : 'Saved notification history';
      $('statementPrev').disabled = statementOffset <= -12;
      $('statementNext').disabled = statementOffset >= 12;
      rowsContainer.replaceChildren();

      const appendMessage = message => {
        const messageRow = document.createElement('tr');
        messageRow.className = 'statement-empty-row';
        const messageCell = document.createElement('td');
        messageCell.className = 'statement-empty';
        messageCell.colSpan = 3;
        messageCell.textContent = message;
        messageRow.appendChild(messageCell);
        rowsContainer.appendChild(messageRow);
      };

      let savedEntries;
      try {
        savedEntries = getInterestStatementEntries();
      } catch (error) {
        $('statementInterest').textContent = preciseFmt.format(0);
        $('statementBankTotals').replaceChildren();
        appendMessage(`Could not load saved estimates: ${error.message}`);
        return;
      }

      const bankById = new Map(banks.map(bank => [bank.id, bank]));
      const selectedEntries = savedEntries
        .filter(entry =>
          entry.type === 'scheduled-estimate' &&
          entry.date.startsWith(`${monthKey}-`) &&
          entry.amount > 0 &&
          bankById.has(entry.bankId)
        )
        .map(entry => {
          const [year, month, day] = entry.date.split('-').map(Number);
          const date = new Date(year, month - 1, day, 12);
          const createdAt = new Date(entry.createdAt);
          if (
            date.getFullYear() !== year ||
            date.getMonth() !== month - 1 ||
            date.getDate() !== day ||
            !Number.isFinite(createdAt.getTime())
          ) {
            return null;
          }
          return { ...entry, date, createdAt, bank: bankById.get(entry.bankId) };
        })
        .filter(Boolean)
        .sort((a, b) => b.createdAt - a.createdAt);
      const selectedTransfers = savedEntries
        .filter(entry =>
          entry.type === 'demo-transfer' &&
          entry.date.startsWith(`${monthKey}-`) &&
          entry.amount > 0
        )
        .map(entry => {
          const [year, month, day] = entry.date.split('-').map(Number);
          const date = new Date(year, month - 1, day, 12);
          const createdAt = new Date(entry.createdAt);
          if (
            date.getFullYear() !== year ||
            date.getMonth() !== month - 1 ||
            date.getDate() !== day ||
            !Number.isFinite(createdAt.getTime())
          ) {
            return null;
          }
          return { ...entry, date, createdAt };
        })
        .filter(Boolean);
      $('statementInterestLabel').textContent = selectedTransfers.length
        ? 'Net saved estimated interest'
        : 'Saved estimated interest';
      const statementEntries = [...selectedEntries, ...selectedTransfers]
        .sort((a, b) => b.createdAt - a.createdAt);
      const totalInterest = selectedEntries.reduce(
        (total, entry) => total + entry.amount,
        0
      ) - selectedTransfers.reduce((total, entry) => total + entry.amount, 0);
      $('statementInterest').textContent = preciseFmt.format(totalInterest);
      const bankTotals = new Map();
      selectedEntries.forEach(entry => {
        bankTotals.set(entry.bankId, (bankTotals.get(entry.bankId) || 0) + entry.amount);
      });
      const bankTotalsContainer = $('statementBankTotals');
      bankTotalsContainer.replaceChildren();
      if (bankTotals.size === 0) {
        const emptySummary = document.createElement('p');
        emptySummary.className = 'statement-bank-totals-empty';
        emptySummary.textContent = 'Bank totals appear after scheduled estimates are saved.';
        bankTotalsContainer.appendChild(emptySummary);
      } else {
        const fragment = document.createDocumentFragment();
        [...bankTotals.entries()]
          .sort(([bankIdA], [bankIdB]) => bankById.get(bankIdA).label.localeCompare(bankById.get(bankIdB).label))
          .forEach(([bankId, amount]) => {
            const bank = bankById.get(bankId);
            const card = document.createElement('div');
            card.className = 'statement-bank-total statement-bank-total-' + bank.id;
            const label = document.createElement('span');
            label.textContent = bank.label;
            const interestLabel = document.createElement('small');
            interestLabel.className = 'statement-bank-interest-label';
            interestLabel.textContent = 'Saved estimate this month';
            const total = document.createElement('strong');
            total.textContent = preciseFmt.format(amount);
            card.append(label, interestLabel, total);
            fragment.appendChild(card);
          });
        bankTotalsContainer.appendChild(fragment);
      }

      if (!statementEntries.length) {
        appendMessage(isFutureMonth
          ? 'No scheduled estimates are saved for this month yet.'
          : 'No scheduled estimates have been saved for this month.');
        return;
      }

      const fragment = document.createDocumentFragment();
      statementEntries.forEach(entry => {
        const row = document.createElement('tr');
        const dateCell = document.createElement('td');
        dateCell.dataset.label = 'Value date';
        const dateLabel = document.createElement('time');
        dateLabel.className = 'statement-row-date';
        dateLabel.dateTime = entry.date.toISOString().slice(0, 10);
        dateLabel.textContent = entry.date.toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric'
        });
        dateCell.append(dateLabel);
        const timeLabel = document.createElement('time');
        timeLabel.className = 'statement-row-time';
        timeLabel.dateTime = entry.createdAt.toISOString();
        timeLabel.textContent = shortTimeFmt.format(entry.createdAt) + ' IST';
        dateCell.appendChild(timeLabel);

        const particulars = document.createElement('td');
        particulars.dataset.label = 'Transaction particulars';
        particulars.className = 'statement-particulars';
        const bankInfo = document.createElement('div');
        bankInfo.className = 'statement-bank-info';
        const bankCopy = document.createElement('span');
        bankCopy.className = 'statement-bank-copy';
        const bankName = document.createElement('strong');
        bankName.textContent = entry.type === 'demo-transfer'
          ? entry.recipient
          : entry.bank.label;
        const transactionType = document.createElement('small');
        transactionType.textContent = entry.type === 'demo-transfer'
          ? 'Demo transfer · no actual money moved'
          : 'Scheduled estimate · saved by Savewise, not a bank transaction';
        bankCopy.append(bankName, transactionType);
        bankInfo.appendChild(bankCopy);
        particulars.appendChild(bankInfo);

        const creditCell = document.createElement('td');
        creditCell.dataset.label = 'Amount (₹)';
        const credit = document.createElement('strong');
        credit.className = entry.type === 'demo-transfer' ? 'statement-debit' : 'statement-credit';
        credit.textContent = `${entry.type === 'demo-transfer' ? '−' : '+'}${preciseFmt.format(entry.amount)}`;
        const creditArrow = document.createElement('span');
        creditArrow.className = entry.type === 'demo-transfer' ? 'statement-debit-arrow' : 'statement-credit-arrow';
        creditArrow.setAttribute('aria-hidden', 'true');
        creditArrow.textContent = entry.type === 'demo-transfer' ? '↗' : '↙';
        const creditAmount = document.createElement('span');
        creditAmount.className = entry.type === 'demo-transfer'
          ? 'statement-credit-amount statement-debit-amount'
          : 'statement-credit-amount';
        creditAmount.append(creditArrow, credit);
        creditCell.appendChild(creditAmount);
        row.append(dateCell, particulars, creditCell);
        fragment.appendChild(row);
      });
      rowsContainer.appendChild(fragment);
    }

    function periodGroups(daily, kind) {
      let groups = [];
      let keyPrev = '';
      let g = null;

      for (let r of daily) {
        let d = r.date;
        let key;

        if (kind === 'daily') {
          key = 'd' + r.day;
        } else if (kind === 'weekly') {
          key = 'w' + Math.floor(r.day / 7);
        } else if (kind === 'monthly') {
          key = d.getFullYear() + '-' + d.getMonth();
        } else {
          key = 'y' + d.getFullYear();
        }

        if (key !== keyPrev) {
          g = {
            label:
              kind === 'daily'
                ? 'Day ' + (r.day + 1)
                : kind === 'weekly'
                ? 'Week ' + (Math.floor(r.day / 7) + 1)
                : kind === 'monthly'
                ? d.toLocaleDateString('en-IN', {
                    month: 'short',
                    year: '2-digit'
                  })
                : 'Year ' +
                  (
                    d.getFullYear() -
                    daily[0].date.getFullYear() +
                    1
                  ),

            value: 0,
            day: r.day
          };

          groups.push(g);
          keyPrev = key;
        }

        g.value += r.earned;
      }

      return groups;
    }

    function draw(canvas, series, opts = {}) {
      let rect = canvas.getBoundingClientRect();

      let w = Math.max(280, rect.width);
      let h = Math.max(180, rect.height);

      let dpr = Math.min(2, window.devicePixelRatio || 1);

      canvas.width = w * dpr;
      canvas.height = h * dpr;

      let ctx = canvas.getContext('2d');

      ctx.scale(dpr, dpr);

      let pad = {
        l: 62,
        r: 12,
        t: 13,
        b: 38
      };

      let cw = w - pad.l - pad.r;
      let ch = h - pad.t - pad.b;

      ctx.clearRect(0, 0, w, h);

      let vals = series.flatMap(s =>
        s.values.map(p => p.y)
      );

      let max = Math.max(1, ...vals);

      let nice =
        Math.pow(
          10,
          Math.floor(Math.log10(max))
        );

      let top =
        Math.ceil((max / nice) * 1.12) * nice;

      ctx.font = '10px system-ui';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';

      for (let i = 0; i <= 4; i++) {
        let v = (top * i) / 4;

        let y =
          pad.t +
          ch -
          (ch * i) / 4;

        ctx.strokeStyle = '#edf1f6';
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.moveTo(pad.l, y);
        ctx.lineTo(w - pad.r, y);
        ctx.stroke();

        ctx.fillStyle = '#8290a4';

        ctx.fillText(
          v >= 1e6
            ? '₹' + (v / 1e6).toFixed(1) + 'm'
            : v >= 1000
            ? '₹' + (v / 1000).toFixed(0) + 'k'
            : '₹' + Math.round(v),
          pad.l - 8,
          y
        );
      }

      let n = Math.max(
        ...series.map(s => s.values.length),
        1
      );

      let step = cw / n;

      if (opts.bars) {
        let s = series[0];

        let bw = Math.max(
          1,
          Math.min(24, step * 0.66)
        );

        s.values.forEach((p, i) => {
          let bh = (p.y / top) * ch;

          let x =
            pad.l +
            i * step +
            (step - bw) / 2;

          let y =
            pad.t +
            ch -
            bh;

          ctx.fillStyle = '#16a477';

          ctx.beginPath();

          let r = Math.min(5, bw / 2);

          if (typeof ctx.roundRect === 'function') {
            ctx.roundRect(
              x,
              y,
              bw,
              bh,
              [r, r, 0, 0]
            );
          } else {
            ctx.moveTo(x + r, y);
            ctx.lineTo(x + bw - r, y);

            ctx.quadraticCurveTo(
              x + bw,
              y,
              x + bw,
              y + r
            );

            ctx.lineTo(
              x + bw,
              y + bh
            );

            ctx.lineTo(x, y + bh);

            ctx.lineTo(x, y + r);

            ctx.quadraticCurveTo(
              x,
              y,
              x + r,
              y
            );

            ctx.closePath();
          }

          ctx.fill();
        });
      } else {
        const totalSeries = opts.growth
          ? series.find(item => item.name === 'Total balance')
          : null;

        if (totalSeries?.values.length) {
          const points = totalSeries.values.map((point, index) => ({
            x: pad.l + (totalSeries.values.length === 1 ? cw / 2 : (index / (totalSeries.values.length - 1)) * cw),
            y: pad.t + ch - (point.y / top) * ch
          }));
          const area = ctx.createLinearGradient(0, pad.t, 0, pad.t + ch);
          area.addColorStop(0, 'rgba(22, 135, 95, .22)');
          area.addColorStop(1, 'rgba(22, 135, 95, .015)');
          ctx.beginPath();
          ctx.moveTo(points[0].x, pad.t + ch);
          points.forEach(point => ctx.lineTo(point.x, point.y));
          ctx.lineTo(points[points.length - 1].x, pad.t + ch);
          ctx.closePath();
          ctx.fillStyle = area;
          ctx.fill();
        }

        series.forEach(s => {
          const points = s.values.map((p, i) => ({
            x: pad.l + (s.values.length === 1 ? cw / 2 : (i / (s.values.length - 1)) * cw),
            y: pad.t + ch - (p.y / top) * ch
          }));

          ctx.beginPath();

          points.forEach((point, i) => {
            if (i === 0) {
              ctx.moveTo(point.x, point.y);
            } else {
              const previous = points[i - 1];
              const midX = (previous.x + point.x) / 2;
              const midY = (previous.y + point.y) / 2;
              ctx.quadraticCurveTo(previous.x, previous.y, midX, midY);
            }
          });
          if (points.length > 1) {
            const last = points[points.length - 1];
            ctx.lineTo(last.x, last.y);
          }

          ctx.strokeStyle = s.color;
          ctx.lineWidth = s.width || 2.5;
          ctx.lineJoin = 'round';
          ctx.lineCap = 'round';

          ctx.stroke();

          if (opts.growth && s.name === 'Total balance') {
            const last = points[points.length - 1];
            ctx.beginPath();
            ctx.arc(last.x, last.y, 7, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(8, 121, 83, .18)';
            ctx.fill();
            ctx.beginPath();
            ctx.arc(last.x, last.y, 3.5, 0, Math.PI * 2);
            ctx.fillStyle = s.color;
            ctx.fill();
            ctx.font = '700 10px system-ui';
            const label = 'Projected ' + compact(s.values[s.values.length - 1]?.y || 0);
            const labelWidth = ctx.measureText(label).width + 16;
            const labelX = Math.max(pad.l, last.x - labelWidth - 10);
            const labelY = Math.max(pad.t + 3, last.y - 28);
            ctx.fillStyle = '#e8f5ed';
            ctx.beginPath();
            if (typeof ctx.roundRect === 'function') {
              ctx.roundRect(labelX, labelY, labelWidth, 20, 7);
            } else {
              ctx.rect(labelX, labelY, labelWidth, 20);
            }
            ctx.fill();
            ctx.fillStyle = '#0c6045';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillText(label, labelX + 8, labelY + 10);
          }
        });
      }

      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#8290a4';

      let count = Math.min(
        opts.bars ? Math.min(6, n) : 6,
        n
      );

      for (let j = 0; j < count; j++) {
        let i = Math.round(
          (j * (n - 1)) /
            Math.max(1, count - 1)
        );

        let x = opts.bars
          ? pad.l + (i + 0.5) * step
          : pad.l + (n === 1 ? cw / 2 : (i / (n - 1)) * cw);

        let label =
          series[0].values[i]?.label || '';

        ctx.fillText(label, x, h - pad.b + 12);
      }

      // Touch-friendly tooltip
      let wrap = canvas.parentElement;

      let tip =
        wrap.querySelector('.chart-tooltip');

      if (!tip) {
        tip = document.createElement('div');
        tip.className = 'chart-tooltip';
        wrap.appendChild(tip);
      }

      tip.style.cssText =
        'display:none;position:absolute;z-index:5;pointer-events:none;background:#142238;color:#fff;border-radius:9px;padding:9px 11px;font:12px/1.5 system-ui;box-shadow:0 5px 18px #14223830;min-width:112px;max-width:190px;white-space:normal';

      function showAt(clientX) {
        let cr =
          canvas.getBoundingClientRect();

        let localX =
          clientX - cr.left;

        if (
          localX < pad.l ||
          localX > w - pad.r
        ) {
          tip.style.display = 'none';
          return;
        }

        let idx;

        if (opts.bars) {
          idx = Math.max(
            0,
            Math.min(
              n - 1,
              Math.floor(
                (localX - pad.l) / step
              )
            )
          );
        } else {
          idx = Math.max(
            0,
            Math.min(
              n - 1,
              Math.round(
                ((localX - pad.l) /
                  cw) *
                  (n - 1)
              )
            )
          );
        }

        let label =
          series[0].values[idx]?.label ||
          '';

        let lines = series
          .map(s => {
            let point =
              s.values[
                Math.min(
                  idx,
                  s.values.length - 1
                )
              ];

            return (
              '<div style="display:flex;gap:8px;justify-content:space-between">' +
              '<span>' +
              (s.name || 'Value') +
              '</span>' +
              '<b>' +
              fmt(point?.y || 0) +
              '</b>' +
              '</div>'
            );
          })
          .join('');

        tip.innerHTML =
          '<div style="font-weight:800;margin-bottom:3px;color:#9de8c9">' +
          label +
          '</div>' +
          lines;

        tip.style.display = 'block';

        let left = Math.max(
          5,
          Math.min(
            w - tip.offsetWidth - 5,
            localX + 10
          )
        );

        let topPos = opts.bars
          ? Math.max(
              5,
              pad.t +
                ch -
                (
                  (series[0].values[idx]?.y ||
                    0) /
                  top
                ) *
                  ch -
                tip.offsetHeight -
                8
            )
          : 12;

        tip.style.left =
          left + 'px';

        tip.style.top =
          topPos + 'px';
      }

      canvas.onmousemove = e =>
        showAt(e.clientX);

      canvas.onmouseleave = () => {
        tip.style.display = 'none';
      };

      canvas.ontouchstart = e => {
        if (e.touches[0]) {
          showAt(
            e.touches[0].clientX
          );
        }
      };

      canvas.ontouchmove = e => {
        if (e.touches[0]) {
          showAt(
            e.touches[0].clientX
          );
        }
      };

      canvas.ontouchend = () => {
        setTimeout(() => {
          tip.style.display = 'none';
        }, 1800);
      };
    }

    function render() {
      const yearsInput = $('years');
      if (!yearsInput) return;
      dirty = false;

      let years = Math.max(
        0.1,
        Math.min(
          50,
          +yearsInput.value || 5
        )
      );

      let days = Math.max(
        1,
        Math.round(years * 365)
      );

      let sim = simulate(days);
      let daily = sim.daily;
      let today = new Date();
      today.setHours(12, 0, 0, 0);
      calendarDateKey = [
        today.getFullYear(),
        today.getMonth(),
        today.getDate()
      ].join('-');
      let monthStart = new Date(
        today.getFullYear(),
        today.getMonth(),
        1,
        12
      );
      let elapsedMonthDays = today.getDate() - 1;
      let daysInMonth = new Date(
        today.getFullYear(),
        today.getMonth() + 1,
        0
      ).getDate();
      let monthToDateSim = simulate(elapsedMonthDays, monthStart);
      let fullMonthSim = simulate(daysInMonth - 1, monthStart);
      let todayInterest =
        monthToDateSim.daily[monthToDateSim.daily.length - 1].earned;
      let cumulativeInterest = monthToDateSim.interest;
      let projectedMonthInterest = fullMonthSim.interest;

      updateInvestmentJar(sim.principal);
      updateInterestProgress(
        todayInterest,
        cumulativeInterest,
        projectedMonthInterest
      );
      updateInterestCalendar(today, cumulativeInterest);

      model = sim;

      let end = sim.bal;
      let interest = sim.interest;
      let principal = sim.principal;

      $('final').textContent =
        compact(end);

      $('finalDetail').textContent =
        'After ' + years + ' years';
      const heroProjected = $('heroProjected');
      if (heroProjected) heroProjected.textContent = compact(end);

      $('principal').textContent =
        compact(principal);

      $('interest').textContent =
        compact(interest);

      if ($('engineInterestValue')) {
        $('engineInterestValue').innerHTML =
          compact(interest) + ' <em>↗</em>';
      }

      if ($('engineBalanceValue')) {
        $('engineBalanceValue').innerHTML =
          compact(end) + ' <em>↗</em>';
      }

      $('growth').textContent =
        (
          principal
            ? (interest / principal) * 100
            : 0
        ).toFixed(1) + '%';

      $('endBadge').textContent =
        years + '-year outlook';

      let groups =
        periodGroups(
          daily,
          interval
        );

      let visible = groups;

      draw(
        $('interestChart'),
        [
          {
            name: 'Interest earned',
            values: visible.map(g => ({
              x: g.day,
              y: g.value,
              label: g.label
            }))
          }
        ],
        {
          bars: true
        }
      );

      let stride = Math.max(
        1,
        Math.ceil(
          daily.length / 160
        )
      );

      let sample =
        daily.filter(
          (r, i) =>
            i % stride === 0 ||
            i === daily.length - 1
        );

      let labels =
        sample.map((r, i) => ({
          x: r.day,
          y: r.principal,
          label:
            r.day === 0
              ? 'Start'
              : r.date.toLocaleDateString(
                  'en-IN',
                  {
                    month: 'short',
                    year: '2-digit'
                  }
                )
        }));

      draw(
        $('growthChart'),
        [
          {
            name: 'Your contributions',
            color: '#7594e8',
            values: labels
          },
          {
            name: 'Interest earned',
            color: '#72bd91',
            values: sample.map(r => ({
              x: r.day,
              y: r.interest,
              label: ''
            }))
          },
          {
            name: 'Total balance',
            color: '#087953',
            width: 3.5,
            values: sample.map(r => ({
              x: r.day,
              y: r.balance,
              label:
                r.day === 0
                  ? 'Start'
                  : r.date.toLocaleDateString(
                      'en-IN',
                      {
                        month: 'short',
                        year: '2-digit'
                      }
                    )
            }))
          }
        ],
        { growth: true }
      );

      let gardenMessage =
        'Your investments are quietly becoming a growth engine.';

      let gardenSub =
        'Savings from all your banks are working together to create future returns.';

      $('gardenMessage').textContent =
        gardenMessage;

      $('gardenSub').textContent =
        gardenSub;

      function updateInterestProgress(
        todayInterest,
        cumulativeInterest,
        projectedMonthInterest
      ) {
        $('monthlyInterestForecastValue').textContent =
          compact(projectedMonthInterest);
        $('monthlyInterestForecastDetail').textContent =
          'Estimated for all ' + daysInMonth + ' days of this month.';

        $('todayInterestValue').textContent = compact(todayInterest);
        $('cumulativeInterestValue').textContent = compact(cumulativeInterest);
        updateTimeProgress();
      }

      updateStatement();
    }

    inputs.forEach(id =>
      $(id).addEventListener(
        'input',
        () => {
          dirty = true;

          $('calculationStatus').textContent =
            'Inputs changed — press Calculate savings to update your results.';
        }
      )
    );

    $('calculateBtn').addEventListener(
      'click',
      () => {
        const numericIds = [
          'initial',
          'contribution',
          'rate',
          'years'
        ];

        const invalid =
          numericIds.find(
            id =>
              $(id).value === '' ||
              !Number.isFinite(
                Number($(id).value)
              ) ||
              Number($(id).value) < 0
          );

        if (invalid) {
          $('calculationStatus').textContent =
            'Please enter valid non-negative values in all fields.';

          $(invalid).focus();

          return;
        }

        if (
          Number($('years').value) <= 0 ||
          Number($('years').value) > 50 ||
          Number($('rate').value) > 100
        ) {
          $('calculationStatus').textContent =
            'Duration must be greater than 0 and at most 50 years, and annual interest at most 100%.';

          return;
        }

        render();
        syncPageFromUrl();

        $('calculationStatus').textContent =
          'Calculated using all current inputs.';
      }
    );

    function syncPageFromUrl() {
      const currentView = new URLSearchParams(window.location.search).get('view');
      const showingStatement = currentView === 'statement';
      const showingShares = currentView === 'shares';
      const showingHourglass = currentView === 'hourglass';
      const showingTechPulse = currentView === 'tech';
      setCurrentView(currentView || 'dashboard');
      $('dashboardPage').hidden = showingStatement || showingShares || showingHourglass || showingTechPulse;
      $('bankStatementPage').hidden = !showingStatement;
      $('shareMarketPage').hidden = !showingShares;
      $('hourglassPage').hidden = !showingHourglass;
      $('techPulsePage').hidden = !showingTechPulse;
      document.title = showingStatement
        ? 'Estimated Interest Statement — Savewise'
        : showingShares
          ? 'Bank Loans & Deposits — Savewise'
          : showingHourglass
            ? 'Steady Investment Growth — Savewise'
            : showingTechPulse
              ? 'Technology Industry Intelligence — Savewise'
            : 'Savewise — Savings Growth Tracker';
      if (showingStatement) updateStatement();
    }

    document.querySelectorAll('[data-page-link]').forEach(link => {
      link.addEventListener('click', event => {
        event.preventDefault();
        const view = link.dataset.pageLink;
        const url = new URL(window.location.href);
        if (view === 'statement' || view === 'shares' || view === 'hourglass' || view === 'tech') {
          url.searchParams.set('view', view);
        } else {
          url.searchParams.delete('view');
        }
        window.history.pushState({}, '', url);
        syncPageFromUrl();
        window.scrollTo(0, 0);
      });
    });

    window.addEventListener('popstate', syncPageFromUrl);
    const handleInterestStatementChange = () => {
      updateStatement();
      updateInterestCalendarCompletion();
    };
    window.addEventListener(interestStatementUpdatedEvent, handleInterestStatementChange);
    window.addEventListener('storage', handleInterestStatementChange);

    $('statementPrev').addEventListener('click', () => {
      statementOffset = Math.max(-12, statementOffset - 1);
      updateStatement();
    });

    $('statementNext').addEventListener('click', () => {
      statementOffset = Math.min(12, statementOffset + 1);
      updateStatement();
    });

    document
      .querySelectorAll(
        '#intervals button'
      )
      .forEach(b =>
        b.addEventListener(
          'click',
          () => {
            interval = b.dataset.v;

            document
              .querySelectorAll(
                '#intervals button'
              )
              .forEach(x =>
                x.classList.toggle(
                  'active',
                  x === b
                )
              );

            if (dirty) {
              const numericIds = [
                'initial',
                'contribution',
                'rate',
                'years'
              ];

              const invalid =
                numericIds.find(
                  id =>
                    $(id).value === '' ||
                    !Number.isFinite(
                      Number($(id).value)
                    ) ||
                    Number($(id).value) < 0
                );

              if (invalid) {
                $('calculationStatus').textContent =
                  'Please enter valid non-negative values in all fields before changing the chart.';

                $(invalid).focus();

                return;
              }

              if (
                Number($('years').value) <= 0 ||
                Number($('years').value) > 50 ||
                Number($('rate').value) > 100
              ) {
                $('calculationStatus').textContent =
                  'Check duration and annual interest before changing the chart.';

                return;
              }

              render();

              $('calculationStatus').textContent =
                'Calculated using all current inputs.';
            } else {
              render();
              syncPageFromUrl();
            }
          }
        )
      );

    let resizeTimer;

    window.addEventListener(
      'resize',
      () => {
        clearTimeout(resizeTimer);

        resizeTimer = setTimeout(() => {
          if (!dirty) render();
        }, 100);
      }
    );

    render();
    syncPageFromUrl();

    $('calculationStatus').textContent =
      'Showing default results. Change any input and press Calculate savings to recalculate.';

    const interestProgressTimer = window.setInterval(() => {
      updateTimeProgress();
      const now = new Date();
      const currentCalendarDate = [
        now.getFullYear(),
        now.getMonth(),
        now.getDate()
      ].join('-');
      if (currentCalendarDate !== calendarDateKey && !dirty) render();
    }, 1_000);

    return () => {
      window.clearInterval(interestProgressTimer);
      window.removeEventListener('popstate', syncPageFromUrl);
      window.removeEventListener(interestStatementUpdatedEvent, handleInterestStatementChange);
      window.removeEventListener('storage', handleInterestStatementChange);
    };
  }, [isUnlocked]);

  if (!isUnlocked) {
    return (
      <PinLockScreen
        onUnlock={() => {
          const url = new URL(window.location.href);
          url.searchParams.delete('view');
          window.history.replaceState({}, '', url);
          setCurrentView('dashboard');
          setIsUnlocked(true);
        }}
      />
    );
  }

  return (
    <>
      <div id="dashboardPage">
      <header>
        <div className="top">
          <div className="brand">
            ✦ save<span>wise</span>
          </div>

          <a className="top-statement-link" href="?view=statement" data-page-link="statement">
            Bank interest statement <span aria-hidden="true">↗</span>
          </a>

          <div className="tag">
            UPSKILL · EARN · INVEST
          </div>
        </div>

        <DailyInterestSimulation compact />

        <div className="hero">
          <div className="eyebrow">
            YOUR PERSONAL WEALTH DASHBOARD
          </div>

          <div className="hero-title-row">
            <div>
              <h1>
                Upskill today. Invest more tomorrow.
              </h1>
              <p>
                Build valuable skills, grow your earning potential, and invest consistently
                to create a stronger financial future.
              </p>
            </div>

            <div className="hero-growth-card">
              <span>Your plan could reach</span>
              <strong><b id="heroProjected">—</b><em aria-label="Growing">↗</em></strong>
              <small><i></i> Keep investing. Stay consistent.</small>
            </div>
          </div>
        </div>
      </header>

      <main>
        <div className="grid">

          <div className="sidebar-column">
          <aside className="panel">
            <h2>
              Build your savings plan
            </h2>

            <p className="sub">
              Adjust your numbers to explore
              what’s possible.
            </p>

            <section
              className="interest-calendar"
              aria-label="Estimated interest calendar"
            >
              <div className="interest-calendar-heading">
                <div>
                  <span className="interest-calendar-kicker">
                    BANK ESTIMATE TRACKER
                  </span>
                  <h3 id="interestCalendarMonth"></h3>
                </div>
                <span className="interest-calendar-growth" id="interestCalendarGrowthDays"></span>
              </div>
              <div className="interest-calendar-summary">
                <strong id="interestCalendarTotal">₹0</strong>
                <span>estimated interest earned this month</span>
              </div>
              <div className="interest-calendar-weekdays" aria-hidden="true">
                <span>S</span><span>M</span><span>T</span><span>W</span>
                <span>T</span><span>F</span><span>S</span>
              </div>
              <div
                className="interest-calendar-days"
                id="interestCalendarDays"
                role="list"
                aria-label="Current month interest accrual"
              ></div>
              <p className="interest-calendar-note">
                ✓ marks a day after saved estimates are recorded for all five banks.
              </p>
            </section>

            <Investments
              onTotalChange={total => {
                const initialInput = document.getElementById('initial');
                if (!initialInput) return;
                initialInput.value = String(1225000 + total);
                initialInput.dispatchEvent(
                  new Event('input', { bubbles: true })
                );
              }}
            />

            <div className="field initial-total-field">
              <label htmlFor="initial">
                Initial investments
                <span className="hint">
                  ₹
                </span>
              </label>

              <input
                id="initial"
                type="number"
                min="0"
                step="1000"
                defaultValue="1225000"
                readOnly
                aria-describedby="initialInvestmentsHelp"
              />
              <small id="initialInvestmentsHelp" className="field-help">
                Automatically totaled from your bank investments.
              </small>
            </div>

            <div className="field">
              <label htmlFor="contribution">
                Regular contribution
                <span className="hint">
                  ₹ per period
                </span>
              </label>

              <input
                id="contribution"
                type="number"
                min="0"
                step="500"
                defaultValue="100000"
              />
            </div>

            <div className="field">
              <label htmlFor="frequency">
                Contribution frequency
              </label>

              <select
                id="frequency"
                defaultValue="monthly"
              >
                <option value="daily">
                  Daily
                </option>

                <option value="weekly">
                  Weekly
                </option>

                <option value="monthly">
                  Monthly
                </option>

                <option value="yearly">
                  Yearly
                </option>
              </select>
            </div>

            <div className="pair">

              <div className="field">
                <label htmlFor="rate">
                  Annual interest
                </label>

                <input
                  id="rate"
                  type="number"
                  min="0"
                  max="100"
                  step=".1"
                  defaultValue="6.5"
                />
              </div>

              <div className="field">
                <label htmlFor="years">
                  Duration (years)
                </label>

                <input
                  id="years"
                  type="number"
                  min=".1"
                  max="50"
                  step=".5"
                  defaultValue="1"
                />
              </div>

            </div>

            <div className="note">
              <b>
                Calculation assumption
              </b>

              <br />

              Interest compounds daily using
              an effective daily rate of
              (1 + annual rate)
              <sup>1/365</sup>
              − 1. Contributions are added
              at the start of each contribution
              period (including today for the
              first period), then earn interest.
              A 365-day year is used; leap days
              are treated as ordinary days.
            </div>

            <button
              type="button"
              id="calculateBtn"
              className="calculate-btn"
            >
              Calculate my growth
            </button>

            <div
              id="calculationStatus"
              className="calculation-status"
              role="status"
              aria-live="polite"
            >
              Update your inputs, then select
              Calculate savings.
            </div>

          </aside>
          <section className="investor-card" aria-label="Your investor profile">
            <div className="investor-card-top">
              <span className="investor-card-mark" aria-hidden="true">↗</span>
              <div>
                <span className="investor-card-label">YOUR PERSONAL WEALTH VENTURE</span>
                <h2>Evergreen Capital</h2>
              </div>
              <span className="investor-card-motto">UPSKILL · EARN · INVEST</span>
            </div>
            <div className="investor-card-bottom">
              <div>
                <strong>Preetham M.N</strong>
                <span>Founder &amp; Investor</span>
              </div>
              <p>Building a brighter future, one investment at a time.</p>
            </div>
            <InvestorTransferTotal />
          </section>
          </div>

          <div className="right">

            <div className="metrics">

              <div className="metric primary">
                <div className="label">
                  Projected final savings
                </div>

                <div
                  className="value"
                >
                  <span id="final">—</span><em aria-label="Projected growth">↗</em>
                </div>

                <div
                  className="detail"
                  id="finalDetail"
                >
                  At the end of your plan
                </div>
              </div>

              <div className="metric">
                <div className="label">
                  Your total contributions
                </div>

                <div
                  className="value"
                >
                  <span id="principal">—</span><em aria-label="Total invested">↗</em>
                </div>

                <div className="detail">
                  Initial savings + deposits
                </div>
              </div>

              <div className="metric">
                <div className="label">
                  Interest earned
                </div>

                <div
                  className="value"
                >
                  <span id="interest">—</span><em aria-label="Interest growing">↗</em>
                </div>

                <div className="detail">
                  Growth from compounding
                </div>
              </div>

              <div className="metric">
                <div className="label">
                  Overall growth
                </div>

                <div
                  className="value"
                >
                  <span id="growth">—</span><em aria-label="Growth rate">↗</em>
                </div>

                <div className="detail">
                  Interest ÷ your contributions
                </div>
              </div>

            </div>

            <div className="dashboard-feature-links">
              <a className="statement-card-link statement-card-link--statement" href="?view=statement" data-page-link="statement">
                <span className="statement-link-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none">
                    <path d="M3 9h18L12 4 3 9Z" />
                    <path d="M5 10v8m4-8v8m6-8v8m4-8v8M3 20h18" />
                  </svg>
                </span>
                <span className="statement-link-copy">
                  <strong>View bank interest statement</strong>
                  <small>Daily estimated interest credits by bank</small>
                </span>
                <span className="statement-link-arrow" aria-hidden="true">→</span>
              </a>
              <a className="statement-card-link statement-card-link--compare" href="?view=shares" data-page-link="shares">
                <span className="statement-link-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none">
                    <path d="M4 19V5m0 14h17" />
                    <path d="M8 16v-5h3v5m2 0V7h3v9m2 0v-3h3v3" />
                  </svg>
                </span>
                <span className="statement-link-copy">
                  <strong>Compare bank loans and deposits</strong>
                  <small>Compare reported balances across banks by quarter</small>
                </span>
                <span className="statement-link-arrow" aria-hidden="true">→</span>
              </a>
              <a className="statement-card-link statement-card-link--growth" href="?view=hourglass" data-page-link="hourglass">
                <span className="statement-link-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none">
                    <path d="M4 18 10 12l4 3 6-8" />
                    <path d="M14 7h6v6" />
                  </svg>
                </span>
                <span className="statement-link-copy">
                  <strong>Explore investment growth</strong>
                  <small>See estimated payouts at a 6.5% annual rate</small>
                </span>
                <span className="statement-link-arrow" aria-hidden="true">→</span>
              </a>
              <a className="statement-card-link statement-card-link--tech" href="?view=tech" data-page-link="tech">
                <span className="statement-link-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="8" />
                    <path d="M4 12h16M12 4c2.2 2.2 3.2 4.9 3.2 8s-1 5.8-3.2 8c-2.2-2.2-3.2-4.9-3.2-8s1-5.8 3.2-8Z" />
                  </svg>
                </span>
                <span className="statement-link-copy">
                  <strong>Explore technology trends</strong>
                  <small>Discover skills, industry signals, and market data</small>
                </span>
                <span className="statement-link-arrow" aria-hidden="true">→</span>
              </a>
            </div>

            <InvestmentJar />

            <InterestProgress />

            <div className="panel">

              <div className="section-head">

                <div>
                  <h2>
                    Interest earned by interval
                  </h2>

                  <p>
                    Track estimated interest growth through your savings plan.
                  </p>
                </div>

                <div className="seg" id="intervals" aria-label="Chart interval">
                  <button type="button" data-v="daily">Daily</button>
                  <button type="button" data-v="weekly">Weekly</button>
                  <button type="button" data-v="monthly" className="active">Monthly</button>
                  <button type="button" data-v="yearly">Yearly</button>
                </div>

              </div>

              <div className="chart-wrap">
                <canvas
                  id="interestChart"
                  aria-label="Interest earned per interval bar chart"
                ></canvas>
              </div>

            </div>

            <div className="panel">

              <div className="section-head">

                <div>
                  <h2>
                    Your wealth journey
                  </h2>

                  <p>
                    See your contributions,
                    earned interest and total
                    balance over time.
                  </p>
                </div>

                <span
                  className="pill"
                  id="endBadge"
                >
                  5-year outlook
                </span>

              </div>

              <div
                className="savings-journey"
                id="growthGarden"
                aria-label="How investments across your banks generate growth and future wealth"
              >

                <div className="journey-heading">
                  <span className="journey-kicker">
                    FROM CAPITAL TO COMPOUND GROWTH
                  </span>

                  <strong id="gardenMessage">
                    Your investments are quietly becoming a growth engine.
                  </strong>

                  <span id="gardenSub">
                    Savings from all your banks are working together to create future returns.
                  </span>
                </div>

                <div className="growth-scene" aria-hidden="true">
                  <div className="capital-sources">
                    <div className="stage-label">
                      <span>01</span>
                      <strong>Investments across banks</strong>
                    </div>
                    <div className="capital-bank-list">
                      {banks.map(bank => (
                        <div className={`capital-bank capital-bank-${bank.id}`} key={bank.id}>
                          <BankLogo bank={bank} />
                          <span>{bank.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="engine-flow" aria-hidden="true">
                    <span className="engine-flow-line" />
                    <span className="engine-flow-dot dot-one" />
                    <span className="engine-flow-dot dot-two" />
                  </div>

                  <div className="growth-engine">
                    <div className="stage-label">
                      <span>02</span>
                      <strong>Growth engine</strong>
                    </div>
                    <div className="engine-core">
                      <span className="engine-ring ring-one" />
                      <span className="engine-ring ring-two" />
                      <svg
                        className="engine-cycle-mark"
                        viewBox="0 0 100 100"
                        role="img"
                        aria-label="A continuous cycle of upskill, earn, and invest"
                      >
                        <defs>
                          <path id="engineCycleUnitOrbit" d="M50 20 A30 30 0 1 1 49.99 20" />
                        </defs>
                        <g className="engine-cycle-unit">
                          <animateMotion dur="12s" repeatCount="indefinite" rotate="0" begin="0s">
                            <mpath href="#engineCycleUnitOrbit" />
                          </animateMotion>
                          <path className="engine-cycle-unit-arrow" d="M-14 -3 H12 M7 -8 L13 -3 L7 2" />
                          <text className="engine-cycle-label" x="0" y="9" textAnchor="middle">UPSKILL</text>
                        </g>
                        <g className="engine-cycle-unit">
                          <animateMotion dur="12s" repeatCount="indefinite" rotate="0" begin="-4s">
                            <mpath href="#engineCycleUnitOrbit" />
                          </animateMotion>
                          <path className="engine-cycle-unit-arrow" d="M-14 -3 H12 M7 -8 L13 -3 L7 2" />
                          <text className="engine-cycle-label" x="0" y="9" textAnchor="middle">EARN</text>
                        </g>
                        <g className="engine-cycle-unit">
                          <animateMotion dur="12s" repeatCount="indefinite" rotate="0" begin="-8s">
                            <mpath href="#engineCycleUnitOrbit" />
                          </animateMotion>
                          <path className="engine-cycle-unit-arrow" d="M-14 -3 H12 M7 -8 L13 -3 L7 2" />
                          <text className="engine-cycle-label" x="0" y="9" textAnchor="middle">INVEST</text>
                        </g>
                      </svg>
                      <span className="engine-spark spark-one">✦</span>
                      <span className="engine-spark spark-two">✦</span>
                    </div>
                    <div className="engine-status">
                      <span className="engine-live-dot" />
                      Compounding returns
                    </div>
                  </div>

                  <div className="wealth-output">
                    <div className="stage-label">
                      <span>03</span>
                      <strong>Future wealth</strong>
                    </div>
                    <div className="wealth-card">
                      <div className="wealth-metric">
                        <span className="wealth-kicker">Returns generated</span>
                        <strong id="engineInterestValue">₹0 <em>↗</em></strong>
                      </div>
                      <div className="wealth-metric wealth-metric-total">
                        <span className="wealth-kicker">Growing balance</span>
                        <strong id="engineBalanceValue">₹0 <em>↗</em></strong>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="journey-caption">
                  <span className="journey-live-dot"></span>
                  Contributions in. Returns created. Wealth reinvested.
                </div>

              </div>

              <div className="chart-wrap growth-chart-wrap">
                <canvas
                  id="growthChart"
                  aria-label="Savings growth line chart"
                ></canvas>
              </div>

              <div className="legend">
                <span>
                  <i className="dot dot-blue"></i>
                  Your contributions
                </span>

                <span>
                  <i className="dot dot-green"></i>
                  Interest earned
                </span>

                <span>
                  <i className="dot dot-dark"></i>
                  Total balance
                </span>
              </div>

            </div>

          </div>

        </div>

        <div className="footer">
          A projection, not a guaranteed return.
          Actual savings rates, taxes, fees and
          deposit timing may differ.
        </div>
      </main>
      </div>

      <section id="bankStatementPage" className="statement-page" hidden>
        <header className="statement-page-header">
          <div className="statement-page-top">
            <a className="statement-brand" href="?" data-page-link="dashboard">
              ✦ save<span>wise</span>
            </a>
            <span className="statement-page-tag">UPSKILL · EARN · INVEST</span>
          </div>
        </header>

        <main className="statement-main">
          <a className="statement-back-link" href="?" data-page-link="dashboard">
            <span aria-hidden="true">←</span> Back to savings dashboard
          </a>

          <section className="branch-statement" aria-labelledby="statementTitle">
            <div className="branch-statement-heading">
              <div>
                <span className="statement-kicker">SAVEWISE · SAVINGS SUMMARY</span>
                <h1 id="statementTitle">Interest credit statement</h1>
                <p>Keep learning, grow your income, and invest more as your money grows.</p>
              </div>
              <div className="statement-month-navigation">
                <button type="button" id="statementPrev" aria-label="View previous month">‹</button>
                <button type="button" id="statementNext" aria-label="View next month">›</button>
              </div>
            </div>

            <div className="statement-period-bar">
              <div>
                <span>Statement period</span>
                <strong id="statementMonth"></strong>
              </div>
              <span className="statement-period-type" id="statementPeriodType"></span>
            </div>

            <div className="statement-credit-summary">
              <span><i className="statement-growth-dot" aria-hidden="true"></i><span id="statementInterestLabel">Saved estimated interest</span></span>
              <strong id="statementInterest">₹0.00</strong>
              <StatementPaymentDemo />
            </div>

            <section className="statement-bank-summary" aria-labelledby="statementBankSummaryTitle">
              <div className="statement-bank-summary-heading">
                <h2 id="statementBankSummaryTitle">Saved estimates by bank</h2>
                <span>Scheduled estimate entries for this month</span>
              </div>
              <div className="statement-bank-totals" id="statementBankTotals"></div>
            </section>

            <p className="statement-disclaimer">
              This page shows simulated interest estimates saved when each configured schedule is due and Savewise is open or reopened. Entries are stored in this browser and are based on configured balances and rates—not actual bank transactions or confirmed credits.
            </p>

            <div className="statement-table-wrap">
              <table className="branch-statement-table">
                <thead>
                  <tr>
                    <th scope="col">Value date</th>
                    <th scope="col">Transaction particulars</th>
                    <th scope="col" className="statement-credit-heading">Amount (₹)</th>
                  </tr>
                </thead>
                <tbody id="statementRows"></tbody>
              </table>
            </div>

            <div className="statement-page-foot">
              <span>Saved scheduled estimates only</span>
              <span id="statementPeriodTypeFoot">Month to date</span>
            </div>
          </section>
        </main>
      </section>

      <ShareMarket />
      <HourglassPage />
      <TechIndustryPage active={currentView === 'tech'} />
    </>
  );
}