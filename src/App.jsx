import React, { useEffect, useRef, useState } from 'react';
import Investments, { BankLogo, banks } from './Investments.jsx';
import InvestmentJar from './InvestmentJar.jsx';
import InterestProgress from './InterestProgress.jsx';
import ShareMarket from './ShareMarket.jsx';
import HourglassPage from './HourglassPage.jsx';
import TechIndustryPage from './TechIndustryPage.jsx';
import BankSimulator from './BankSimulator.jsx';
import DailyInterestSimulation from './DailyInterestSimulation.jsx';
import PinLockScreen from './PinLockScreen.jsx';
import InvestorTurnover from './InvestorTurnover.jsx';
import CompanyPerformancePage from './CompanyPerformancePage.jsx';
import CompanyBankLogo from './CompanyBankLogo.jsx';
import {
  FestivalDecoration,
  FestivalEffects
} from './FestivalEffects.jsx';
import {
  interestStatementUpdatedEvent
} from './interestStatementStorage.js';
import { dailyInterestSimulationConfig } from './dailyInterestSimulationConfig.js';

const MONTHLY_LIVING_EXPENSES = 15_000;
const CONTRIBUTION_SHARE = 0.1;
const PROCESSING_FEE_RATE = 0.02;
const JAR_COVERAGE_SCALE_YEARS = 10;
const INITIAL_INVESTMENT_BASE = 1_225_000;
const CTC_LPA_FORMATTER = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 3
});
const PROCESSING_FEE_FORMATTER = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0
});

function RbiSymbol({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 100 100"
      role="img"
      aria-label="Illustrative RBI-inspired bank symbol"
    >
      <circle className="rbi-symbol-medallion" cx="50" cy="50" r="44" />
      <circle className="rbi-symbol-inner" cx="50" cy="50" r="38" />
      <path className="rbi-symbol-roof" d="M25 40 50 26 75 40Z" />
      <rect className="rbi-symbol-column" x="31" y="41" width="6" height="15" rx="1" />
      <rect className="rbi-symbol-column" x="41" y="41" width="6" height="15" rx="1" />
      <rect className="rbi-symbol-column" x="53" y="41" width="6" height="15" rx="1" />
      <rect className="rbi-symbol-column" x="63" y="41" width="6" height="15" rx="1" />
      <path className="rbi-symbol-base" d="M25 58h50v4H25zm-4 6h58v4H21z" />
      <text className="rbi-symbol-text" x="50" y="82">RBI</text>
    </svg>
  );
}

function formatCompactRupees(value) {
  const units = [
    { threshold: 10_000_000, divisor: 10_000_000, suffix: 'Cr' },
    { threshold: 100_000, divisor: 100_000, suffix: 'L' },
    { threshold: 1_000, divisor: 1_000, suffix: 'K' }
  ];
  const unit = units.find(({ threshold }) => value >= threshold);
  return unit
    ? `₹${(value / unit.divisor).toFixed(1)}${unit.suffix}`
    : `₹${value.toFixed(1)}`;
}

const COMPOUNDING_DAYS = 30;
const COMPOUNDING_START_AMOUNT = 1;
const COMPOUNDING_MAX_AMOUNT = 5_000_000;
const COMPOUNDING_DAILY_RATE_PERCENT =
  ((COMPOUNDING_MAX_AMOUNT / COMPOUNDING_START_AMOUNT) ** (1 / COMPOUNDING_DAYS) - 1) * 100;
const COMPOUNDING_VIEWBOX_WIDTH = 420;
const COMPOUNDING_PLOT = { left: 70, right: 410, top: 34, bottom: 176 };
const COMPOUNDING_ANIMATION_DURATION = 60_000;
const compoundingAmountAtDay = day =>
  COMPOUNDING_START_AMOUNT *
  (COMPOUNDING_MAX_AMOUNT / COMPOUNDING_START_AMOUNT) ** (day / COMPOUNDING_DAYS);

