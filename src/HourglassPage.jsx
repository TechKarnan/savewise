import React, { useEffect, useRef, useState } from 'react';

const MONTHLY_INVESTMENT = 100_000;
const ANNUAL_RATE = 0.065;
const MONTHLY_RATE = (1 + ANNUAL_RATE) ** (1 / 12) - 1;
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

function getInvestedPrincipal(month, initialInvestment, monthlyInvestment) {
  return initialInvestment + monthlyInvestment * Math.max(0, month);
}

export default function HourglassPage() {
  const [initialInvestment, setInitialInvestment] = useState(0);
  const [additionalMonthlyInvestment, setAdditionalMonthlyInvestment] = useState(0);
  const [animationMonth, setAnimationMonth] = useState(ANIMATION_START_MONTH);
  const animationAnchorRef = useRef({
    month: ANIMATION_START_MONTH,
    timestamp: performance.now(),
  });

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reducedMotion.matches) return undefined;

    const timer = window.setInterval(() => {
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
      const expectedY = CHART.bottom
        - getInvestedPrincipal(selectedMonth, initialInvestment, monthlyInvestment)
          * MONTHLY_RATE / axisMax
          * (CHART.bottom - CHART.top);
      if (
        chartX < CHART.left
        || chartX > markerX
        || chartY < CHART.top
        || chartY > CHART.bottom
        || Math.abs(chartY - expectedY) > 18
      ) return;
    }
    animationAnchorRef.current = { month: selectedMonth, timestamp: performance.now() };
    setAnimationMonth(selectedMonth);
  }

  const monthlyInvestment = MONTHLY_INVESTMENT + additionalMonthlyInvestment;
  const projection = Array.from({ length: MONTHS + 1 }, (_, month) => ({
    month,
    monthlyPayout: getInvestedPrincipal(month, initialInvestment, monthlyInvestment) * MONTHLY_RATE,
  }));
  const finalMonthlyPayout = projection[MONTHS].monthlyPayout;
  const totalInterestPaid = initialInvestment * MONTHLY_RATE * MONTHS
    + monthlyInvestment * MONTHLY_RATE * MONTHS * (MONTHS + 1) / 2;
  const totalPrincipalInvested = initialInvestment + monthlyInvestment * MONTHS;
  const axisStep = Math.max(1_000, Math.ceil(finalMonthlyPayout * 1.25 / 7_000) * 1_000);
  const axisMax = axisStep * 7;
  const currentPayout = getInvestedPrincipal(animationMonth, initialInvestment, monthlyInvestment)
    * MONTHLY_RATE;
  const markerDate = new Date(
    START_DATE.getFullYear(),
    START_DATE.getMonth() + Math.floor(animationMonth - ANIMATION_START_MONTH),
    1,
  );
  const markerMonthYear = new Intl.DateTimeFormat('en', {
    month: 'short',
    year: 'numeric',
  }).format(markerDate);
  const [markerX, markerY] = getPoint(animationMonth, currentPayout, axisMax).split(',').map(Number);
  const payoutLine = [
    ...projection
      .filter(({ month }) => month < animationMonth)
      .map(({ month, monthlyPayout }) => getPoint(month, monthlyPayout, axisMax)),
    `${markerX},${markerY}`,
  ].join(' ');
  const payoutArea = `${CHART.left},${CHART.bottom} ${payoutLine} ${markerX},${CHART.bottom}`;
  const displayedMonth = Math.floor(animationMonth);
  const displayedMonthlyPayout = getInvestedPrincipal(
    displayedMonth,
    initialInvestment,
    monthlyInvestment,
  ) * MONTHLY_RATE;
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
          <span className="statement-page-tag">UPSKILL · EARN · INVEST</span>
        </div>
      </header>

      <main className="hourglass-main">
        <a className="statement-back-link" href="?" data-page-link="dashboard">
          <span aria-hidden="true">←</span> Back to savings dashboard
        </a>

        <section className="compound-panel">
          <div className="compound-heading">
            <span className="share-market-kicker">MONTHLY INTEREST PAYOUTS</span>
            <h1 id="hourglassTitle">Small steps. A bigger future.</h1>
            <p>
              See estimated monthly interest payouts based on the same effective monthly-rate method used in the bank comparison.
            </p>
          </div>

          <div className="compound-assumption">
            <span><strong>{currency.format(initialInvestment)}</strong> initial investment</span>
            <span><strong>{currency.format(monthlyInvestment)}</strong> invested monthly</span>
            <span><strong>6.5%</strong> effective annual rate</span>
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
              <span>Add to monthly investment</span>
              <span className="compound-extra-input-control">
                <span aria-hidden="true">₹</span>
                <input
                  type="number"
                  min="0"
                  step="1000"
                  inputMode="numeric"
                  value={additionalMonthlyInvestment}
                  aria-label="Additional amount to invest each month"
                  onChange={event => {
                    const amount = Number(event.target.value);
                    setAdditionalMonthlyInvestment(Number.isFinite(amount) ? Math.max(0, amount) : 0);
                  }}
                />
              </span>
              <small>Added to the monthly ₹1 lakh investment</small>
            </label>
          </div>

          <div className="compound-chart-card">
            <div className="compound-chart-heading">
              <div>
                <strong>Estimated monthly interest payout</strong>
                <span>Paid out monthly, not reinvested · 6.5% effective annual rate</span>
              </div>
              <div className="compound-legend" aria-hidden="true">
                <span><i className="compound-legend-growth" /> Monthly payout</span>
              </div>
            </div>

            <div className="compound-chart-scroll">
              <svg
                className="compound-chart"
                viewBox="0 0 800 350"
                role="img"
                aria-label={`Estimated monthly interest payout reaches ${interestCurrency.format(finalMonthlyPayout)} in year 10 at a 6.5 percent effective annual rate`}
                onClick={resumeFromGraphPoint}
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
                <polygon className="compound-growth-area" points={payoutArea} />
                <polyline
                  className="compound-line-hitarea"
                  points={payoutLine}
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
                <polyline className="compound-growth-line" points={payoutLine} />
                <g
                  className="compound-travelling-marker"
                  transform={`translate(${markerX} ${markerY})`}
                  aria-hidden="true"
                >
                  <circle className="compound-endpoint-halo" r="10" />
                  <circle className="compound-endpoint" r="5" />
                  <text
                    className="compound-endpoint-label"
                    x={markerTextX}
                    y="-14"
                    textAnchor={markerTextAnchor}
                  >
                    {markerMonthYear} · {interestCurrency.format(displayedMonthlyPayout)} / mo
                  </text>
                </g>
              </svg>
            </div>
          </div>

          <div className="compound-results">
            <div>
              <span>Monthly payout in year 10</span>
              <strong>{interestCurrency.format(finalMonthlyPayout)}</strong>
            </div>
            <div>
              <span>Total principal invested</span>
              <strong>{currency.format(totalPrincipalInvested)}</strong>
            </div>
            <div>
              <span>Total interest paid over 10 years</span>
              <strong>{interestCurrency.format(totalInterestPaid)}</strong>
            </div>
          </div>

          <p className="compound-disclaimer">
            Assumes the monthly investment shown above is added at each month’s end and interest
            is paid out monthly using the effective monthly equivalent of a 6.5% annual rate,
            based on the principal already
            invested. Payouts are not reinvested, so this illustration does not include
            compounding. Actual rates, payout rules, fees and returns depend on the product and
            are not guaranteed.
          </p>
        </section>
      </main>
    </section>
  );
}
