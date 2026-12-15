import React, { useEffect, useRef, useState } from 'react';

const DEFAULT_MONTHLY_INVESTMENT = 100_000;
const YEARS = 10;
const MONTHS = YEARS * 12;
const ANIMATION_START_MONTH = 0;
const MONTH_STEP_INTERVAL_MS = 5_000;
const ANIMATION_FRAME_INTERVAL_MS = 50;
const START_DATE = new Date();
const CHART = { left: 76, right: 720, top: 28, bottom: 300 };
const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});
const interestCurrency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function getPoint(month, amount, maxValue) {
  const x = CHART.left + month / MONTHS * (CHART.right - CHART.left);
  const y = CHART.bottom - amount / maxValue * (CHART.bottom - CHART.top);
  return `${x.toFixed(1)},${y.toFixed(1)}`;
}

function getProjectionValueAtMonth(projection, month, valueKey) {
  const lowerMonth = Math.floor(month);
  const upperMonth = Math.min(projection.length - 1, lowerMonth + 1);
  const progress = month - lowerMonth;
  return projection[lowerMonth][valueKey]
    + (projection[upperMonth][valueKey] - projection[lowerMonth][valueKey]) * progress;
}

function formatCompoundAxisValue(value) {
  if (value >= 10_000_000) return `₹${(value / 10_000_000).toFixed(1)}Cr`;
  if (value >= 100_000) return `₹${(value / 100_000).toFixed(1)}L`;
  return value === 0 ? '₹0' : `₹${Math.round(value / 1_000)}k`;
}

