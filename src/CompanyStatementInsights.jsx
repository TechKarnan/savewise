import React, { useState } from 'react';
import { companyStatementInsights as insights } from './companyStatementInsights.js';

const CHART = {
  width: 900,
  height: 276,
  left: 66,
  right: 16,
  top: 16,
  bottom: 226
};

const money = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2
});

const compactMoney = value => {
  if (value >= 10_000_000) return `₹${(value / 10_000_000).toFixed(1)} Cr`;
  if (value >= 100_000) return `₹${(value / 100_000).toFixed(value >= 1_000_000 ? 0 : 1)} L`;
  return `₹${Math.round(value / 1_000)}k`;
};

const monthDate = month => new Date(`${month}-01T12:00:00`);
const monthLabel = month => monthDate(month).toLocaleDateString('en-IN', {
  month: 'short',
  year: 'numeric'
});
const shortMonth = month => monthDate(month).toLocaleDateString('en-IN', {
  month: 'short',
  year: '2-digit'
});
const dateLabel = value => new Date(`${value}T12:00:00`).toLocaleDateString('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric'
});

const getTooltipPosition = event => {
  const wrapper = event.currentTarget.parentElement;
  const bounds = wrapper.getBoundingClientRect();
  const width = 206;
  const left = event.clientX - bounds.left + wrapper.scrollLeft + 12;
  const visibleLeft = wrapper.scrollLeft + 6;
  const visibleRight = wrapper.scrollLeft + wrapper.clientWidth - width - 6;
  return Math.max(visibleLeft, Math.min(left, Math.max(visibleLeft, visibleRight)));
};

function MonthlyFlowChart() {
  const [hovered, setHovered] = useState(null);
  const { monthly } = insights;
  const plotWidth = CHART.width - CHART.left - CHART.right;
  const plotHeight = CHART.bottom - CHART.top;
  const peakValue = Math.max(...monthly.map(([, funds]) => funds));
  const axisMax = Math.ceil(peakValue / 500_000) * 500_000;
  const slot = plotWidth / monthly.length;
  const barWidth = Math.min(7, slot * 0.32);
  const y = value => CHART.bottom - value / axisMax * plotHeight;
  const x = index => CHART.left + (index + 0.5) * slot;
  const handlePointerMove = event => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const pointerX = (event.clientX - bounds.left) / bounds.width * CHART.width;
    const index = Math.floor((pointerX - CHART.left) / slot);
    if (index >= 0 && index < monthly.length) {
      setHovered({ index, left: getTooltipPosition(event) });
    } else {
      setHovered(null);
    }
  };
  const handlePointerLeave = event => {
    if (event.pointerType !== 'touch') setHovered(null);
  };
  const hoveredMonth = hovered ? monthly[hovered.index] : null;

  return (
    <article className="statement-insight-chart-card">
      <div className="statement-insight-chart-heading">
        <div>
          <span className="company-performance-kicker">MONTHLY FUNDS</span>
          <h3>Monthly funds</h3>
        </div>
      </div>
      <div className="statement-insight-svg-wrap">
        <svg
          className="statement-insight-svg"
          viewBox={`0 0 ${CHART.width} ${CHART.height}`}
          role="img"
          aria-label={`Monthly funds from ${monthLabel(monthly[0][0])} to ${monthLabel(monthly[monthly.length - 1][0])}`}
          onPointerDown={handlePointerMove}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
        >
          {[0, 1, 2, 3].map(tick => {
            const value = axisMax * tick / 3;
            const gridY = y(value);
            return (
              <g key={tick}>
                <line x1={CHART.left} x2={CHART.width - CHART.right} y1={gridY} y2={gridY} className="statement-insight-grid" />
                <text x={CHART.left - 9} y={gridY + 4} textAnchor="end" className="statement-insight-axis-label">
                  {compactMoney(value)}
                </text>
              </g>
            );
          })}
          {monthly.map(([month, funds], index) => {
            const center = x(index);
            const fundsY = y(funds);
            return (
              <g key={month}>
                <rect
                  x={center - barWidth / 2}
                  y={fundsY}
                  width={barWidth}
                  height={CHART.bottom - fundsY}
                  rx="2"
                  className="statement-insight-fund-bar"
                />
                {index % 6 === 0 && (
                  <text x={center} y={CHART.bottom + 22} textAnchor="middle" className="statement-insight-date-label">
                    {shortMonth(month)}
                  </text>
                )}
              </g>
            );
          })}
          {hoveredMonth && (
            <line
              x1={x(hovered.index)}
              x2={x(hovered.index)}
              y1={CHART.top}
              y2={CHART.bottom}
              className="statement-insight-hover-line"
            />
          )}
        </svg>
        {hoveredMonth && (
          <div className="statement-insight-tooltip" style={{ left: `${hovered.left}px` }} role="tooltip">
            <strong>{monthLabel(hoveredMonth[0])}</strong>
            <span><i className="is-fund" />Funds <b>{money.format(hoveredMonth[1])}</b></span>
          </div>
        )}
      </div>
      <p className="statement-insight-chart-note">
        Fund totals are distributed evenly within each period you provided. Tap a month or hover to see its amount.
      </p>
    </article>
  );
}

