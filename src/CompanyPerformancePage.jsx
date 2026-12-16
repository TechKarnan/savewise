import React, { useState } from 'react';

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

const CHART = {
  width: 900,
  height: 380,
  left: 72,
  right: 24,
  top: 24,
  bottom: 326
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
    : (() => {
        const startDate = new Date();
        return [
          { day: 0, date: startDate.toISOString(), principal: principal ?? 0, interest: 0 },
          {
            day: 1,
            date: new Date(startDate.getTime() + 86_400_000).toISOString(),
            principal: principal ?? 0,
            interest: interest ?? 0
          }
        ];
      })();
  const lastDay = chartHistory[chartHistory.length - 1].day || 1;
  const chartMaxValue = Math.max(
    FUNDING_VALUE,
    ...chartHistory.flatMap(point => [point.principal, point.interest])
  );
  const chartYMax = Math.ceil(chartMaxValue / 1_000_000) * 1_000_000;
  const plotWidth = CHART.width - CHART.left - CHART.right;
  const plotHeight = CHART.bottom - CHART.top;
  const chartX = day => CHART.left + (day / lastDay) * plotWidth;
  const chartY = value =>
    CHART.bottom - (Math.max(0, value) / chartYMax) * plotHeight;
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
  const xTickLabel = position => {
    const point = pointForDay(lastDay * position);
    return monthYearFormatter.format(new Date(point.date));
  };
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
    const tooltipWidth = 210;
    const tooltipMaxLeft = Math.max(8, wrapper.scrollWidth - tooltipWidth - 8);
    const tooltipLeft = Math.max(
      8,
      Math.min(
        wrapper.scrollLeft + event.clientX - wrapperBounds.left + 12,
        tooltipMaxLeft
      )
    );
    setHoveredChartPoint({ index: nearestIndex, left: tooltipLeft });
  };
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
                <span className="company-performance-kicker">FINANCIAL COMPARISON · {yearsLabel.toUpperCase()}</span>
                <h2>Funding and savings growth</h2>
                <p>Track funding, investments, and projected profit over your selected duration.</p>
              </div>
            </div>
            <div className="company-line-chart-wrap">
              <svg
                className="company-line-chart"
                viewBox={`0 0 ${CHART.width} ${CHART.height}`}
                role="img"
                aria-label={`Savings projection over ${yearsLabel}: funding value ₹47 lakhs, investments ${formatCompactINR(lastPoint.principal)}, profit ${formatCompactINR(lastPoint.interest)}`}
                onPointerMove={handleChartPointerMove}
                onPointerLeave={() => setHoveredChartPoint(null)}
              >
                {[0, 1, 2, 3, 4].map(tick => {
                  const value = chartYMax * tick / 4;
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
                <line
                  x1={CHART.left}
                  x2={CHART.width - CHART.right}
                  y1={fundingY}
                  y2={fundingY}
                  className="company-chart-line-funding"
                />
                <polyline
                  points={coordinatesFor('principal')}
                  className="company-chart-line-investments"
                />
                <polyline
                  points={coordinatesFor('interest')}
                  className="company-chart-line-profit"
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
                {[0, 1, 2, 3, 4].map(tick => {
                  const x = CHART.left + plotWidth * tick / 4;
                  return (
                    <text
                      key={tick}
                      x={x}
                      y={CHART.bottom + 27}
                      className="company-chart-axis-label company-chart-date-label"
                      textAnchor={tick === 0 ? 'start' : tick === 4 ? 'end' : 'middle'}
                    >
                      {xTickLabel(tick / 4)}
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
              <span><i className="company-legend-dot company-legend-funding" /> Funding value · expected up to Mar 2027</span>
              <span><i className="company-legend-dot company-legend-investments" /> Investments</span>
              <span><i className="company-legend-dot company-legend-profit" /> Profits</span>
            </div>
            <p className="company-chart-note">
              Profit is projected savings interest, not realized company income.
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