export default function HourglassPage() {
  const [initialInvestment, setInitialInvestment] = useState(1_225_000);
  const [monthlyInvestment, setMonthlyInvestment] = useState(DEFAULT_MONTHLY_INVESTMENT);
  const [monthlyCompoundInvestment, setMonthlyCompoundInvestment] = useState(10_000);
  const [annualRatePercent, setAnnualRatePercent] = useState(6.5);
  const [animationMonth, setAnimationMonth] = useState(ANIMATION_START_MONTH);
  const isDraggingMarkerRef = useRef(false);
  const animationAnchorRef = useRef({
    month: ANIMATION_START_MONTH,
    timestamp: performance.now(),
  });

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reducedMotion.matches) return undefined;

    const timer = window.setInterval(() => {
      if (isDraggingMarkerRef.current) return;
      const anchor = animationAnchorRef.current;
      const month = anchor.month + (performance.now() - anchor.timestamp) / MONTH_STEP_INTERVAL_MS;
      if (month >= MONTHS) {
        animationAnchorRef.current = {
          month: ANIMATION_START_MONTH,
          timestamp: performance.now(),
        };
        setAnimationMonth(ANIMATION_START_MONTH);
        return;
      }
      setAnimationMonth(month);
    }, ANIMATION_FRAME_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, []);

  function setMarkerMonth(month) {
    const boundedMonth = Math.min(MONTHS, Math.max(ANIMATION_START_MONTH, month));
    animationAnchorRef.current = { month: boundedMonth, timestamp: performance.now() };
    setAnimationMonth(boundedMonth);
  }

  function getMonthAtPointer(event) {
    const svg = event.currentTarget.ownerSVGElement || event.currentTarget;
    const point = svg.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    const svgPoint = point.matrixTransform(svg.getScreenCTM().inverse());
    return (svgPoint.x - CHART.left) / (CHART.right - CHART.left) * MONTHS;
  }

  function startDraggingMarker(event) {
    event.preventDefault();
    event.stopPropagation();
    isDraggingMarkerRef.current = true;
    event.currentTarget.ownerSVGElement.setPointerCapture(event.pointerId);
  }

  function dragMarker(event) {
    if (!isDraggingMarkerRef.current) return;
    setMarkerMonth(getMonthAtPointer(event));
  }

  function stopDraggingMarker(event) {
    if (!isDraggingMarkerRef.current) return;
    isDraggingMarkerRef.current = false;
    animationAnchorRef.current.timestamp = performance.now();
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  function resumeFromGraphPoint(event) {
    let selectedMonth = animationMonth;
    if (event.type === 'click') {
      const bounds = event.currentTarget.getBoundingClientRect();
      const chartX = (event.clientX - bounds.left) * 800 / bounds.width;
      const chartY = (event.clientY - bounds.top) * 350 / bounds.height;
      selectedMonth = Math.min(
        animationMonth,
        Math.max(ANIMATION_START_MONTH, (chartX - CHART.left) / (CHART.right - CHART.left) * MONTHS),
      );
      const expectedBaseY = CHART.bottom
        - getProjectionValueAtMonth(projection, selectedMonth, 'basePayout')
          / axisMax * (CHART.bottom - CHART.top);
      const expectedCompoundY = CHART.bottom
        - getProjectionValueAtMonth(projection, selectedMonth, 'compoundValue')
          / compoundAxisMax * (CHART.bottom - CHART.top);
      if (
        chartX < CHART.left
        || chartX > markerX
        || chartY < CHART.top
        || chartY > CHART.bottom
        || Math.min(Math.abs(chartY - expectedBaseY), Math.abs(chartY - expectedCompoundY)) > 18
      ) return;
    }
    setMarkerMonth(selectedMonth);
  }

  const monthlyRate = (1 + annualRatePercent / 100) ** (1 / 12) - 1;
  const projection = [{
    month: 0,
    basePayout: initialInvestment * monthlyRate,
    compoundValue: 0,
  }];
  for (
    let month = 1, baseValue = initialInvestment, compoundValue = 0;
    month <= MONTHS;
    month += 1
  ) {
    baseValue += monthlyInvestment;
    compoundValue = (compoundValue + monthlyCompoundInvestment) * (1 + monthlyRate);
    projection.push({
      month,
      basePayout: baseValue * monthlyRate,
      compoundValue,
    });
  }
  const finalBasePayout = projection[MONTHS].basePayout;
  const finalCompoundValue = projection[MONTHS].compoundValue;
  const compoundPrincipal = monthlyCompoundInvestment * MONTHS;
  const finalCompoundInterest = finalCompoundValue - compoundPrincipal;
  const axisStep = Math.max(1_000, Math.ceil(finalBasePayout * 1.25 / 7_000) * 1_000);
  const axisMax = axisStep * 7;
  const compoundAxisStep = Math.max(
    1_000,
    Math.ceil(finalCompoundValue * 1.25 / 7_000) * 1_000,
  );
  const compoundAxisMax = compoundAxisStep * 7;
  const currentBasePayout = getProjectionValueAtMonth(projection, animationMonth, 'basePayout');
  const currentCompoundValue = getProjectionValueAtMonth(projection, animationMonth, 'compoundValue');
  const cumulativeMonth = Math.floor(animationMonth);
  const cumulativeInterestAtMarker = projection
    .slice(0, cumulativeMonth + 1)
    .reduce((total, item) => total + item.basePayout, 0);
  const markerDate = new Date(
    START_DATE.getFullYear(),
    START_DATE.getMonth() + Math.floor(animationMonth - ANIMATION_START_MONTH),
    1,
  );
  const markerMonthYear = new Intl.DateTimeFormat('en', {
    month: 'short',
    year: 'numeric',
  }).format(markerDate);
  const [markerX, markerY] = getPoint(animationMonth, currentBasePayout, axisMax).split(',').map(Number);
  const markerCompoundY = Number(getPoint(animationMonth, currentCompoundValue, compoundAxisMax).split(',')[1]);
  const basePayoutLine = [
    ...projection
      .filter(({ month }) => month < animationMonth)
      .map(({ month, basePayout }) => getPoint(month, basePayout, axisMax)),
    `${markerX},${markerY}`,
  ].join(' ');
  const compoundValueLine = [
    ...projection
      .filter(({ month }) => month < animationMonth)
      .map(({ month, compoundValue }) => getPoint(month, compoundValue, compoundAxisMax)),
    `${markerX},${markerCompoundY}`,
  ].join(' ');
  const basePayoutArea = `${CHART.left},${CHART.bottom} ${basePayoutLine} ${markerX},${CHART.bottom}`;
  const displayedMonth = Math.floor(animationMonth);
  const displayedBasePayout = getProjectionValueAtMonth(projection, displayedMonth, 'basePayout');
  const displayedCompoundValue = getProjectionValueAtMonth(projection, displayedMonth, 'compoundValue');
  const markerTextAnchor = markerX > CHART.right - 120 ? 'end' : 'start';
  const markerTextX = markerX > CHART.right - 120 ? -12 : 12;

  return (
    <section
      id="hourglassPage"
      className="hourglass-page"
      aria-labelledby="hourglassTitle"
      hidden
    >
      <header className="statement-page-header">
        <div className="statement-page-top">
          <a className="statement-brand" href="?" data-page-link="dashboard">
            ✦ save<span>wise</span>
          </a>
          <span className="statement-page-tag">EARN · UPSKILL · INVEST</span>
        </div>
      </header>

      <main className="hourglass-main">
        <a className="statement-back-link" href="?" data-page-link="dashboard">
          <span aria-hidden="true">←</span> Back to savings dashboard
        </a>

        <section className="compound-panel">
          <div className="compound-heading">
            <span className="share-market-kicker">EXPLORE INVESTMENT GROWTH</span>
            <h1 id="hourglassTitle">Small steps. A bigger future.</h1>
            <p>
              Compare monthly interest payouts with the growth of a separately compounded monthly investment.
            </p>
          </div>

          <div className="compound-assumption">
            <span><strong>{currency.format(initialInvestment)}</strong> initial investment</span>
            <span><strong>{currency.format(monthlyInvestment)}</strong> monthly non-compound investment</span>
            <span><strong>{currency.format(monthlyCompoundInvestment)}</strong> monthly compound investment</span>
            <span><strong>{annualRatePercent}%</strong> effective annual rate</span>
            <span><strong>10 years</strong> of monthly investing</span>
          </div>

          <div className="compound-investment-inputs">
            <label className="compound-extra-input">
              <span>Initial investment</span>
              <span className="compound-extra-input-control">
                <span aria-hidden="true">₹</span>
                <input
                  type="number"
                  min="0"
                  step="10000"
                  inputMode="numeric"
                  value={initialInvestment}
                  aria-label="One-time initial investment"
                  onChange={event => {
                    const amount = Number(event.target.value);
                    setInitialInvestment(Number.isFinite(amount) ? Math.max(0, amount) : 0);
                  }}
                />
              </span>
              <small>One-time amount invested at the start</small>
            </label>
            <label className="compound-extra-input">
              <span>Monthly non-compound investment</span>
              <span className="compound-extra-input-control">
                <span aria-hidden="true">₹</span>
                <input
                  type="number"
                  min="0"
                  step="10000"
                  inputMode="numeric"
                  value={monthlyInvestment}
                  aria-label="Monthly non-compound investment amount"
                  onChange={event => {
                    const amount = Number(event.target.value);
                    setMonthlyInvestment(Number.isFinite(amount) ? Math.max(0, amount) : 0);
                  }}
                />
              </span>
              <small>Monthly contribution; payout interest is not reinvested</small>
            </label>
            <label className="compound-extra-input">
              <span>Monthly compound investment</span>
              <span className="compound-extra-input-control">
                <span aria-hidden="true">₹</span>
                <input
                  type="number"
                  min="0"
                  step="1000"
                  inputMode="numeric"
                  value={monthlyCompoundInvestment}
                  aria-label="Monthly compound investment amount"
                  onChange={event => {
                    const amount = Number(event.target.value);
                    setMonthlyCompoundInvestment(Number.isFinite(amount) ? Math.max(0, amount) : 0);
                  }}
                />
              </span>
              <small>Added to the initial investment and compounded monthly</small>
            </label>
            <label className="compound-extra-input">
              <span>Annual interest rate</span>
              <span className="compound-extra-input-control">
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  inputMode="decimal"
                  value={annualRatePercent}
                  aria-label="Annual interest rate percentage"
                  onChange={event => {
                    const rate = Number(event.target.value);
                    setAnnualRatePercent(Number.isFinite(rate) ? Math.min(100, Math.max(0, rate)) : 0);
                  }}
                />
                <span aria-hidden="true">%</span>
              </span>
              <small>Effective annual rate</small>
            </label>
          </div>

          <div className="compound-chart-card">
            <div className="compound-chart-heading">
              <div>
                <strong>Monthly interest payout + compounded investment value</strong>
                <span>Non-compound payout stays separate · {annualRatePercent}% effective annual rate</span>
              </div>
              <div className="compound-legend" aria-hidden="true">
                <span><i className="compound-legend-growth" /> Monthly interest payout (left scale)</span>
                <span><i className="compound-legend-additional" /> Compound investment value from ₹0 (right scale)</span>
              </div>
            </div>

            <div className="compound-chart-scroll">
              <svg
                className="compound-chart"
                viewBox="0 0 800 350"
                role="img"
                aria-label={`After 10 years, monthly non-compound interest is ${interestCurrency.format(finalBasePayout)} and the compound investment value is ${currency.format(finalCompoundValue)}, at ${annualRatePercent} percent effective annual rate`}
                onClick={resumeFromGraphPoint}
                onPointerMove={dragMarker}
                onPointerUp={stopDraggingMarker}
                onPointerCancel={stopDraggingMarker}
              >
                <defs>
                  <linearGradient id="compound-area-fill" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0" stopColor="#26a269" stopOpacity=".22" />
                    <stop offset="1" stopColor="#26a269" stopOpacity=".015" />
                  </linearGradient>
                </defs>
                {Array.from({ length: 8 }, (_, index) => index * axisStep).map(value => {
                  const y = CHART.bottom - value / axisMax * (CHART.bottom - CHART.top);
                  return (
                    <g key={value}>
                      <line className="compound-gridline" x1={CHART.left} x2={CHART.right} y1={y} y2={y} />
                      <text className="compound-axis-label" x={CHART.left - 12} y={y + 4} textAnchor="end">
                        {value === 0 ? '₹0' : `₹${value / 1000}k`}
                      </text>
                    </g>
                  );
                })}
                {(initialInvestment > 0 || monthlyCompoundInvestment > 0) && Array.from(
                  { length: 8 },
                  (_, index) => index * compoundAxisStep,
                ).map(value => {
                  const y = CHART.bottom - value / compoundAxisMax * (CHART.bottom - CHART.top);
                  return (
                    <text
                      className="compound-axis-label compound-additional-axis-label"
                      key={`compound-${value}`}
                      x={CHART.right + 12}
                      y={y + 4}
                      textAnchor="start"
                    >
                      {formatCompoundAxisValue(value)}
                    </text>
                  );
                })}
                {[0, 2, 4, 6, 8, 10].map(year => {
                  const x = CHART.left + year / YEARS * (CHART.right - CHART.left);
                  return (
                    <g key={year}>
                      <line className="compound-gridline compound-gridline-vertical" x1={x} x2={x} y1={CHART.top} y2={CHART.bottom} />
                      <text className="compound-axis-label" x={x} y={CHART.bottom + 27} textAnchor="middle">
                        {year}y
                      </text>
                    </g>
                  );
                })}
                <polygon className="compound-growth-area" points={basePayoutArea} />
                <polyline
                  className="compound-line-hitarea"
                  points={basePayoutLine}
                  role="button"
                  tabIndex="0"
                  aria-label="Restart the animation from this point on the graph"
                  onKeyDown={event => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      resumeFromGraphPoint(event);
                    }
                  }}
                />
                <polyline className="compound-growth-line" points={basePayoutLine} />
                {(initialInvestment > 0 || monthlyCompoundInvestment > 0) && (
                  <>
                    <polyline className="compound-additional-line" points={compoundValueLine} />
                    <g
                      className="compound-travelling-marker compound-additional-marker"
                      transform={`translate(${markerX} ${markerCompoundY})`}
                      role="slider"
                      tabIndex="0"
                      aria-label="Drag to explore the monthly compound investment value by date"
                      aria-valuemin={ANIMATION_START_MONTH}
                      aria-valuemax={MONTHS}
                      aria-valuenow={animationMonth.toFixed(1)}
                      aria-valuetext={`${markerMonthYear}, ${currency.format(displayedCompoundValue)} compound investment value`}
                      onPointerDown={startDraggingMarker}
                      onKeyDown={event => {
                        if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
                          event.preventDefault();
                          setMarkerMonth(animationMonth + 1);
                        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
                          event.preventDefault();
                          setMarkerMonth(animationMonth - 1);
                        } else if (event.key === 'Home') {
                          event.preventDefault();
                          setMarkerMonth(ANIMATION_START_MONTH);
                        } else if (event.key === 'End') {
                          event.preventDefault();
                          setMarkerMonth(MONTHS);
                        }
                      }}
                    >
                      <circle className="compound-endpoint-halo" r="10" />
                      <circle className="compound-endpoint" r="5" />
                      <text
                        className="compound-endpoint-label compound-additional-label"
                        x={markerTextX}
                        y="18"
                        textAnchor={markerTextAnchor}
                      >
                        {markerMonthYear} · {currency.format(displayedCompoundValue)}
                      </text>
                    </g>
                  </>
                )}
                <g
                  className="compound-travelling-marker"
                  transform={`translate(${markerX} ${markerY})`}
                  role="slider"
                  tabIndex="0"
                  aria-label="Drag to explore the base monthly interest payout by date"
                  aria-valuemin={ANIMATION_START_MONTH}
                  aria-valuemax={MONTHS}
                  aria-valuenow={animationMonth.toFixed(1)}
                  aria-valuetext={`${markerMonthYear}, ${interestCurrency.format(displayedBasePayout)} monthly interest payout from base investment`}
                  onPointerDown={startDraggingMarker}
                  onKeyDown={event => {
                    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
                      event.preventDefault();
                      setMarkerMonth(animationMonth + 1);
                    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
                      event.preventDefault();
                      setMarkerMonth(animationMonth - 1);
                    } else if (event.key === 'Home') {
                      event.preventDefault();
                      setMarkerMonth(ANIMATION_START_MONTH);
                    } else if (event.key === 'End') {
                      event.preventDefault();
                      setMarkerMonth(MONTHS);
                    }
                  }}
                >
                  <circle className="compound-endpoint-halo" r="10" />
                  <circle className="compound-endpoint" r="5" />
                  <text
                    className="compound-endpoint-label"
                    x={markerTextX}
                    y="-14"
                    textAnchor={markerTextAnchor}
                  >
                    {markerMonthYear} · {interestCurrency.format(displayedBasePayout)}
                  </text>
                </g>
              </svg>
            </div>
          </div>

          <div className="compound-results">
            <div>
              <span>Monthly interest in year 10</span>
              <strong>{interestCurrency.format(finalBasePayout)}</strong>
            </div>
            <div>
              <span>Compound investment value in year 10</span>
              <strong>{currency.format(finalCompoundValue)}</strong>
            </div>
            <div>
              <span>Interest earned on compound investment</span>
              <strong>{currency.format(finalCompoundInterest)}</strong>
            </div>
            <div className="compound-cumulative-card">
              <span>Guilt-free money</span>
              <strong>{markerMonthYear} · {interestCurrency.format(cumulativeInterestAtMarker)}</strong>
            </div>
          </div>

          <p className="compound-disclaimer">
            The green line shows monthly interest paid out on the initial investment and monthly
            non-compound investment. The gold line starts at ₹0 and shows only monthly compound
            contributions, with interest reinvested monthly; it excludes the initial investment.
            These are separate projections. Estimates use
            the effective monthly equivalent of a {annualRatePercent}% annual rate and are
            illustrative, not guaranteed.
          </p>
        </section>
      </main>
    </section>
  );
}