function CumulativeFundsChart() {
  const [hovered, setHovered] = useState(null);
  const monthly = insights.monthly.reduce((running, [month, funds]) => {
    const previousTotal = running.length ? running[running.length - 1][1] : 0;
    running.push([month, previousTotal + funds]);
    return running;
  }, []);
  const plotWidth = CHART.width - CHART.left - CHART.right;
  const plotHeight = CHART.bottom - CHART.top;
  const slot = plotWidth / (monthly.length - 1);
  const axisMax = Math.ceil(Math.max(...monthly.map(point => point[1])) / 500_000) * 500_000;
  const y = value => CHART.bottom - value / axisMax * plotHeight;
  const x = index => CHART.left + index * slot;
  const points = monthly.map(([, funds], index) => `${x(index)},${y(funds)}`).join(' ');
  const area = `${points} L${x(monthly.length - 1)},${CHART.bottom} L${x(0)},${CHART.bottom} Z`;
  const handlePointerMove = event => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const pointerX = (event.clientX - bounds.left) / bounds.width * CHART.width;
    const index = Math.round((pointerX - CHART.left) / slot);
    if (index >= 0 && index < monthly.length) {
      setHovered({ index, left: getTooltipPosition(event) });
    } else {
      setHovered(null);
    }
  };
  const handlePointerLeave = event => {
    if (event.pointerType !== 'touch') setHovered(null);
  };
  const hoveredMonth = hovered ? monthly[hovered.index] : null;

  return (
    <article className="statement-insight-chart-card">
      <div className="statement-insight-chart-heading">
        <div>
          <span className="company-performance-kicker">FUND GROWTH</span>
          <h3>Cumulative funds</h3>
        </div>
        <strong className="statement-insight-cumulative-total">{money.format(insights.totals.funds)}</strong>
      </div>
      <div className="statement-insight-svg-wrap">
        <svg
          className="statement-insight-svg"
          viewBox={`0 0 ${CHART.width} ${CHART.height}`}
          role="img"
          aria-label={`Cumulative funds from ${monthLabel(monthly[0][0])} to ${monthLabel(monthly[monthly.length - 1][0])}`}
          onPointerDown={handlePointerMove}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
        >
          {[0, 1, 2, 3].map(tick => {
            const value = axisMax * tick / 3;
            const gridY = y(value);
            return (
              <g key={tick}>
                <line x1={CHART.left} x2={CHART.width - CHART.right} y1={gridY} y2={gridY} className="statement-insight-grid" />
                <text x={CHART.left - 9} y={gridY + 4} textAnchor="end" className="statement-insight-axis-label">
                  {compactMoney(value)}
                </text>
              </g>
            );
          })}
          <path d={area} className="statement-insight-cumulative-area" />
          <polyline points={points} className="statement-insight-cumulative-line" />
          {hoveredMonth && (
            <g className="statement-insight-cumulative-hover">
              <line
                x1={x(hovered.index)}
                x2={x(hovered.index)}
                y1={CHART.top}
                y2={CHART.bottom}
              />
              <circle cx={x(hovered.index)} cy={y(hoveredMonth[1])} r="5" />
            </g>
          )}
          {monthly.filter((_, index) => index % 6 === 0).map(([month], index) => {
            const sourceIndex = monthly.findIndex(row => row[0] === month);
            return (
              <text key={month} x={x(sourceIndex)} y={CHART.bottom + 22} textAnchor="middle" className="statement-insight-date-label">
                {shortMonth(month)}
              </text>
            );
          })}
        </svg>
        {hoveredMonth && (
          <div className="statement-insight-tooltip" style={{ left: `${hovered.left}px` }} role="tooltip">
            <strong>{monthLabel(hoveredMonth[0])}</strong>
            <span className="statement-insight-tooltip-plain">
              Cumulative funds
              <b>{money.format(hoveredMonth[1])}</b>
            </span>
          </div>
        )}
      </div>
      <p className="statement-insight-chart-note">
        Running total of supplied monthly funds; this is not an account balance. Tap a month or hover to inspect it.
      </p>
    </article>
  );
}

