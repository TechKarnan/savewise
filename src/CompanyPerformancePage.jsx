import React from 'react';
import CompanyBankLogo from './CompanyBankLogo.jsx';
import CompanyStatementInsights from './CompanyStatementInsights.jsx';
import { companyStatementInsights } from './companyStatementInsights.js';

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

const PERIOD_FUNDS_TOTAL = companyStatementInsights.totals.funds;
const ASSET_VALUE = 2_300_000;
const TURNOVER_TARGET = 1_000_000;

export default function CompanyPerformancePage({ active, financials, bankInvestments = 0 }) {
  const { initialInvestments, interest, end, years } = financials ?? {};
  const bankInvestmentAmount = Number.isFinite(bankInvestments)
    ? Math.max(0, bankInvestments)
    : 0;
  const totalFundsAvailable = PERIOD_FUNDS_TOTAL + bankInvestmentAmount;
  const turnoverProgress = Number.isFinite(interest)
    ? Math.min(100, Math.max(0, (interest / TURNOVER_TARGET) * 100))
    : 0;
  const yearsLabel = Number.isFinite(years)
    ? `${years} ${years === 1 ? 'year' : 'years'}`
    : '—';
  const investmentAmount = Number.isFinite(initialInvestments)
    ? Math.max(0, initialInvestments)
    : null;
  const spendingAmount = investmentAmount === null
    ? null
    : totalFundsAvailable - investmentAmount - ASSET_VALUE;
  const validAllocation = spendingAmount !== null && spendingAmount >= 0;
  const investmentShare = validAllocation
    ? (investmentAmount / totalFundsAvailable) * 100
    : null;
  const assetShare = validAllocation
    ? (ASSET_VALUE / totalFundsAvailable) * 100
    : null;
  const spendingShare = validAllocation
    ? (spendingAmount / totalFundsAvailable) * 100
    : null;
  const investmentAndSpending = investmentAmount + spendingAmount;
  const investmentBalance = investmentAndSpending > 0
    ? (investmentAmount / investmentAndSpending) * 100
    : 50;
  const investmentSpendingStatus = validAllocation
    ? investmentBalance < 100 / 3
      ? {
          label: 'Danger',
          detail: 'Estimated spending is more than twice the investments.',
          tone: 'danger'
        }
      : investmentBalance > 200 / 3
        ? {
            label: 'Growth',
            detail: 'Investments are more than twice the estimated spending.',
            tone: 'growing'
          }
        : {
            label: 'Stable',
            detail: 'Investments and estimated spending are within a balanced range.',
            tone: 'safe'
          }
    : null;
  const gaugeMarkerPosition = Math.min(97, Math.max(3, investmentBalance));
  const allocationBars = validAllocation
    ? [
        {
          label: 'Investments',
          amount: investmentAmount,
          share: investmentShare,
          className: 'investment'
        },
        {
          label: 'Assets',
          amount: ASSET_VALUE,
          share: assetShare,
          className: 'assets'
        },
        {
          label: 'Spending',
          amount: spendingAmount,
          share: spendingShare,
          className: 'spending'
        }
      ]
    : [];
  const metrics = [
    { label: 'Total funds available', value: formatCompactINR(totalFundsAvailable), detail: 'Provided period funds + bank investments' },
    { label: 'Investments', value: formatCompactINR(initialInvestments), detail: 'Main page investments' },
    { label: 'Turnover', value: formatCompactINR(interest), detail: `Savings projection · ${yearsLabel}` },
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
            <div className="company-profile-title-row">
              <CompanyBankLogo className="company-profile-logo" />
              <h1 id="companyPerformanceTitle">Preetham Investment Bank</h1>
            </div>
            <p>Historical company cash activity and daily dashboard projections in one view.</p>
          </div>
          <div className="company-profile-facts" aria-label="Company details">
            <div><span>Headquarters</span><strong>Bengaluru</strong></div>
            <div><span>Founded</span><strong>2021</strong></div>
            <div><span>Total funds available</span><strong>{formatCompactINR(totalFundsAvailable)}</strong></div>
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

        <article className="company-chart-card company-funds-bars-card">
          <div className="company-chart-heading">
            <div>
              <span className="company-performance-kicker">FUNDS BREAKDOWN</span>
              <h2>How total funds are allocated</h2>
              <p>Total funds available: {formatCompactINR(totalFundsAvailable)}</p>
            </div>
          </div>
          <div className="company-funds-bars-content">
            {!validAllocation ? (
              <p className="company-funds-bars-empty">
                {investmentAmount === null
                  ? 'Investment data is not available yet.'
                  : 'Investments and assets exceed total funds available, so remaining spending cannot be calculated.'}
              </p>
            ) : (
              <div
                key={`${active}-${investmentAmount}-${ASSET_VALUE}`}
                className="company-funds-bars"
                role="img"
                aria-label={`Allocation of total funds available ${formatCompactINR(totalFundsAvailable)}: ${allocationBars.map(bar => `${bar.label} ${formatCompactINR(bar.amount)}, ${bar.share.toFixed(1)} percent`).join('; ')}`}
              >
                {allocationBars.map(bar => (
                  <div className={`company-funds-bar-row company-funds-bar-${bar.className}`} key={bar.className}>
                    <div className="company-funds-bar-heading">
                      <span>{bar.label}</span>
                      <strong>{formatCompactINR(bar.amount)} <small>{bar.share.toFixed(1)}%</small></strong>
                    </div>
                    <div
                      className="company-funds-bar-track"
                      role="presentation"
                    >
                      <span style={{ width: `${bar.share}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          {Number.isFinite(interest) && (
            <div
              className="company-turnover-projection"
              role="img"
              aria-label={`Projected turnover over ${yearsLabel}: ${formatCompactINR(interest)} out of ${formatCompactINR(TURNOVER_TARGET)}. Shown separately from the funds allocation.`}
            >
              <div className="company-funds-bar-row company-funds-bar-spending company-funds-bar-turnover">
                <div className="company-funds-bar-heading">
                  <span>Turnover <small>Separate projection</small></span>
                  <strong>{formatCompactINR(interest)} <small>of {formatCompactINR(TURNOVER_TARGET)}</small></strong>
                </div>
                <div className="company-funds-bar-track" role="presentation">
                  <span style={{ width: `${turnoverProgress}%` }} />
                </div>
              </div>
            </div>
          )}
          {investmentSpendingStatus && (
            <div className="company-investment-spending-indicator">
              <div className="company-investment-spending-summary" role="status">
                <span className="company-performance-kicker">INVESTMENTS VS SPENDING</span>
                <strong className={`company-investment-spending-status is-${investmentSpendingStatus.tone}`}>
                  {investmentSpendingStatus.label}
                </strong>
                <p>{investmentSpendingStatus.detail}</p>
              </div>
              <div
                className="company-performance-gauge"
                role="img"
                aria-label={`Investment-spending indicator: ${investmentSpendingStatus.label}. Investments are ${formatCompactINR(investmentAmount)} and estimated spending is ${formatCompactINR(spendingAmount)}.`}
              >
                <div className="company-performance-gauge-track">
                  <span className="company-performance-gauge-zone is-danger" />
                  <span className="company-performance-gauge-zone is-safe" />
                  <span className="company-performance-gauge-zone is-growing" />
                  <span
                    className="company-performance-gauge-marker"
                    style={{ left: `${gaugeMarkerPosition}%` }}
                  >
                    ₹
                  </span>
                </div>
                <div className="company-performance-gauge-labels" aria-hidden="true">
                  <span>Danger</span>
                  <span>Stable</span>
                  <span>Growth</span>
                </div>
                <small>Danger: &lt;½× spending · Stable: ½–2× · Growth: &gt;2×</small>
              </div>
            </div>
          )}
          <p className="company-chart-note">
            Spending is an estimate based on total funds available minus investments and assets.
          </p>
        </article>

        <CompanyStatementInsights
          additionalFunds={bankInvestmentAmount}
          spendingAmount={validAllocation ? spendingAmount : null}
          spendingShare={validAllocation ? spendingShare : null}
        />

        <p className="company-performance-disclaimer">
          Fund totals are distributed evenly across the periods provided. Dashboard investment, profit, and ending-balance figures are savings projections, not audited business results or realized company income.
        </p>
      </main>
    </section>
  );
}
