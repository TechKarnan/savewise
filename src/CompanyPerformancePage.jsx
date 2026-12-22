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
const SECTOR_REFERENCE_INVESTMENT = 1_225_000;
const SECTOR_DISTRIBUTION = [
  {
    label: 'Retail & Individual Loans (Retail)',
    share: 40.5,
    icon: 'retail',
    referenceAmount: 496_394,
    color: '#0c6b45'
  },
  {
    label: 'Investments (G-Secs & Bonds) (Invest.)',
    share: 22.5,
    icon: 'certificate',
    referenceAmount: 275_666,
    color: '#16875f'
  },
  {
    label: 'Corporate & Wholesale Loans (Corp.)',
    share: 18,
    icon: 'building',
    referenceAmount: 220_463,
    color: '#26945d'
  },
  {
    label: 'MSME, Agri & Small Business',
    share: 13.6,
    icon: 'agriculture',
    referenceAmount: 166_648,
    color: '#3fa56a'
  },
  {
    label: 'Cash & RBI Reserves',
    share: 5.4,
    icon: 'bank',
    referenceAmount: 65_829,
    color: '#73b883'
  }
];
const INVESTMENT_BANK_FUNDERS = [
  { name: 'Subex', image: 'subex-funder-logo.jpg', className: 'subex' },
  { name: 'Jio Platforms Limited', image: 'jio-platforms-funder-logo.jpg', className: 'jio' },
  { name: 'Blackhawk Networks', image: 'blackhawk-network-funder-logo.webp', className: 'blackhawk' }
];

const SectorDistributionIcon = ({ type, color }) => (
  <svg
    className="company-sector-distribution-icon"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ color }}
    aria-hidden="true"
  >
    {type === 'retail' && (
      <>
        <circle cx="9" cy="7" r="3.5" />
        <path d="M2.5 20v-1.5A3.5 3.5 0 0 1 6 15h6a3.5 3.5 0 0 1 3.5 3.5V20M16 3.7a3.5 3.5 0 0 1 0 6.6M17 15h1.5a3 3 0 0 1 3 3v2" />
      </>
    )}
    {type === 'certificate' && (
      <>
        <rect x="5" y="3" width="14" height="18" rx="2" />
        <path d="M8 7h8M8 10.5h8M8 14h4M14 17l2-1 2 1v-3h-4z" />
      </>
    )}
    {type === 'building' && (
      <>
        <path d="M3 21h18M5 21V6l7-3 7 3v15M9 9h.01M15 9h.01M9 13h.01M15 13h.01M10 21v-4h4v4" />
      </>
    )}
    {type === 'agriculture' && (
      <>
        <path d="M3 21h18M5 21v-7l7-4 7 4v7M12 10V4M12 7c0-2 2-3 4-3 0 2-1 4-4 4M12 9c0-2-2-3-4-3 0 2 1 4 4 4" />
      </>
    )}
    {type === 'bank' && (
      <>
        <path d="m3 9 9-6 9 6M4 10h16M6 10v8m4-8v8m4-8v8m4-8v8M3 20h18" />
      </>
    )}
  </svg>
);

const formatSectorAmount = amount => {
  if (amount >= 1e7) return `₹${(amount / 1e7).toFixed(2)} Cr`;
  if (amount >= 1e5) return `₹${(amount / 1e5).toFixed(2)} L`;
  if (amount >= 1e3) return `₹${(amount / 1e3).toFixed(2)} K`;
  return formatCompactINR(amount);
};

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
  const investmentSectorDistribution = investmentAmount === null
    ? []
    : SECTOR_DISTRIBUTION.map(sector => ({
        ...sector,
        amount: investmentAmount * sector.referenceAmount / SECTOR_REFERENCE_INVESTMENT
      }));
  const metrics = [
    { label: 'Total funds', value: formatCompactINR(totalFundsAvailable), detail: 'Provided period funds + bank investments' },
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
            <div className="company-profile-title-row">
              <CompanyBankLogo className="company-profile-logo" />
              <h1 id="companyPerformanceTitle">Preetham Investment Bank</h1>
            </div>
            <p>Historical company cash activity and daily dashboard projections in one view.</p>
          </div>
          <div className="company-profile-facts" aria-label="Company details">
            <div><span>Headquarters</span><strong>Bengaluru</strong></div>
            <div><span>Founded</span><strong>2021</strong></div>
            <div><span>Total funds</span><strong>{formatCompactINR(totalFundsAvailable)}</strong></div>
          </div>
        </section>

        <section className="company-funders-panel" aria-label="Funders and raisers">
          <div className="company-funders-marquee" role="region" aria-label="Subex, Jio Platforms Limited, and Blackhawk Networks">
            <div className="company-funders-track">
              {Array.from({ length: 8 }, (_, copyIndex) => (
                <div
                  className="company-funders-group"
                  key={copyIndex}
                  aria-hidden={copyIndex > 0 ? 'true' : undefined}
                >
                  {INVESTMENT_BANK_FUNDERS.map(funder => (
                    <div className="company-funder-card" key={funder.className}>
                      <img
                        className={`company-funder-logo company-funder-logo--${funder.className}`}
                        src={`${import.meta.env.BASE_URL}${funder.image}`}
                        alt={copyIndex > 0 ? '' : funder.name}
                      />
                    </div>
                  ))}
                </div>
              ))}
            </div>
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
              <p>Total funds: {formatCompactINR(totalFundsAvailable)}</p>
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

        {investmentAmount !== null && (
          <article className="company-sector-distribution-card" aria-label="Sector distribution">
            <ul className="company-sector-distribution-legend">
              {investmentSectorDistribution.map(sector => (
                <li key={sector.label}>
                  <SectorDistributionIcon type={sector.icon} color={sector.color} />
                  <span>{sector.label} : {formatSectorAmount(sector.amount)}</span>
                </li>
              ))}
            </ul>
          </article>
        )}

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
