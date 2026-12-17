import React, { useState } from 'react';

const CHART = {
  width: 920,
  height: 360,
  left: 80,
  right: 24,
  top: 28,
  bottom: 292
};

const formatCompactINR = amount => {
  if (!Number.isFinite(amount)) return '—';
  if (amount >= 1e7) return `₹${(amount / 1e7).toFixed(2)} Cr`;
  if (amount >= 1e5) return `₹${(amount / 1e5).toFixed(2)} L`;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
};

const FUNDING_VALUE = 4_700_000;

export default function CompanyPerformancePage({ active, financials }) {
  const [hoveredChartPoint, setHoveredChartPoint] = useState(null);
  const { principal, interest, end, years, history } = financials ?? {};
  const yearsLabel = Number.isFinite(years)
    ? `${years} ${years === 1 ? 'year' : 'years'}`
    : '—';
  const chartHistory = Array.isArray(history) && history.length > 1
    ? history
    : [
        { day: 0, date: new Date().toISOString(), principal: 0, interest: 0 },
        {
          day: Math.max(1, (years ?? 1) * 365),
          date: new Date(Date.now() + Math.max(1, (years ?? 1) * 365) * 86_400_000).toISOString(),
          principal: principal ?? 0,
          interest: interest ?? 0
        }
      ];
  const lastDay = chartHistory[chartHistory.length - 1].day || 1;
  const chartAxisMax = Math.ceil(Math.max(
    FUNDING_VALUE,
    ...chartHistory.flatMap(point => [point.principal, point.interest])
  ) / 1_000_000) * 1_000_000;
  const plotWidth = CHART.width - CHART.left - CHART.right;
  const plotHeight = CHART.bottom - CHART.top;
  const chartX = day => CHART.left + (day / lastDay) * plotWidth;
  const chartY = value =>
    CHART.bottom - (Math.max(0, value) / chartAxisMax) * plotHeight;
  const coordinatesFor = key => chartHistory
    .map(point => `${chartX(point.day)},${chartY(point[key])}`)
    .join(' ');
  const fundingY = chartY(FUNDING_VALUE);
  const lastPoint = chartHistory[chartHistory.length - 1];
  const monthYearFormatter = new Intl.DateTimeFormat('en-IN', {
    month: 'short',
    year: 'numeric'
  });
  const pointForDay = targetDay => chartHistory.reduce((nearest, point) =>
    Math.abs(point.day - targetDay) < Math.abs(nearest.day - targetDay)
      ? point
      : nearest
  );
  const timelineTicks = [0, 1, 2, 3, 4].map(tick => {
    const day = lastDay * tick / 4;
    return {
      tick,
      x: CHART.left + plotWidth * tick / 4,
      point: pointForDay(day)
    };
  });
  const hoveredPoint = hoveredChartPoint
    ? chartHistory[hoveredChartPoint.index]
    : null;
  const handleChartPointerMove = event => {
    const svgBounds = event.currentTarget.getBoundingClientRect();
    const wrapper = event.currentTarget.parentElement;
    const wrapperBounds = wrapper.getBoundingClientRect();
    const pointerX = (event.clientX - svgBounds.left) / svgBounds.width * CHART.width;
    const targetDay = Math.max(
      0,
      Math.min(lastDay, ((pointerX - CHART.left) / plotWidth) * lastDay)
    );
    let nearestIndex = 0;
    let nearestDistance = Infinity;
    chartHistory.forEach((point, index) => {
      const distance = Math.abs(point.day - targetDay);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = index;
      }
    });
    const tooltipWidth = 224;
    const tooltipLeft = Math.max(
      8,
      Math.min(
        event.clientX - wrapperBounds.left + 12,
        wrapper.clientWidth - tooltipWidth - 8
      )
    );
    setHoveredChartPoint({ index: nearestIndex, left: tooltipLeft });
  };
  const areaForInvestments = `${coordinatesFor('principal')} L${chartX(lastDay)},${CHART.bottom} L${chartX(0)},${CHART.bottom} Z`;
  const projectedGrowth = Number.isFinite(principal) && principal > 0 && Number.isFinite(interest)
    ? (interest / principal) * 100
    : null;
  const metrics = [
    { label: 'Funding value', value: '₹47 L', detail: 'Expected up to Mar 2027' },
    { label: 'Investments', value: formatCompactINR(principal), detail: 'Main page total contributions' },
    { label: 'Profits', value: formatCompactINR(interest), detail: `Savings projection · ${yearsLabel}` },
    { label: 'Investment + profit', value: formatCompactINR(end), detail: `Savings projection · ${yearsLabel}` }
  ];

  return (
    <section
      id="companyPerformancePage"
      className="company-performance-page"
      aria-labelledby="companyPerformanceTitle"
      hidden={!active}
    >
      <header className="statement-page-header">
        <div className="statement-page-top">
          <a className="statement-brand" href="?" data-page-link="dashboard">
            ✦ save<span>wise</span>
          </a>
          <span className="statement-page-tag">COMPANY OVERVIEW</span>
        </div>
      </header>

      <main className="company-performance-main">
        <a className="statement-back-link" href="?" data-page-link="dashboard">
          <span aria-hidden="true">←</span> Back to savings dashboard
        </a>

        <section className="company-profile-panel">
          <div className="company-profile-copy">
            <span className="company-performance-kicker">YOUR PERSONAL WEALTH VENTURE</span>
            <h1 id="companyPerformanceTitle">Preetham Private Limited</h1>
            <p>Company details and a live savings projection from your dashboard.</p>
          </div>
          <div className="company-profile-facts" aria-label="Company details">
            <div><span>Headquarters</span><strong>Bengaluru</strong></div>
            <div><span>Founded</span><strong>2026</strong></div>
            <div><span>Funding value</span><strong>₹47 lakhs</strong></div>
          </div>
        </section>

        <section className="company-performance-metrics" aria-label="Financial summary">
          {metrics.map(metric => (
            <article className="company-performance-metric" key={metric.label}>
              <span>{metric.label}</span>
              <strong>{metric.value}</strong>
              <small>{metric.detail}</small>
            </article>
          ))}
        </section>

        <section className="company-charts" aria-label="Financial charts">
          <article className="company-chart-card">
            <div className="company-chart-heading">
              <div>
                <span className="company-performance-kicker">YOUR GROWTH JOURNEY · {yearsLabel.toUpperCase()}</span>
                <h2>A clearer path to your goal</h2>
                <p>Your investments and projected profits climb toward the funding milestone.</p>
              </div>
              <span className="company-growth-badge">
                ↗ {projectedGrowth === null ? '—' : `${projectedGrowth.toFixed(1)}%`} projected growth
              </span>
            </div>
            <div className="company-line-chart-wrap">
              <svg
                key={`${years}-${principal}-${interest}`}
                className="company-line-chart"
                viewBox={`0 0 ${CHART.width} ${CHART.height}`}
                role="img"
                aria-label={`Investment growth over ${yearsLabel}: funding value ₹47 lakhs, investments ${formatCompactINR(lastPoint.principal)}, profits ${formatCompactINR(lastPoint.interest)}`}
                onPointerMove={handleChartPointerMove}
                onPointerLeave={() => setHoveredChartPoint(null)}
              >
                <defs>
                  <linearGradient id="company-investment-area" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#56d39a" stopOpacity=".32" />
                    <stop offset="100%" stopColor="#56d39a" stopOpacity=".015" />
                  </linearGradient>
                  <radialGradient id="company-goal-glow">
                    <stop offset="0%" stopColor="#f4cc7c" stopOpacity=".2" />
                    <stop offset="100%" stopColor="#f4cc7c" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <circle
                  cx={CHART.width - 106}
                  cy={fundingY}
                  r="72"
                  className="company-chart-goal-glow"
                  fill="url(#company-goal-glow)"
                />
                {[0, 1, 2, 3, 4].map(tick => {
                  const value = chartAxisMax * tick / 4;
                  const y = chartY(value);
                  return (
                    <g key={tick}>
                      <line
                        x1={CHART.left}
                        x2={CHART.width - CHART.right}
                        y1={y}
                        y2={y}
                        className="company-chart-grid-line"
                      />
                      <text
                        x={CHART.left - 10}
                        y={y + 4}
                        className="company-chart-axis-label"
                        textAnchor="end"
                      >
                        {formatCompactINR(value)}
                      </text>
                    </g>
                  );
                })}
                <path d={areaForInvestments} className="company-chart-investment-area" />
                <line
                  x1={CHART.left}
                  x2={CHART.width - CHART.right}
                  y1={fundingY}
                  y2={fundingY}
                  className="company-chart-line-funding"
                />
                <polyline
                  points={coordinatesFor('principal')}
                  className="company-chart-line-investments-glow"
                  pathLength="1"
                />
                <polyline
                  points={coordinatesFor('principal')}
                  className="company-chart-line-investments"
                  pathLength="1"
                />
                <polyline
                  points={coordinatesFor('interest')}
                  className="company-chart-line-profit-glow"
                  pathLength="1"
                />
                <polyline
                  points={coordinatesFor('interest')}
                  className="company-chart-line-profit"
                  pathLength="1"
                />
                {timelineTicks.slice(1, -1).map(({ tick, x, point }) => (
                  <g className="company-chart-waypoint" key={tick}>
                    <line
                      x1={x}
                      x2={x}
                      y1={chartY(point.principal)}
                      y2={CHART.bottom}
                    />
                    <circle cx={x} cy={chartY(point.principal)} r="7" />
                    <circle cx={x} cy={chartY(point.principal)} r="2.5" />
                  </g>
                ))}
                <g
                  className="company-chart-funding-marker"
                  transform={`translate(${CHART.width - CHART.right - 196} ${Math.max(CHART.top + 2, fundingY - 34)})`}
                >
                  <rect width="190" height="25" rx="12.5" />
                  <circle cx="13" cy="12.5" r="3" />
                  <text x="23" y="16">₹47L FUNDING MILESTONE</text>
                </g>
                <circle
                  cx={chartX(0)}
                  cy={chartY(chartHistory[0].principal)}
                  r="5"
                  className="company-chart-startpoint"
                />
                <circle
                  cx={chartX(lastPoint.day)}
                  cy={chartY(lastPoint.principal)}
                  r="5"
                  className="company-chart-endpoint-investments"
                />
                <circle
                  cx={chartX(lastPoint.day)}
                  cy={chartY(lastPoint.interest)}
                  r="5"
                  className="company-chart-endpoint-profit"
                />
                {hoveredPoint && (
                  <g className="company-chart-hover-indicator" pointerEvents="none">
                    <line
                      x1={chartX(hoveredPoint.day)}
                      x2={chartX(hoveredPoint.day)}
                      y1={CHART.top}
                      y2={CHART.bottom}
                    />
                    <circle cx={chartX(hoveredPoint.day)} cy={fundingY} r="4" />
                    <circle
                      cx={chartX(hoveredPoint.day)}
                      cy={chartY(hoveredPoint.principal)}
                      r="4"
                    />
                    <circle
                      cx={chartX(hoveredPoint.day)}
                      cy={chartY(hoveredPoint.interest)}
                      r="4"
                    />
                  </g>
                )}
                {timelineTicks.map(({ tick, x, point }) => {
                  return (
                    <text
                      key={tick}
                      x={x}
                      y={CHART.bottom + 27}
                      className="company-chart-axis-label company-chart-date-label"
                      textAnchor={tick === 0 ? 'start' : tick === 4 ? 'end' : 'middle'}
                    >
                      {monthYearFormatter.format(new Date(point.date))}
                    </text>
                  );
                })}
              </svg>
              {hoveredPoint && (
                <div
                  className="company-chart-tooltip"
                  style={{ left: `${hoveredChartPoint.left}px` }}
                  role="tooltip"
                >
                  <strong>{monthYearFormatter.format(new Date(hoveredPoint.date))}</strong>
                  <span><i className="company-legend-dot company-legend-funding" />Funding value <b>{formatCompactINR(FUNDING_VALUE)}</b></span>
                  <span><i className="company-legend-dot company-legend-investments" />Investments <b>{formatCompactINR(hoveredPoint.principal)}</b></span>
                  <span><i className="company-legend-dot company-legend-profit" />Profits <b>{formatCompactINR(hoveredPoint.interest)}</b></span>
                </div>
              )}
            </div>
            <div className="company-line-legend" aria-label="Chart legend">
              <span><i className="company-legend-dot company-legend-funding" /> Funding · ₹47 L · expected up to Mar 2027</span>
              <span><i className="company-legend-dot company-legend-investments" /> Investments · {formatCompactINR(lastPoint.principal)}</span>
              <span><i className="company-legend-dot company-legend-profit" /> Profits · {formatCompactINR(lastPoint.interest)}</span>
            </div>
            <p className="company-chart-note">
              Profits are projected savings interest, not realized company income. Keep investing consistently to grow your projected returns.
            </p>
          </article>
        </section>

        <p className="company-performance-disclaimer">
          Savings figures update from your dashboard and are projections, not audited company financial results or guaranteed returns. “Profits” refers to projected savings interest, not realized company income.
        </p>
      </main>
    </section>
  );
}
