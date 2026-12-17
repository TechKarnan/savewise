import React, { useState } from 'react';
import CompanyStatementInsights from './CompanyStatementInsights.jsx';
import { companyStatementInsights } from './companyStatementInsights.js';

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

const pieSlicePath = (center, radius, startAngle, endAngle) => {
  if (endAngle <= startAngle) return '';
  const pointAt = angle => {
    const radians = (angle * Math.PI) / 180;
    return {
      x: center + radius * Math.cos(radians),
      y: center + radius * Math.sin(radians)
    };
  };
  if (endAngle - startAngle >= 359.99) {
    const top = pointAt(startAngle);
    const bottom = pointAt(startAngle + 180);
    return `M ${center} ${center} L ${top.x} ${top.y} A ${radius} ${radius} 0 1 1 ${bottom.x} ${bottom.y} A ${radius} ${radius} 0 1 1 ${top.x} ${top.y} Z`;
  }
  const start = pointAt(startAngle);
  const end = pointAt(endAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${center} ${center} L ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x} ${end.y} Z`;
};

const TOTAL_FUNDS_AVAILABLE =
  companyStatementInsights.totals.openingBalance + companyStatementInsights.totals.credits;
const ASSET_VALUE = 2_300_000;

export default function CompanyPerformancePage({ active, financials }) {
  const [hoveredChartPoint, setHoveredChartPoint] = useState(null);
  const { principal, initialInvestments, interest, end, years, history } = financials ?? {};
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
    TOTAL_FUNDS_AVAILABLE,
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
  const totalFundsY = chartY(TOTAL_FUNDS_AVAILABLE);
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
  const investmentAmount = Number.isFinite(initialInvestments)
    ? Math.max(0, initialInvestments)
    : null;
  const spendingAmount = investmentAmount === null
    ? null
    : TOTAL_FUNDS_AVAILABLE - investmentAmount - ASSET_VALUE;
  const validAllocation = spendingAmount !== null && spendingAmount >= 0;
  const investmentShare = validAllocation
    ? (investmentAmount / TOTAL_FUNDS_AVAILABLE) * 100
    : null;
  const assetShare = validAllocation
    ? (ASSET_VALUE / TOTAL_FUNDS_AVAILABLE) * 100
    : null;
  const spendingShare = validAllocation
    ? (spendingAmount / TOTAL_FUNDS_AVAILABLE) * 100
    : null;
  const investmentEndAngle = investmentShare === null
    ? null
    : -90 + investmentShare * 3.6;
  const assetEndAngle = investmentEndAngle === null
    ? null
    : investmentEndAngle + assetShare * 3.6;
  const pieLabelPoint = (angle, radius) => {
    const radians = (angle * Math.PI) / 180;
    return {
      x: 100 + radius * Math.cos(radians),
      y: 100 + radius * Math.sin(radians)
    };
  };
  const investmentLabel = investmentShare === null
    ? null
    : pieLabelPoint(-90 + investmentShare * 1.8, 53);
  const assetLabel = assetShare === null
    ? null
    : pieLabelPoint(investmentEndAngle + assetShare * 1.8, 53);
  const spendingLabel = spendingShare === null
    ? null
    : pieLabelPoint(assetEndAngle + spendingShare * 1.8, 67);
  const pieSlices = validAllocation
    ? [
        {
          label: 'Investments',
          amount: investmentAmount,
          share: investmentShare,
          className: 'investment',
          path: pieSlicePath(100, 100, -90, investmentEndAngle)
        },
        {
          label: 'Assets',
          amount: ASSET_VALUE,
          share: assetShare,
          className: 'assets',
          path: pieSlicePath(100, 100, investmentEndAngle, assetEndAngle)
        },
        {
          label: 'Spending',
          amount: spendingAmount,
          share: spendingShare,
          className: 'spending',
          path: pieSlicePath(100, 100, assetEndAngle, 270)
        }
      ]
    : [];
  const metrics = [
    { label: 'Total funds available', value: formatCompactINR(TOTAL_FUNDS_AVAILABLE), detail: 'Starting balance + statement credits' },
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
            <div><span>Total funds available</span><strong>{formatCompactINR(TOTAL_FUNDS_AVAILABLE)}</strong></div>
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
                <p>Compare your investment projection with total funds recorded in the statements.</p>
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
                aria-label={`Investment growth over ${yearsLabel}: total funds available ${formatCompactINR(TOTAL_FUNDS_AVAILABLE)}, investments ${formatCompactINR(lastPoint.principal)}, profits ${formatCompactINR(lastPoint.interest)}`}
                onPointerMove={handleChartPointerMove}
                onPointerLeave={() => setHoveredChartPoint(null)}
              >
                <defs>
                  <linearGradient id="company-investment-area" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#56d39a" stopOpacity=".32" />
                    <stop offset="100%" stopColor="#56d39a" stopOpacity=".015" />
                  </linearGradient>
                </defs>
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
                  y1={totalFundsY}
                  y2={totalFundsY}
                  className="company-chart-line-available-funds"
                />
                <polyline
                  points={coordinatesFor('principal')}
                  className="company-chart-line-investments"
                  pathLength="1"
                />
                <polyline
                  points={coordinatesFor('interest')}
                  className="company-chart-line-profit"
                  pathLength="1"
                />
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
                    <circle cx={chartX(hoveredPoint.day)} cy={totalFundsY} r="4" />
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
                  <span><i className="company-legend-dot company-legend-available" />Total funds available <b>{formatCompactINR(TOTAL_FUNDS_AVAILABLE)}</b></span>
                  <span><i className="company-legend-dot company-legend-investments" />Investments <b>{formatCompactINR(hoveredPoint.principal)}</b></span>
                  <span><i className="company-legend-dot company-legend-profit" />Profits <b>{formatCompactINR(hoveredPoint.interest)}</b></span>
                </div>
              )}
            </div>
            <div className="company-line-legend" aria-label="Chart legend">
              <span><i className="company-legend-dot company-legend-available" /> Total funds available · {formatCompactINR(TOTAL_FUNDS_AVAILABLE)}</span>
              <span><i className="company-legend-dot company-legend-investments" /> Investments · {formatCompactINR(lastPoint.principal)}</span>
              <span><i className="company-legend-dot company-legend-profit" /> Profits · {formatCompactINR(lastPoint.interest)}</span>
            </div>
            <p className="company-chart-note">
              Profits are projected savings interest, not realized company income. Keep investing consistently to grow your projected returns.
            </p>
          </article>
        </section>

        <article className="company-chart-card company-funds-pie-card">
          <div className="company-chart-heading">
            <div>
              <span className="company-performance-kicker">FUNDS BREAKDOWN</span>
              <h2>How total funds are allocated</h2>
              <p>Total funds available: {formatCompactINR(TOTAL_FUNDS_AVAILABLE)}</p>
            </div>
          </div>
          <div className="company-funds-pie-content">
            {!validAllocation ? (
              <p className="company-funds-pie-empty">
                {investmentAmount === null
                  ? 'Investment data is not available yet.'
                  : 'Investments and assets exceed total funds available, so remaining spending cannot be calculated.'}
              </p>
            ) : (
              <>
                <svg
                  key={`${active}-${investmentAmount}-${ASSET_VALUE}`}
                  className="company-funds-pie"
                  viewBox="0 0 200 200"
                  role="img"
                  aria-label={`Allocation of total funds available ${formatCompactINR(TOTAL_FUNDS_AVAILABLE)}: investments ${formatCompactINR(investmentAmount)}, ${investmentShare.toFixed(1)} percent; assets ${formatCompactINR(ASSET_VALUE)}, ${assetShare.toFixed(1)} percent; spending ${formatCompactINR(spendingAmount)}, ${spendingShare.toFixed(1)} percent`}
                >
                  {pieSlices.map(slice => (
                    <path
                      key={slice.className}
                      d={slice.path}
                      className={`company-funds-pie-slice-${slice.className}`}
                    >
                      <title>{slice.label}: {formatCompactINR(slice.amount)} ({slice.share.toFixed(1)}%)</title>
                    </path>
                  ))}
                  <g className="company-funds-pie-labels" aria-hidden="true">
                    <text
                      x={investmentLabel.x}
                      y={investmentLabel.y - 2}
                      textAnchor="middle"
                      className="company-funds-pie-label-investment"
                    >
                      <tspan x={investmentLabel.x}>Investments</tspan>
                      <tspan x={investmentLabel.x} dy="10">{investmentShare.toFixed(1)}%</tspan>
                    </text>
                    <text
                      x={assetLabel.x}
                      y={assetLabel.y - 2}
                      textAnchor="middle"
                      className="company-funds-pie-label-assets"
                    >
                      <tspan x={assetLabel.x}>Assets</tspan>
                      <tspan x={assetLabel.x} dy="10">{assetShare.toFixed(1)}%</tspan>
                    </text>
                    {spendingShare > 0 && (
                      <text
                        x={spendingLabel.x}
                        y={spendingLabel.y - 2}
                        textAnchor="middle"
                        className="company-funds-pie-label-spending"
                      >
                        <tspan x={spendingLabel.x}>Spend</tspan>
                        <tspan x={spendingLabel.x} dy="8">{spendingShare.toFixed(1)}%</tspan>
                      </text>
                    )}
                  </g>
                </svg>
                <div className="company-funds-pie-legend">
                  {pieSlices.map(slice => (
                    <div key={slice.className}>
                      <span>
                        <i className={`company-funds-pie-key-${slice.className}`} />
                        {slice.label}
                      </span>
                      <strong>{formatCompactINR(slice.amount)} <small>{slice.share.toFixed(1)}%</small></strong>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
          <p className="company-chart-note">
            Investments use the main dashboard’s Initial investments value. Spending is the remaining amount after subtracting investments and assets from total funds available; it is an estimate, not transaction-category data.
          </p>
        </article>

        <CompanyStatementInsights />

        <p className="company-performance-disclaimer">
          Savings figures update from your dashboard and are projections, not audited company financial results or guaranteed returns. “Profits” refers to projected savings interest, not realized company income.
        </p>
      </main>
    </section>
  );
}
