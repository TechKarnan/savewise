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
  return Math.max(6, Math.min(left, wrapper.scrollWidth - width - 6));
};

function MonthlyFlowChart() {
  const [hovered, setHovered] = useState(null);
  const { monthly } = insights;
  const plotWidth = CHART.width - CHART.left - CHART.right;
  const plotHeight = CHART.bottom - CHART.top;
  const peakValue = Math.max(...monthly.flatMap(([, debit, credit]) => [debit, credit]));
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
  const hoveredMonth = hovered ? monthly[hovered.index] : null;

  return (
    <article className="statement-insight-chart-card">
      <div className="statement-insight-chart-heading">
        <div>
          <span className="company-performance-kicker">MONTHLY CASH FLOW</span>
          <h3>Withdrawals and credits</h3>
        </div>
        <div className="statement-insight-legend">
          <span><i className="is-withdrawal" /> Withdrawals</span>
          <span><i className="is-credit" /> Credits</span>
        </div>
      </div>
      <div className="statement-insight-svg-wrap">
        <svg
          className="statement-insight-svg"
          viewBox={`0 0 ${CHART.width} ${CHART.height}`}
          role="img"
          aria-label="Monthly withdrawals and credits from December 2023 to December 2026"
          onPointerMove={handlePointerMove}
          onPointerLeave={() => setHovered(null)}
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
          {monthly.map(([month, withdrawals, credits], index) => {
            const center = x(index);
            const withdrawalY = y(withdrawals);
            const creditY = y(credits);
            return (
              <g key={month}>
                <rect
                  x={center - barWidth - 1}
                  y={withdrawalY}
                  width={barWidth}
                  height={CHART.bottom - withdrawalY}
                  rx="2"
                  className="statement-insight-withdrawal-bar"
                />
                <rect
                  x={center + 1}
                  y={creditY}
                  width={barWidth}
                  height={CHART.bottom - creditY}
                  rx="2"
                  className="statement-insight-credit-bar"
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
            <span><i className="is-withdrawal" />Withdrawals <b>{money.format(hoveredMonth[1])}</b></span>
            <span><i className="is-credit" />Credits <b>{money.format(hoveredMonth[2])}</b></span>
            <span className="statement-insight-tooltip-plain">Transactions <b>{hoveredMonth[4].toLocaleString('en-IN')}</b></span>
          </div>
        )}
      </div>
      <p className="statement-insight-chart-note">
        Hover over a month to compare its withdrawals and credits. December 2023 and December 2026 are partial months.
      </p>
    </article>
  );
}

function BalanceChart() {
  const [hovered, setHovered] = useState(null);
  const { monthly } = insights;
  const plotWidth = CHART.width - CHART.left - CHART.right;
  const plotHeight = CHART.bottom - CHART.top;
  const slot = plotWidth / (monthly.length - 1);
  const maxBalance = Math.ceil(Math.max(...monthly.map(point => point[3])) / 250_000) * 250_000;
  const y = value => CHART.bottom - value / maxBalance * plotHeight;
  const x = index => CHART.left + index * slot;
  const points = monthly.map(([, , , balance], index) => `${x(index)},${y(balance)}`).join(' ');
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
  const hoveredMonth = hovered ? monthly[hovered.index] : null;

  return (
    <article className="statement-insight-chart-card">
      <div className="statement-insight-chart-heading">
        <div>
          <span className="company-performance-kicker">ACCOUNT BALANCE</span>
          <h3>Money left at month-end</h3>
        </div>
        <strong className="statement-insight-end-balance">{money.format(insights.totals.closingBalance)}</strong>
      </div>
      <div className="statement-insight-svg-wrap">
        <svg
          className="statement-insight-svg"
          viewBox={`0 0 ${CHART.width} ${CHART.height}`}
          role="img"
          aria-label="Monthly closing balance from December 2023 to December 2026"
          onPointerMove={handlePointerMove}
          onPointerLeave={() => setHovered(null)}
        >
          {[0, 1, 2, 3].map(tick => {
            const value = maxBalance * tick / 3;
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
          <path d={area} className="statement-insight-balance-area" />
          <polyline points={points} className="statement-insight-balance-line" />
          {hoveredMonth && (
            <g className="statement-insight-balance-hover">
              <line
                x1={x(hovered.index)}
                x2={x(hovered.index)}
                y1={CHART.top}
                y2={CHART.bottom}
              />
              <circle cx={x(hovered.index)} cy={y(hoveredMonth[3])} r="5" />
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
            <span className="statement-insight-tooltip-plain">Money left at month-end <b>{money.format(hoveredMonth[3])}</b></span>
          </div>
        )}
      </div>
      <p className="statement-insight-chart-note">
        This is what remained in the account after the last recorded transaction of each month. Hover to see the amount.
      </p>
    </article>
  );
}

export default function CompanyStatementInsights() {
  const { totals } = insights;
  const partialMonths = new Set([
    insights.period.start.slice(0, 7),
    insights.period.end.slice(0, 7)
  ]);
  const yearlySummary = [...insights.monthly.reduce((years, row) => {
    const year = row[0].slice(0, 4);
    if (!years.has(year)) {
      years.set(year, { year, months: [], withdrawals: 0, credits: 0, transactions: 0 });
    }
    const summary = years.get(year);
    summary.months.push(row);
    summary.withdrawals += row[1];
    summary.credits += row[2];
    summary.transactions += row[4];
    return years;
  }, new Map()).values()].map(year => ({
    ...year,
    isPartial: year.months.some(([month]) => partialMonths.has(month))
  }));
  const reportStart = dateLabel(insights.period.start);
  const reportEnd = dateLabel(insights.period.end);
  const metrics = [
    {
      label: 'Total withdrawals',
      value: money.format(totals.withdrawals),
      detail: `${totals.debitTransactions.toLocaleString('en-IN')} debit transactions`
    },
    {
      label: 'Total funds available',
      value: money.format(totals.openingBalance + totals.credits),
      detail: `Starting balance ${money.format(totals.openingBalance)} + credits ${money.format(totals.credits)}`
    },
    {
      label: 'Closing balance',
      value: money.format(totals.closingBalance),
      detail: `Opening balance: ${money.format(totals.openingBalance)}`
    }
  ];

  return (
    <section className="company-statement-insights" aria-labelledby="statementInsightsTitle">
      <div className="statement-insights-heading">
        <div>
          <span className="company-performance-kicker">THREE ACCOUNT STATEMENTS · {totals.transactions.toLocaleString('en-IN')} TRANSACTIONS</span>
          <h2 id="statementInsightsTitle">Account activity insights</h2>
          <p>{reportStart} – {reportEnd} · Combined from the three sample reports</p>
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
        <BalanceChart />
      </div>

      <article className="statement-insight-yearly">
        <div className="statement-insight-yearly-heading">
          <div>
            <span className="company-performance-kicker">YEARLY SUMMARY</span>
            <h3>Credits and withdrawals by year</h3>
          </div>
          <span className="statement-insight-yearly-note">Net = credits minus withdrawals</span>
        </div>
        <div className="statement-insight-table-wrap">
          <table>
            <thead>
              <tr><th>Year</th><th>Withdrawals</th><th>Credits</th><th>Net cash flow (in − out)</th><th>Transactions</th></tr>
            </thead>
            <tbody>
              {yearlySummary.map(year => (
                <tr key={year.year}>
                  <th scope="row">{year.year}{year.isPartial ? '*' : ''}</th>
                  <td>{money.format(year.withdrawals)}</td>
                  <td>{money.format(year.credits)}</td>
                  <td>{year.credits >= year.withdrawals ? '+' : '−'}{money.format(Math.abs(year.credits - year.withdrawals))}</td>
                  <td>{year.transactions.toLocaleString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="statement-insight-chart-note">
          * Partial year.
        </p>
      </article>

      <p className="statement-insight-caveat">
        Net cash flow is credits (money in) minus withdrawals (money out); a negative result means more money went out than came in. Reports include transaction dates, debit, credit and balance, but no transaction descriptions. Withdrawals may include transfers, so they cannot reliably be classified as purchases or spending categories. Monthly average excludes the partial first and last months; balances and totals reflect the statement rows provided.
      </p>
    </section>
  );
}