export default function CompanyStatementInsights({
  additionalFunds = 0,
  spendingAmount,
  spendingShare
}) {
  const { totals } = insights;
  const totalFunds = totals.funds + additionalFunds;
  const averageMonthlySpending = Number.isFinite(spendingAmount)
    ? spendingAmount / insights.period.months
    : null;
  const yearlySummary = [...insights.monthly.reduce((years, row) => {
    const year = row[0].slice(0, 4);
    if (!years.has(year)) {
      years.set(year, {
        year,
        months: [],
        funds: 0
      });
    }
    const summary = years.get(year);
    summary.months.push(row);
    summary.funds += row[1];
    return years;
  }, new Map()).values()].map(year => ({
    ...year,
    isPartial: year.months[0][0].slice(5, 7) !== '01' ||
      year.months[year.months.length - 1][0].slice(5, 7) !== '12'
  }));
  const reportStart = dateLabel(insights.period.start);
  const reportEnd = dateLabel(insights.period.end);
  const metrics = [
    {
      label: 'Total funds',
      value: money.format(totalFunds),
      detail: additionalFunds > 0
        ? `Across all supplied periods + ${money.format(additionalFunds)} in bank investments`
        : 'Across all supplied periods'
    },
    {
      label: 'Avg spending per month',
      value: averageMonthlySpending === null ? '—' : money.format(averageMonthlySpending),
      detail: Number.isFinite(spendingAmount) && Number.isFinite(spendingShare)
        ? `Based on ₹${(spendingAmount / 100_000).toFixed(2)} L estimated spending · ${spendingShare.toFixed(1)}% of total funds`
        : 'Spending estimate unavailable'
    }
  ];

  return (
    <section className="company-statement-insights" aria-labelledby="statementInsightsTitle">
      <div className="statement-insights-heading">
        <div>
          <span className="company-performance-kicker">COMPANY FUNDS REPORT</span>
          <h2 id="statementInsightsTitle">Company performance report</h2>
          <p>{reportStart} – {reportEnd} · Period totals distributed evenly by month</p>
        </div>
      </div>

      <div className="statement-insight-metrics">
        {metrics.map(metric => (
          <article className="statement-insight-metric" key={metric.label}>
            <span>{metric.label}</span>
            <strong>{metric.value}</strong>
            <small>{metric.detail}</small>
          </article>
        ))}
      </div>

      <div className="statement-insight-charts">
        <MonthlyFlowChart />
        <CumulativeFundsChart />
      </div>

      <article className="statement-insight-yearly">
        <div className="statement-insight-yearly-heading">
          <div>
            <span className="company-performance-kicker">YEARLY SUMMARY</span>
            <h3>Funds by year</h3>
          </div>
        </div>
        <div className="statement-insight-table-wrap">
          <table>
            <thead>
              <tr><th>Year</th><th>Funds</th></tr>
            </thead>
            <tbody>
              {yearlySummary.map(year => (
                <tr key={year.year}>
                  <th scope="row">
                    {year.year}{year.isPartial ? '*' : ''}
                  </th>
                  <td>{money.format(year.funds)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="statement-insight-chart-note">
          * Partial calendar year. Monthly funds are evenly allocated from supplied period totals.
        </p>
      </article>

      <p className="statement-insight-caveat">
        The Total funds metric includes bank investments entered on the dashboard. Monthly and cumulative charts show only the supplied historical period totals; current bank investments are not assigned to past months.
      </p>
    </section>
  );
}