function CompoundingIllustration() {
  const [hoverDay, setHoverDay] = useState(null);
  const [animatedTip, setAnimatedTip] = useState(null);
  const lineRef = useRef(null);
  const finalAmount = COMPOUNDING_MAX_AMOUNT;
  const plot = COMPOUNDING_PLOT;
  const points = Array.from({ length: COMPOUNDING_DAYS + 1 }, (_, day) => {
    const x = plot.left + (plot.right - plot.left) * day / COMPOUNDING_DAYS;
    const y = plot.bottom - (plot.bottom - plot.top) * compoundingAmountAtDay(day) / finalAmount;
    return { x, y };
  });
  const linePath = points
    .map(({ x, y }, index) => `${index === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L${plot.right},${plot.bottom} L${plot.left},${plot.bottom} Z`;
  useEffect(() => {
    const line = lineRef.current;
    if (!line) return;
    const lineLength = line.getTotalLength();
    const pointAt = progress => {
      const point = line.getPointAtLength(lineLength * progress);
      return {
        x: point.x,
        y: point.y,
        day: Math.round(
          (point.x - COMPOUNDING_PLOT.left) /
          (COMPOUNDING_PLOT.right - COMPOUNDING_PLOT.left) *
          COMPOUNDING_DAYS
        )
      };
    };

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setAnimatedTip(pointAt(1));
      return;
    }

    const startTime = performance.now();
    let frameId;
    const updateTip = now => {
      const cycleProgress = ((now - startTime) % COMPOUNDING_ANIMATION_DURATION) / COMPOUNDING_ANIMATION_DURATION;
      const progress = cycleProgress < 0.04
        ? 0
        : cycleProgress < 0.68
          ? (cycleProgress - 0.04) / (0.68 - 0.04)
          : cycleProgress < 0.88
            ? 1
            : 1 - (cycleProgress - 0.88) / (1 - 0.88);
      setAnimatedTip(pointAt(Math.max(0, Math.min(1, progress))));
      frameId = requestAnimationFrame(updateTip);
    };

    frameId = requestAnimationFrame(updateTip);
    return () => cancelAnimationFrame(frameId);
  }, []);

  const hoverPoint = hoverDay === null ? null : points[hoverDay];
  const displayPoint = hoverPoint ?? animatedTip;
  const displayDay = hoverDay ?? animatedTip?.day ?? 0;
  const tooltipWidth = 112;
  const tooltipX = displayPoint
    ? Math.max(2, Math.min(COMPOUNDING_VIEWBOX_WIDTH - tooltipWidth - 2, displayPoint.x - tooltipWidth / 2))
    : 0;
  const tooltipY = displayPoint
    ? displayPoint.y < plot.top + 38
      ? displayPoint.y + 10
      : displayPoint.y - 30
    : 0;

  return (
    <section className="panel compounding-demo-panel" aria-labelledby="compoundingDemoTitle">
      <div className="compounding-demo-heading">
        <span className="wealth-kicker">THE POWER OF COMPOUNDING</span>
        <h2 id="compoundingDemoTitle">₹1 grows to ₹50 lakh</h2>
        <p>Growth at {COMPOUNDING_DAILY_RATE_PERCENT.toFixed(2)}% compounded daily, from ₹1 to ₹50 lakh over 30 days.</p>
      </div>
      <svg
        className="compounding-demo-chart"
        viewBox={`0 0 ${COMPOUNDING_VIEWBOX_WIDTH} 224`}
        role="img"
        aria-label={`Illustrative exponential growth: one rupee grows to ${new Intl.NumberFormat('en-IN').format(finalAmount)} rupees over 30 days.`}
        onPointerMove={event => {
          const bounds = event.currentTarget.getBoundingClientRect();
          const chartX = (event.clientX - bounds.left) / bounds.width * COMPOUNDING_VIEWBOX_WIDTH;
          const progress = (chartX - plot.left) / (plot.right - plot.left);
          setHoverDay(Math.round(Math.min(COMPOUNDING_DAYS, Math.max(0, progress * COMPOUNDING_DAYS))));
        }}
        onPointerLeave={() => setHoverDay(null)}
      >
        <defs>
          <linearGradient id="compounding-demo-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#35a873" stopOpacity=".2" />
            <stop offset="100%" stopColor="#35a873" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[plot.top, (plot.top + plot.bottom) / 2, plot.bottom].map(y => (
          <line
            key={y}
            className="compounding-demo-gridline"
            x1={plot.left}
            x2={plot.right}
            y1={y}
            y2={y}
          />
        ))}
        <path className="compounding-demo-area" d={areaPath} />
        <path ref={lineRef} className="compounding-demo-line" d={linePath} pathLength="1" />
        <circle className="compounding-demo-start" cx={points[0].x} cy={points[0].y} r="3" />
        {displayPoint && (
          <g className="compounding-demo-hover" aria-hidden="true">
            {hoverDay !== null && (
              <line
                className="compounding-demo-hover-guide"
                x1={displayPoint.x}
                x2={displayPoint.x}
                y1={plot.top}
                y2={plot.bottom}
              />
            )}
            <circle className="compounding-demo-hover-dot" cx={displayPoint.x} cy={displayPoint.y} r="4" />
            <g transform={`translate(${tooltipX},${tooltipY})`}>
              <rect width={tooltipWidth} height="21" rx="6" />
              <text x={tooltipWidth / 2} y="14" textAnchor="middle">
                Day {displayDay} · {formatCompactRupees(compoundingAmountAtDay(displayDay))}
              </text>
            </g>
          </g>
        )}
        <text className="compounding-demo-axis-label" x={plot.left} y="211" textAnchor="start">Day 0</text>
        <text className="compounding-demo-axis-label" x={(plot.left + plot.right) / 2} y="211" textAnchor="middle">Day 15</text>
        <text className="compounding-demo-axis-label" x={plot.right} y="211" textAnchor="end">Day 30</text>
      </svg>
    </section>
  );
}

export default function App() {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [currentView, setCurrentView] = useState(
    () => new URLSearchParams(window.location.search).get('view') || 'dashboard'
  );
  const [companyFinancials, setCompanyFinancials] = useState(null);
  const [bankInvestments, setBankInvestments] = useState(0);
  const [monthlyCumulativeInterest, setMonthlyCumulativeInterest] = useState(0);
  const mainPageInvestment = INITIAL_INVESTMENT_BASE + bankInvestments;
  useEffect(() => {
    if (!isUnlocked) return;

    const $ = id => document.getElementById(id);
    let statementProjectionPage = 0;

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

    function updateProgressRing(element, percentage) {
      const progress = Math.min(100, Math.max(0, percentage));
      element.style.setProperty('--progress', progress + '%');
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
      $('investmentJarGaugeArc').style.strokeDashoffset = String(100 - coverageLevel);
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
        updateProgressRing(bar, percentage);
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

      let completeDays = 0;
      for (const cell of calendarDays.querySelectorAll('.interest-calendar-day')) {
        const day = Number(cell.dataset.day);
        const isComplete = day <= now.getDate();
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

        cell.setAttribute(
          'aria-label',
          `${day}: ${isComplete
            ? 'completed day'
            : isFuture
              ? 'upcoming'
              : 'not completed'}`
        );
      }

      daysWithGrowth.textContent = `${completeDays} complete ${completeDays === 1 ? 'day' : 'days'}`;
    }

    let interval = 'monthly';
    let model = null;
    let dirty = false;
    let calendarDateKey = '';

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
      if (d < anchor) return false;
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

    function simulate(
      days,
      startDate = new Date(),
      scheduleStartDate = startDate,
      includeContributions = true,
      includeScheduledContributionAtStart = false,
      startingPrincipal = null,
      contributionLimit = Infinity,
      calculateInterest = true
    ) {
      let initial = startingPrincipal === null
        ? Math.max(0, +$('initial').value || 0)
        : Math.max(0, startingPrincipal);
      let c = includeContributions
        ? Math.max(0, +$('contribution').value || 0)
        : 0;
      let freq = $('frequency').value;
      let per = calculateInterest
        ? Math.max(0, Number($('rate').value) || 0) / 100 / 365
        : 0;

      let start = new Date(startDate);
      start.setHours(12, 0, 0, 0);
      let scheduleStart = new Date(scheduleStartDate);
      scheduleStart.setHours(12, 0, 0, 0);

      let bal = initial;
      let principal = initial;
      let interest = 0;
      let remainingContributionLimit = Math.max(0, contributionLimit);

      let rows = [];
      let daily = [];

      for (let day = 0; day <= days; day++) {
        const scheduledContribution = (day > 0 || includeScheduledContributionAtStart) &&
          isDeposit(day, freq, start, scheduleStart)
          ? c
          : 0;
        const contribution = Math.min(scheduledContribution, remainingContributionLimit);
        if (contribution > 0) {
          bal += contribution;
          principal += contribution;
          remainingContributionLimit -= contribution;
        }

        let earned = calculateInterest ? principal * per : 0;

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

    function updateMonthlyContributionHistory(asOfDate, contributionLimit, includeContributions) {
      const chart = $('monthlyInvestmentChart');
      const rangeLabel = $('monthlyInvestmentRange');
      chart.replaceChildren();

      const startDate = new Date(2026, 0, 1, 12);
      const monthYearFmt = new Intl.DateTimeFormat('en-IN', {
        month: 'short',
        year: 'numeric'
      });
      const preciseFmt = new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      });
      const addMessage = message => {
        const messageElement = document.createElement('p');
        messageElement.className = 'statement-activity-empty';
        messageElement.textContent = message;
        chart.appendChild(messageElement);
      };

      if (asOfDate < startDate) {
        rangeLabel.textContent = 'Jan 2026 – current month';
        addMessage('Monthly contribution history will begin in January 2026.');
        return;
      }

      const historyDays = Math.round((
        Date.UTC(asOfDate.getFullYear(), asOfDate.getMonth(), asOfDate.getDate()) -
        Date.UTC(startDate.getFullYear(), startDate.getMonth(), startDate.getDate())
      ) / 86_400_000);
      const historyProjection = simulate(
        historyDays,
        startDate,
        startDate,
        includeContributions,
        true,
        0,
        contributionLimit,
        false
      );
      const pointsByMonth = new Map();
      historyProjection.daily.forEach(point => {
        const key = `${point.date.getFullYear()}-${point.date.getMonth()}`;
        const monthlyPoint = pointsByMonth.get(key) || {
          date: new Date(point.date.getFullYear(), point.date.getMonth(), 1, 12),
          balance: 0,
          scheduledContribution: 0
        };
        monthlyPoint.scheduledContribution += point.contribution;
        monthlyPoint.balance = point.balance;
        pointsByMonth.set(key, monthlyPoint);
      });
      const monthlyPoints = [...pointsByMonth.values()];
      const scheduledTotal = monthlyPoints.reduce(
        (total, point) => total + point.scheduledContribution,
        0
      );
      const monthlyTopUp = monthlyPoints.length > 0
        ? Math.max(0, contributionLimit - scheduledTotal) / monthlyPoints.length
        : 0;
      let cumulativeTopUp = 0;
      monthlyPoints.forEach(point => {
        cumulativeTopUp += monthlyTopUp;
        point.balance += cumulativeTopUp;
      });
      if (monthlyTopUp > 0) {
        monthlyPoints.at(-1).balance = contributionLimit;
      }
      rangeLabel.textContent =
        `${monthYearFmt.format(startDate)} – ${monthYearFmt.format(asOfDate)}`;

      const width = Math.max(860, monthlyPoints.length * 66 + 90);
      const height = 320;
      const padding = { top: 22, right: 24, bottom: 58, left: 82 };
      const plotWidth = width - padding.left - padding.right;
      const plotHeight = height - padding.top - padding.bottom;
      const plotBottom = padding.top + plotHeight;
      const maxBalance = Math.max(
        ...monthlyPoints.map(point => point.balance),
        0
      );
      const axisMax = Math.max(maxBalance * 1.15, 1);
      const compactCurrencyFmt = new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        notation: 'compact',
        maximumFractionDigits: 1
      });
      const svgNamespace = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(svgNamespace, 'svg');
      svg.classList.add('statement-activity-svg', 'monthly-investment-svg');
      svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
      svg.style.width = `${width}px`;
      svg.setAttribute('role', 'img');
      svg.setAttribute(
        'aria-label',
        `Cumulative balance from January 2026 through ${monthYearFmt.format(asOfDate)}. Contributions are capped at the main-page Investments amount.`
      );

      const addSvgElement = (tag, attributes) => {
        const element = document.createElementNS(svgNamespace, tag);
        Object.entries(attributes).forEach(([name, value]) => {
          element.setAttribute(name, value);
        });
        svg.appendChild(element);
        return element;
      };

      for (let tick = 0; tick <= 4; tick += 1) {
        const ratio = tick / 4;
        const y = plotBottom - plotHeight * ratio;
        addSvgElement('line', {
          class: 'statement-activity-gridline',
          x1: padding.left,
          x2: width - padding.right,
          y1: y,
          y2: y
        });
        const label = addSvgElement('text', {
          class: 'statement-activity-axis-label',
          x: padding.left - 12,
          y: y + 4,
          'text-anchor': 'end'
        });
        label.textContent = compactCurrencyFmt.format(axisMax * ratio);
      }

      const slotWidth = plotWidth / monthlyPoints.length;
      monthlyPoints.forEach((point, index) => {
        const x = padding.left + slotWidth * index;
        const barHeight = (point.balance / axisMax) * plotHeight;
        const details = `Cumulative balance: ${preciseFmt.format(point.balance)}.`;
        const bar = addSvgElement('rect', {
          class: `monthly-investment-bar${index === monthlyPoints.length - 1 ? ' is-current' : ''}`,
          x,
          y: plotBottom - barHeight,
          width: slotWidth,
          height: Math.max(barHeight, 1),
          tabindex: 0,
          'aria-label': details
        });
        bar.style.animationDelay = `${index * 150}ms`;
        const title = document.createElementNS(svgNamespace, 'title');
        title.textContent = details;
        bar.appendChild(title);

        const monthLabel = addSvgElement('text', {
          class: 'statement-activity-date-label',
          x: x + slotWidth / 2,
          y: plotBottom + 22,
          'text-anchor': 'middle'
        });
        monthLabel.textContent = point.date.toLocaleDateString('en-IN', {
          month: 'short'
        });
        if (point.date.getMonth() === 0 || index === 0) {
          const yearLabel = addSvgElement('text', {
            class: 'statement-activity-year-label',
            x: x + slotWidth / 2,
            y: plotBottom + 43,
            'text-anchor': 'middle'
          });
          yearLabel.textContent = String(point.date.getFullYear());
        }
      });
      chart.appendChild(svg);
    }

    function updateStatement() {
      const rangeLabel = $('statementRange');
      const activityChart = $('statementActivityChart');
      const monthlyInvestmentChart = $('monthlyInvestmentChart');
      const startDate = new Date();
      startDate.setHours(12, 0, 0, 0);
      const preciseFmt = new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      });
      activityChart.replaceChildren();
      monthlyInvestmentChart.replaceChildren();

      const appendMessage = message => {
        const messageElement = document.createElement('p');
        messageElement.className = 'statement-activity-empty';
        messageElement.textContent = message;
        activityChart.appendChild(messageElement);
      };
      const appendMonthlyInvestmentMessage = message => {
        const messageElement = document.createElement('p');
        messageElement.className = 'statement-activity-empty';
        messageElement.textContent = message;
        monthlyInvestmentChart.appendChild(messageElement);
      };

      const numericIds = ['initial', 'contribution', 'rate', 'years'];
      const invalid = numericIds.find(id => {
        const value = $(id).value;
        return value === '' || !Number.isFinite(Number(value)) || Number(value) < 0;
      });
      const annualRate = Number($('rate').value);
      const enteredYears = Number($('years').value);
      if (invalid || annualRate > 100 || enteredYears > 50) {
        rangeLabel.textContent = '';
        $('statementInterest').textContent = preciseFmt.format(0);
        $('statementInterestLabel').textContent = 'Projection unavailable';
        $('statementPeriodType').textContent = 'Check calculator inputs';
        $('statementActivityCount').textContent = 'Projection unavailable';
        $('statementPeriodTypeFoot').textContent = 'Check the main-page inputs and calculate again';
        $('statementProjectionYear').textContent = 'Projection year unavailable';
        $('statementPreviousYear').disabled = true;
        $('statementNextYear').disabled = true;
        appendMessage('Enter valid values on the main page to see the funds projection.');
        $('monthlyInvestmentRange').textContent = '';
        appendMonthlyInvestmentMessage('Enter valid main-page values to see monthly contributions.');
        return;
      }

      const interestOnly = enteredYears === 0;
      const projectionYears = interestOnly ? 1 : Math.max(0.1, enteredYears);
      const durationDays = Math.max(1, Math.round(projectionYears * 365));
      const includeContributions = !interestOnly;
      const nextMonthStart = new Date(
        startDate.getFullYear(),
        startDate.getMonth() + 1,
        1,
        12
      );
      const projection = simulate(
        durationDays,
        startDate,
        nextMonthStart,
        includeContributions
      );
      const currentDailyPoint = projection.daily[0];
      const monthYearFmt = new Intl.DateTimeFormat('en-IN', { month: 'short', year: 'numeric' });
      $('statementInterest').textContent = preciseFmt.format(projection.interest);
      $('statementInterestLabel').textContent = 'Projected funds over selected duration';
      $('statementPeriodType').textContent = interestOnly
        ? '1 year · no contributions'
        : `${projectionYears} ${projectionYears === 1 ? 'year' : 'years'} selected`;

      const dateKey = date => [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, '0'),
        String(date.getDate()).padStart(2, '0')
      ].join('-');
      const monthKey = date => dateKey(date).slice(0, 7);
      const projectedByMonth = new Map();
      projection.daily.forEach(({ date, earned }) => {
        const key = monthKey(date);
        const previous = projectedByMonth.get(key);
        if (!previous || date > previous.date) {
          projectedByMonth.set(key, { date, amount: earned, source: 'projected' });
        }
      });
      const monthlyPoints = [...projectedByMonth.values()].sort((a, b) => a.date - b.date);
      monthlyPoints[0] = {
        date: currentDailyPoint.date,
        amount: currentDailyPoint.earned,
        source: 'current'
      };

      const selectedMonthCount = Math.max(1, Math.ceil(projectionYears * 12));
      const projectionYearCount = Math.ceil(selectedMonthCount / 12);
      statementProjectionPage = Math.min(
        statementProjectionPage,
        projectionYearCount - 1
      );
      const pageStart = statementProjectionPage * 12;
      const pagePoints = monthlyPoints.slice(
        pageStart,
        Math.min(pageStart + 12, selectedMonthCount)
      );
      const pageStartDate = pagePoints[0].date;
      const pageEndDate = pagePoints[pagePoints.length - 1].date;
      rangeLabel.textContent =
        `${monthYearFmt.format(pageStartDate)} – ${monthYearFmt.format(pageEndDate)}`;
      $('statementProjectionYear').textContent =
        `Projection year ${statementProjectionPage + 1} of ${projectionYearCount}`;
      $('statementPreviousYear').disabled = statementProjectionPage === 0;
      $('statementNextYear').disabled =
        statementProjectionPage >= projectionYearCount - 1;

      $('statementActivityCount').textContent = `${pagePoints.length} months shown`;
      $('statementPeriodTypeFoot').textContent =
        'Current month uses Investments only · regular contributions begin next month';

      const width = Math.max(960, pagePoints.length * 34 + 110);
      const height = 360;
      const padding = { top: 28, right: 28, bottom: 68, left: 82 };
      const plotWidth = width - padding.left - padding.right;
      const plotHeight = height - padding.top - padding.bottom;
      const plotBottom = padding.top + plotHeight;
      const maxAmount = Math.max(...pagePoints.map(point => point.amount));
      const axisMax = Math.max(maxAmount * 1.15, 1);
      const compactCurrencyFmt = new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        notation: 'compact',
        maximumFractionDigits: 1
      });
      const svgNamespace = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(svgNamespace, 'svg');
      svg.classList.add('statement-activity-svg');
      svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
      svg.style.width = `${width}px`;
      svg.setAttribute('role', 'img');
      svg.setAttribute(
        'aria-label',
        `Daily funds projection from ${monthYearFmt.format(pageStartDate)} through ${monthYearFmt.format(pageEndDate)}. Each point shows the latest daily funds value in that month.`
      );
      const description = document.createElementNS(svgNamespace, 'desc');
      description.textContent = 'The solid marker shows daily funds on the Investments amount only. Outlined markers show projected month-end daily funds after regular contributions begin next month. Projections use simple interest; earned funds are not reinvested.';
      svg.appendChild(description);

      const addSvgElement = (tag, attributes) => {
        const element = document.createElementNS(svgNamespace, tag);
        Object.entries(attributes).forEach(([name, value]) => element.setAttribute(name, value));
        svg.appendChild(element);
        return element;
      };

      for (let tick = 0; tick <= 3; tick += 1) {
        const value = axisMax * (tick / 3);
        const y = plotBottom - plotHeight * (tick / 3);
        addSvgElement('line', {
          class: 'statement-activity-gridline',
          x1: padding.left,
          x2: width - padding.right,
          y1: y,
          y2: y
        });
        const label = addSvgElement('text', {
          class: 'statement-activity-axis-label',
          x: padding.left - 12,
          y: y + 4,
          'text-anchor': 'end'
        });
        label.textContent = compactCurrencyFmt.format(value);
      }

      const slotWidth = plotWidth / pagePoints.length;
      const pointCoordinates = pagePoints.map((point, index) => point.date
        ? {
          x: padding.left + slotWidth * (index + 0.5),
          y: plotBottom - (point.amount / axisMax) * plotHeight
        }
        : null
      );
      let linePath = '';
      let previousPointExists = false;
      pointCoordinates.forEach(coordinates => {
        if (!coordinates) {
          previousPointExists = false;
          return;
        }
        linePath += `${previousPointExists ? 'L' : 'M'} ${coordinates.x} ${coordinates.y} `;
        previousPointExists = true;
      });
      if (linePath) {
        addSvgElement('path', {
          class: 'statement-activity-line',
          d: linePath.trim()
        });
      }

      pagePoints.forEach((point, index) => {
        const x = padding.left + slotWidth * (index + 0.5);
        const coordinates = pointCoordinates[index];
        if (coordinates) {
          const marker = addSvgElement('circle', {
            class: `statement-activity-point ${point.source === 'current' ? 'is-current' : 'is-projected'}`,
            cx: coordinates.x,
            cy: coordinates.y,
            r: 5,
            tabindex: 0,
            'aria-label': `${monthYearFmt.format(point.date)}: ${point.source === 'current' ? 'current daily funds' : 'projected month-end daily funds'} ${preciseFmt.format(point.amount)}`
          });
          const title = document.createElementNS(svgNamespace, 'title');
          title.textContent = `${monthYearFmt.format(point.date)} · ${point.source === 'current' ? 'current daily funds' : 'projected month-end daily funds'}: ${preciseFmt.format(point.amount)}`;
          marker.appendChild(title);
          if (pagePoints.length <= 18) {
            const valueLabel = addSvgElement('text', {
              class: 'statement-activity-value-label',
              x: coordinates.x,
              y: coordinates.y - 12,
              'text-anchor': 'middle'
            });
            valueLabel.textContent = compactCurrencyFmt.format(point.amount);
          }
        }

        const monthLabel = addSvgElement('text', {
          class: 'statement-activity-date-label',
          x,
          y: plotBottom + 22,
          'text-anchor': 'middle'
        });
        monthLabel.textContent = point.date.toLocaleDateString('en-IN', { month: 'short' });
        if (point.date.getMonth() === 0 || index === 0) {
          const yearMarker = addSvgElement('text', {
            class: 'statement-activity-year-label',
            x,
            y: plotBottom + 44,
            'text-anchor': 'middle'
          });
          yearMarker.textContent = String(point.date.getFullYear());
        }
      });
      activityChart.appendChild(svg);
      updateMonthlyContributionHistory(
        startDate,
        Number($('initial').value),
        includeContributions
      );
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

      const enteredYears = yearsInput.value === '' ? 5 : Number(yearsInput.value);
      const interestOnly = enteredYears === 0;
      const includeContributions = !interestOnly;
      let years = interestOnly
        ? 1
        : Math.max(0.1, Math.min(50, enteredYears));

      let days = Math.max(
        1,
        Math.round(years * 365)
      );

      let today = new Date();
      today.setHours(12, 0, 0, 0);
      let nextMonthStart = new Date(
        today.getFullYear(),
        today.getMonth() + 1,
        1,
        12
      );
      let sim = simulate(days, today, nextMonthStart, includeContributions);
      let daily = sim.daily;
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
      let monthToDateSim = simulate(
        elapsedMonthDays,
        monthStart,
        nextMonthStart,
        includeContributions
      );
      let fullMonthSim = simulate(
        daysInMonth - 1,
        monthStart,
        nextMonthStart,
        includeContributions
      );
      let todayInterest =
        monthToDateSim.daily[monthToDateSim.daily.length - 1].earned;
      let cumulativeInterest = monthToDateSim.interest;
      let projectedMonthInterest = fullMonthSim.interest;
      setMonthlyCumulativeInterest(cumulativeInterest);

      updateInvestmentJar(sim.principal);
      updateInterestProgress(
        todayInterest,
        cumulativeInterest,
        projectedMonthInterest,
        interestOnly
      );
      updateInterestCalendar(today, cumulativeInterest);

      model = sim;

      let end = sim.bal;
      let interest = sim.interest;
      let principal = sim.principal;
      const companyChartSampleStep = Math.max(
        1,
        Math.ceil(sim.daily.length / 360)
      );
      setCompanyFinancials({
        principal,
        initialInvestments: Math.max(0, +$('initial').value || 0),
        interest,
        end,
        years,
        history: sim.daily.filter((point, index) =>
          index === 0 ||
          index === sim.daily.length - 1 ||
          index % companyChartSampleStep === 0
        ).map(({ day, date, principal: invested, interest: profit }) => ({
          day,
          date: date.toISOString(),
          principal: invested,
          interest: profit
        }))
      });

      $('final').textContent =
        compact(end);

      $('finalDetail').textContent =
        interestOnly
          ? '1-year funds growth; no regular contributions'
          : 'After ' + years + (years === 1 ? ' year' : ' years');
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
            name: 'Turnover',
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
        projectedMonthInterest,
        interestOnly
      ) {
        $('monthlyInterestForecastValue').textContent =
          compact(projectedMonthInterest);
        $('monthlyProcessingFeeValue').textContent =
          PROCESSING_FEE_FORMATTER.format(projectedMonthInterest * PROCESSING_FEE_RATE);
        $('monthlyInterestForecastDetail').textContent =
          'Investments only this month; regular contributions begin next month.';

        $('todayInterestValue').textContent = compact(todayInterest);
        $('cumulativeInterestValue').textContent = compact(cumulativeInterest);
        $('interestProgressNote').textContent = interestOnly
          ? '0-year duration shows a 1-year projection with regular contributions excluded.'
          : 'Simple interest on Investments this month; regular contributions begin next month.';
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
          Number($('years').value) < 0 ||
          Number($('years').value) > 50 ||
          Number($('rate').value) > 100
        ) {
          $('calculationStatus').textContent =
            'Duration must be between 0 and 50 years, and the annual funds rate must not exceed 100%.';

          return;
        }

        render();
        syncPageFromUrl();

        $('calculationStatus').textContent =
          Number($('years').value) === 0
            ? 'Calculated 1-year funds growth; regular contributions excluded.'
            : 'Calculated using all current inputs.';
      }
    );

    function syncPageFromUrl() {
      const currentView = new URLSearchParams(window.location.search).get('view');
      const showingStatement = currentView === 'statement';
      const showingShares = currentView === 'shares';
      const showingHourglass = currentView === 'hourglass';
      const showingTechPulse = currentView === 'tech';
      const showingCompany = currentView === 'company';
      const showingBankSimulator = currentView === 'banklab';
      setCurrentView(currentView || 'dashboard');
      $('dashboardPage').hidden =
        showingStatement ||
        showingShares ||
        showingHourglass ||
        showingTechPulse ||
        showingCompany ||
        showingBankSimulator;
      $('bankStatementPage').hidden = !showingStatement;
      $('shareMarketPage').hidden = !showingShares;
      $('hourglassPage').hidden = !showingHourglass;
      $('techPulsePage').hidden = !showingTechPulse;
      $('companyPerformancePage').hidden = !showingCompany;
      $('bankSimulatorPage').hidden = !showingBankSimulator;
      document.title = showingStatement
        ? 'Funds Projection — Preetham Investment Bank'
        : showingShares
          ? 'Bank Loans & Deposits — Savewise'
          : showingHourglass
            ? 'Steady Investment Growth — Savewise'
            : showingTechPulse
              ? 'Technology Industry Intelligence — Savewise'
              : showingCompany
                ? 'Preetham Investment Bank — Company Overview'
                : showingBankSimulator
                    ? 'Economics & Finance — Savewise'
                  : 'Savewise — Savings Growth Tracker';
      if (showingStatement) updateStatement();
    }

    const handlePageLinkClick = event => {
      const link = event.target instanceof Element
        ? event.target.closest('a[data-page-link]')
        : null;
      if (!link) return;

      event.preventDefault();
      const view = link.dataset.pageLink;
      const url = new URL(window.location.href);
      if (
        view === 'statement' ||
        view === 'shares' ||
        view === 'hourglass' ||
        view === 'tech' ||
        view === 'company' ||
        view === 'banklab'
      ) {
        url.searchParams.set('view', view);
      } else {
        url.searchParams.delete('view');
      }
      window.history.pushState({}, '', url);
      syncPageFromUrl();
      window.scrollTo(0, 0);
    };
    document.addEventListener('click', handlePageLinkClick);

    window.addEventListener('popstate', syncPageFromUrl);
    const handleInterestStatementChange = () => {
      updateInterestCalendarCompletion();
    };
    window.addEventListener(interestStatementUpdatedEvent, handleInterestStatementChange);
    window.addEventListener('storage', handleInterestStatementChange);
    const handlePreviousProjectionYear = () => {
      statementProjectionPage = Math.max(0, statementProjectionPage - 1);
      updateStatement();
    };
    const handleNextProjectionYear = () => {
      statementProjectionPage += 1;
      updateStatement();
    };
    $('statementPreviousYear').addEventListener('click', handlePreviousProjectionYear);
    $('statementNextYear').addEventListener('click', handleNextProjectionYear);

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
                Number($('years').value) < 0 ||
                Number($('years').value) > 50 ||
                Number($('rate').value) > 100
              ) {
                $('calculationStatus').textContent =
                  'Check duration (0–50 years) and the annual funds rate before changing the chart.';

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
      document.removeEventListener('click', handlePageLinkClick);
      window.removeEventListener(interestStatementUpdatedEvent, handleInterestStatementChange);
      window.removeEventListener('storage', handleInterestStatementChange);
      $('statementPreviousYear').removeEventListener('click', handlePreviousProjectionYear);
      $('statementNextYear').removeEventListener('click', handleNextProjectionYear);
    };
  }, [isUnlocked]);

  if (!isUnlocked) {
    return (
      <PinLockScreen
        onUnlock={() => {
          setCurrentView(
            new URLSearchParams(window.location.search).get('view') || 'dashboard'
          );
          setIsUnlocked(true);
        }}
      />
    );
  }

  return (
    <>
      <DailyInterestSimulation />
      <div id="dashboardPage">
      <header>
        <FestivalDecoration />
        <FestivalEffects className="festival-effects--hero" />
        <div className="top">
          <div className="brand">
            ✦ save<span>wise</span>
          </div>

          <div className="tag">
            EARN · UPSKILL · INVEST
          </div>
        </div>

        <div className="hero">
          <div className="eyebrow">
            YOUR PERSONAL WEALTH DASHBOARD
          </div>

          <div className="hero-title-row">
            <div>
              <h1 className="hero-headline">
                <CompanyBankLogo className="hero-headline-icon" />
                <span>Be the Lender. Build Wealth with Confidence.</span>
              </h1>
              <p>
                Build valuable skills, grow your earning potential, and invest consistently
                to create a stronger financial future.
              </p>
            </div>

            <div className="hero-growth-column">
              <div
                className="hero-rbi-trust"
                title="The banks shown are regulated by the Reserve Bank of India."
              >
                <RbiSymbol className="hero-rbi-symbol" />
                <span>Governed by RBI</span>
              </div>
              <div className="hero-growth-card">
                <span>Your plan could reach</span>
                <strong><b id="heroProjected">—</b><em aria-label="Growing">↗</em></strong>
                <small><i></i> Keep investing. Stay consistent.</small>
              </div>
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
              aria-label="Estimated funds calendar"
            >
              <div className="interest-calendar-heading">
                <div>
                  <span className="interest-calendar-kicker">
                    SAVINGS FUNDS TRACKER
                  </span>
                  <h3 id="interestCalendarMonth"></h3>
                </div>
                <span className="interest-calendar-growth" id="interestCalendarGrowthDays"></span>
              </div>
              <div className="interest-calendar-summary">
                <strong id="interestCalendarTotal">₹0</strong>
                <span>funds credited this month</span>
              </div>
              <div className="interest-calendar-weekdays" aria-hidden="true">
                <span>S</span><span>M</span><span>T</span><span>W</span>
                <span>T</span><span>F</span><span>S</span>
              </div>
              <div
                className="interest-calendar-days"
                id="interestCalendarDays"
                role="list"
                aria-label="Current month funds accrual"
              ></div>
              <p className="interest-calendar-note">
                ✓ marks each day that has passed in the current month.
              </p>
            </section>

            <Investments
              onTotalChange={total => {
                setBankInvestments(total);
                const initialInput = document.getElementById('initial');
                if (!initialInput) return;
                initialInput.value = String(INITIAL_INVESTMENT_BASE + total);
                initialInput.dispatchEvent(
                  new Event('input', { bubbles: true })
                );
              }}
            />

            <div className="field initial-total-field">
              <label htmlFor="initial">
                Investments
                <span className="hint">
                  ₹
                </span>
              </label>

              <input
                id="initial"
                type="number"
                min="0"
                step="1000"
                defaultValue={INITIAL_INVESTMENT_BASE}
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
                  Funds growth rate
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
                  min="0"
                  max="50"
                  step=".5"
                  defaultValue="1"
                />
              </div>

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
            <a
              className="investor-card-open"
              href="?view=company"
              data-page-link="company"
              aria-label="Open Preetham Investment Bank company performance"
            />
            <div className="investor-card-top">
              <CompanyBankLogo className="investor-card-mark" />
              <div>
                <h2>Preetham Investment Bank</h2>
              </div>
              <span className="investor-card-motto">EARN · UPSKILL · INVEST</span>
            </div>
            <div className="investor-card-bottom">
              <div>
                <strong>Preetham M.N</strong>
                <span>Founder &amp; Investor</span>
              </div>
            </div>
            <InvestorTurnover financials={companyFinancials} />
          </section>
          <section className="panel rbi-repo-rate-panel" aria-labelledby="rbiRepoRateTitle">
            <div className="rbi-repo-rate-heading">
              <span className="rbi-repo-rate-icon-wrap" aria-hidden="true">
                <RbiSymbol className="rbi-symbol rbi-repo-rate-icon" />
              </span>
              <div>
                <span className="wealth-kicker">INDIA · RBI POLICY RATE</span>
                <h2 id="rbiRepoRateTitle">Repo rate</h2>
              </div>
            </div>
            <a
              className="rbi-repo-rate-link"
              href="https://www.tradingview.com/symbols/ECONOMICS-ININTR/"
              target="_blank"
              rel="noreferrer"
            >
              Charts by TradingView
            </a>
          </section>
          </div>

          <div className="right">

            <div className="metrics">

              <div className="metric primary">
                <div className="label">
                  Net Worth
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
                  Turnover
                </div>

                <div
                  className="value"
                >
                  <span id="interest">—</span><em aria-label="Turnover growing">↗</em>
                </div>

                <div className="detail">
                  Funds earned (not reinvested)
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
                  Funds ÷ your contributions
                </div>
              </div>

            </div>

            <div className="dashboard-feature-links">
              <a className="statement-card-link statement-card-link--statement" href="?view=statement" data-page-link="statement">
                <span className="statement-link-icon" aria-hidden="true">
                  <img src={`${import.meta.env.BASE_URL}bank-interest-icon.jpg`} alt="" />
                </span>
                <span className="statement-link-copy">
                  <strong>View funds statement</strong>
                  <small>Monthly funds projections</small>
                </span>
                <span className="statement-link-arrow" aria-hidden="true">→</span>
              </a>
              <a className="statement-card-link statement-card-link--compare" href="?view=shares" data-page-link="shares">
                <span className="statement-link-icon" aria-hidden="true">
                  <img src={`${import.meta.env.BASE_URL}stock-market-icon.webp`} alt="" />
                </span>
                <span className="statement-link-copy">
                  <strong>Bank shares, gold &amp; rental tracker</strong>
                  <small>Track shares, gold value &amp; rental income</small>
                </span>
                <span className="statement-link-arrow" aria-hidden="true">→</span>
              </a>
              <a className="statement-card-link statement-card-link--growth" href="?view=hourglass" data-page-link="hourglass">
                <span className="statement-link-icon" aria-hidden="true">
                  <img src={`${import.meta.env.BASE_URL}financial-growth-icon.webp`} alt="" />
                </span>
                <span className="statement-link-copy">
                  <strong>Explore investment growth</strong>
                  <small>See estimated payouts at a 6.5% annual rate</small>
                </span>
                <span className="statement-link-arrow" aria-hidden="true">→</span>
              </a>
              <a className="statement-card-link statement-card-link--tech" href="?view=tech" data-page-link="tech">
                <span className="statement-link-icon" aria-hidden="true">
                  <img src={`${import.meta.env.BASE_URL}macbook.jpg`} alt="" />
                </span>
                <span className="statement-link-copy">
                  <strong>Daily technology learning</strong>
                  <small>Fresh reads on coding, cloud, AI, and data</small>
                </span>
                <span className="statement-link-arrow" aria-hidden="true">→</span>
              </a>
              <a className="statement-card-link statement-card-link--banklab" href="?view=banklab" data-page-link="banklab">
                <span className="statement-link-icon" aria-hidden="true">
                  <img src={`${import.meta.env.BASE_URL}bank-statement-icon.jpg`} alt="" />
                </span>
                <span className="statement-link-copy">
                  <strong>Economics &amp; Finance</strong>
                  <small>Research and development</small>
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
                    Turnover by interval
                  </h2>

                  <p>
                    Track estimated funds growth through your savings plan.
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
                  aria-label="Turnover per interval bar chart"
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
                    projected funds and total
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
                      <strong>Governed by RBI</strong>
                    </div>
                    <div className="engine-core">
                      <span className="engine-ring ring-one" />
                      <span className="engine-ring ring-two" />
                      <RbiSymbol className="rbi-symbol" />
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

              <CompoundingIllustration />

            </div>

          </div>

        </div>

        <div className="footer">
          Savings projections use simple interest; earned funds are not reinvested. Actual rates, taxes, fees and deposit timing may differ.
        </div>
      </main>
      </div>

      <section id="bankStatementPage" className="statement-page" hidden>
        <header className="statement-page-header">
          <div className="statement-page-top">
            <a className="statement-brand" href="?" data-page-link="dashboard">
              <CompanyBankLogo className="statement-brand-mark" />
              <span className="statement-brand-copy">
                <strong>Preetham Investment Bank</strong>
                <small>DAILY FUNDS LEDGER</small>
              </span>
            </a>
            <span className="statement-page-tag">FUNDS PROJECTION</span>
          </div>
        </header>

        <main className="statement-main">
          <a className="statement-back-link" href="?" data-page-link="dashboard">
            <span aria-hidden="true">←</span> Back to savings dashboard
          </a>

          <section className="branch-statement" aria-labelledby="statementTitle">
            <div className="branch-statement-heading">
              <div>
                <span className="statement-kicker">PREETHAM INVESTMENT BANK · FUNDS PROJECTION</span>
                <h1 id="statementTitle">Daily Funds Projection</h1>
                <p>Track per-day funds across the duration selected in the main calculator.</p>
              </div>
            </div>

            <div className="statement-period-bar">
              <div>
                <span>Projection range</span>
                <strong id="statementRange"></strong>
              </div>
              <span className="statement-period-type" id="statementPeriodType"></span>
            </div>

            <div className="statement-credit-summary">
              <span><i className="statement-growth-dot" aria-hidden="true"></i><span id="statementInterestLabel">Projected funds over selected duration</span></span>
              <strong id="statementInterest">₹0.00</strong>
            </div>

            <section className="statement-activity-panel" aria-labelledby="statementActivityTitle">
              <div className="statement-activity-heading">
                <div>
                  <span className="statement-kicker">INVESTMENTS ONLY THIS MONTH · CONTRIBUTIONS FROM NEXT MONTH</span>
                  <h2 id="statementActivityTitle">Daily funds by month</h2>
                </div>
                <span className="statement-activity-count" id="statementActivityCount">Preparing projection</span>
              </div>
              <div className="statement-activity-navigation" aria-label="Projection year navigation">
                <button id="statementPreviousYear" type="button" disabled>← Previous year</button>
                <strong id="statementProjectionYear">Projection year 1 of 1</strong>
                <button id="statementNextYear" type="button" disabled>Next year →</button>
              </div>
              <div className="statement-activity-chart-scroll">
                <div id="statementActivityChart" className="statement-activity-chart" />
              </div>
              <div className="statement-activity-foot">
                <span className="statement-activity-key"><i className="statement-activity-legend-dot is-current" aria-hidden="true" />Current daily funds · Investments only</span>
                <span className="statement-activity-key"><i className="statement-activity-legend-dot is-projected" aria-hidden="true" />Projected month-end daily funds · no reinvestment</span>
                <span>Projection is illustrative, not guaranteed</span>
              </div>
            </section>

            <section className="monthly-investment-history" aria-labelledby="monthlyInvestmentHistoryTitle">
              <div className="statement-activity-heading">
                <div>
                  <span className="statement-kicker">MONTHLY CONTRIBUTIONS · JAN 2026 TO CURRENT</span>
                  <h2 id="monthlyInvestmentHistoryTitle">Cumulative balance</h2>
                  <p>Bars follow the main-page contribution schedule; any remaining Investments amount is split evenly across the displayed months.</p>
                </div>
                <span className="statement-activity-count" id="monthlyInvestmentRange">Preparing history</span>
              </div>
              <div className="statement-activity-chart-scroll monthly-investment-chart-scroll">
                <div id="monthlyInvestmentChart" className="statement-activity-chart" />
              </div>
              <div className="statement-activity-foot">
                <span className="statement-activity-key">
                  <i className="monthly-investment-legend-swatch" aria-hidden="true" />
                  Cumulative balance · no interest
                </span>
                <span>Hover or focus a bar to see the cumulative balance.</span>
              </div>
            </section>

            <div className="statement-page-foot">
              <span>Projection only · not an actual bank transaction</span>
              <span id="statementPeriodTypeFoot">Based on the main-page inputs</span>
            </div>
          </section>
        </main>
      </section>

      <ShareMarket
        cumulativeInterest={monthlyCumulativeInterest}
        investmentValue={mainPageInvestment}
      />
      <HourglassPage />
      <TechIndustryPage active={currentView === 'tech'} />
      <BankSimulator active={currentView === 'banklab'} />
      <CompanyPerformancePage
        active={currentView === 'company'}
        financials={companyFinancials}
        bankInvestments={bankInvestments}
      />
    </>
  );
}