import React from 'react';
import CompanyBankLogo from './CompanyBankLogo.jsx';
import CompanyStatementInsights from './CompanyStatementInsights.jsx';
import { banks } from './Investments.jsx';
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
    label: 'Retail & Individual Loans',
    share: 40.5,
    icon: 'retail',
    referenceAmount: 496_394,
    color: '#0c6b45',
    examples: [
      { name: 'Pradhan Mantri Awas Yojana (PMAY)', description: 'Credit-linked subsidized home loans for urban and rural families.', bankIds: ['axis', 'canara', 'ujjivan'] },
      { name: 'Maruti Suzuki & Hyundai Auto Buyers', description: 'Dealer-tied passenger car loans for retail buyers.', bankIds: ['kotak', 'axis', 'idfc'] },
      { name: 'Ather Energy & Ola Electric Buyers', description: "Two-wheeler EV loans funded via IDFC FIRST's Green Deposits and retail book.", bankIds: ['idfc'] },
      { name: 'PM Vidyalaxmi Scheme', description: 'Collateral-free higher education loans for students at premier Indian institutions.', bankIds: ['canara', 'axis'] },
      { name: 'Flipkart & Amazon No-Cost EMI Shoppers', description: 'Consumer durable and credit card installment loans.', bankIds: ['axis', 'kotak', 'idfc'] },
      { name: 'Bajaj & Hero MotoCorp Two-Wheeler Buyers', description: 'Commuter motorcycle loans across semi-urban and rural branches.', bankIds: ['idfc', 'ujjivan'] },
      { name: 'Muthoot / Manappuram-Style Household Gold Borrowers', description: 'Instant retail gold jewelry loans.', bankIds: ['canara', 'axis', 'ujjivan'] },
      { name: 'Prestige & Brigade Group Homebuyers', description: 'Approved apartment mortgages for salaried IT employees in cities like Bengaluru.', bankIds: ['axis', 'kotak', 'idfc'] },
      { name: 'Deendayal Antyodaya Yojana (DAY-NRLM)', description: "Women's Joint Liability Group (JLG) micro-loans.", bankIds: ['ujjivan', 'idfc'] },
      { name: 'Croma & Reliance Digital Consumer Finance', description: 'Point-of-sale appliance and smartphone EMI loans.', bankIds: ['idfc', 'kotak'] }
    ]
  },
  {
    label: 'Investments — G-Secs & Bonds',
    share: 22.5,
    icon: 'certificate',
    referenceAmount: 275_666,
    color: '#16875f',
    examples: [
      { name: 'Government of India Dated Securities (GOI G-Secs)', description: '10-year and 30-year sovereign bonds issued via the RBI.', bankIds: [] },
      { name: 'Government of India Treasury Bills (T-Bills)', description: '91-day, 182-day, and 364-day short-term central government debt.', bankIds: [] },
      { name: 'Karnataka & Maharashtra State Development Loans (SDLs)', description: 'State government bonds issued through RBI auctions.', bankIds: [] },
      { name: 'National Highways Authority of India (NHAI) Bonds', description: 'AAA-rated infrastructure bonds backed by the Government of India.', bankIds: [] },
      { name: 'Power Finance Corporation (PFC) & REC Limited Bonds', description: 'AAA-rated public sector power-financing debentures.', bankIds: [] },
      { name: 'NTPC Limited & Power Grid Corporation Bonds', description: 'Sovereign-linked corporate bonds held in bank treasury books.', bankIds: [] },
      { name: 'Reliance Industries Limited (RIL) Debentures', description: 'AAA-rated private corporate bonds and commercial papers.', bankIds: [] },
      { name: 'Tata Capital & Bajaj Finance NCDs', description: 'High-grade non-convertible debentures from top NBFCs.', bankIds: [] },
      { name: 'NABARD & SIDBI Bonds', description: 'Rural and small-industry development bonds qualifying for bank priority investments.', bankIds: [] },
      { name: 'SBI Mutual Fund & HDFC Liquid Fund Units', description: 'Overnight and liquid debt mutual fund units for daily treasury parking.', bankIds: [] }
    ]
  },
  {
    label: 'Corporate & Wholesale Loans',
    share: 18,
    icon: 'building',
    referenceAmount: 220_463,
    color: '#26945d',
    examples: [
      { name: 'Larsen & Toubro (L&T)', description: 'Working capital and project guarantees for metro rail, highway, and EPC construction.', bankIds: ['canara', 'axis'] },
      { name: 'Tata Motors & Mahindra & Mahindra', description: 'Supply chain and dealer inventory financing facilities.', bankIds: ['kotak', 'axis', 'idfc'] },
      { name: 'Adani Green Energy & Tata Power Renewables', description: 'Term loans for utility-scale solar and wind power projects.', bankIds: ['axis', 'canara'] },
      { name: 'Reliance Jio & Bharti Airtel', description: 'Corporate term loans and telecom tower/5G infrastructure credit lines.', bankIds: ['axis', 'canara', 'kotak'] },
      { name: 'JSW Steel & Tata Steel', description: 'Working capital cash-credit limits for steel manufacturing plants.', bankIds: ['canara', 'axis'] },
      { name: 'Embassy Office Parks & DLF Limited', description: 'Commercial real estate lease-rental discounting and IT park construction loans.', bankIds: ['kotak', 'axis'] },
      { name: 'Sun Pharma & Dr. Reddy’s Laboratories', description: 'Export packing credit and overseas working capital lines.', bankIds: ['kotak', 'axis'] },
      { name: 'Infosys & Wipro Supplier Ecosystem', description: 'Corporate credit lines and vendor financing for IT hardware/facility suppliers.', bankIds: ['axis', 'kotak'] },
      { name: 'Cholamandalam & Shriram Finance', description: 'Wholesale bank term loans lent to large NBFCs for onward vehicle lending.', bankIds: ['idfc', 'canara', 'kotak'] },
      { name: 'Indian Oil Corporation (IOCL) & HPCL', description: 'Short-term working capital lines for crude oil refining and fuel distribution.', bankIds: ['canara'] }
    ]
  },
  {
    label: 'MSME, Agri & Small Business Loans',
    share: 13.6,
    icon: 'agriculture',
    referenceAmount: 166_648,
    color: '#3fa56a',
    examples: [
      { name: 'Pradhan Mantri MUDRA Yojana (PMMY)', description: 'Shishu, Kishore, and Tarun loans up to ₹20 lakh for micro-entrepreneurs.', bankIds: ['canara', 'ujjivan', 'idfc'] },
      { name: 'Kisan Credit Card (KCC) Scheme', description: 'Crop cultivation and harvest loans for Indian farmers.', bankIds: ['canara'] },
      { name: "PM Street Vendor's AtmaNirbhar Nidhi (PM SVANidhi)", description: 'Micro working-capital loans for street vendors and hawkers.', bankIds: ['canara', 'ujjivan'] },
      { name: 'CGTMSE-Backed MSME Term Loans', description: 'Collateral-free loans up to ₹10 crore guaranteed by the Credit Guarantee Fund Trust for Micro and Small Enterprises.', bankIds: ['idfc', 'kotak', 'canara'] },
      { name: 'PM Vishwakarma Scheme', description: 'Subsidized credit for traditional artisans, carpenters, goldsmiths, and tailors.', bankIds: ['canara'] },
      { name: 'Agriculture Infrastructure Fund (AIF)', description: 'Loans for cold storages, rural warehouses, and food-processing units.', bankIds: ['canara', 'axis'] },
      { name: 'Stand-Up India Scheme', description: 'Greenfield enterprise loans between ₹10 lakh and ₹1 crore for SC/ST and women entrepreneurs.', bankIds: ['canara', 'axis'] },
      { name: 'PM Formalisation of Micro Food Processing Enterprises (PMFME)', description: 'Equipment loans for small bakeries, spice mills, and dairy units.', bankIds: ['canara', 'ujjivan'] },
      { name: 'Mahindra & John Deere Tractor Borrowers', description: 'Farm mechanization loans for small and medium farmers.', bankIds: ['kotak', 'canara'] },
      { name: 'Ashok Leyland Dost & Tata Ace Small Fleet Operators', description: 'Light commercial vehicle loans for local goods transporters.', bankIds: ['kotak', 'idfc', 'ujjivan'] }
    ]
  },
  {
    label: 'Cash & RBI Reserves',
    share: 5.4,
    icon: 'bank',
    referenceAmount: 65_829,
    color: '#73b883',
    examples: [
      { name: 'Reserve Bank of India (RBI) CRR Account', description: 'Mandatory 3% cash reserve balance held directly with the RBI in Mumbai.', bankIds: [] },
      { name: 'RBI Standing Deposit Facility (SDF)', description: 'Overnight surplus cash parked directly with the RBI without collateral.', bankIds: [] },
      { name: 'Clearing Corporation of India (CCIL) TREPS', description: 'Overnight tri-party repo lending against government securities.', bankIds: [] },
      { name: 'National Payments Corporation of India (NPCI) Settlement Pool', description: 'Prefunded liquidity buffers for instant 24/7 UPI and IMPS clearing.', bankIds: [] },
      { name: 'State Bank of India (SBI) Clearing Current Accounts', description: 'Operational settlement accounts used by smaller banks like Ujjivan SFB.', bankIds: ['ujjivan'] },
      { name: 'CMS Info Systems & Brink’s India ATM Vaults', description: 'Physical rupee notes loaded inside bank ATMs and cash-in-transit vans.', bankIds: [] },
      { name: 'RBI Currency Chests', description: 'Reserve bank-authorized cash vaults operated across major cities.', bankIds: ['canara', 'axis', 'kotak'] },
      { name: 'JPMorgan Chase & Citibank Nostro Accounts', description: 'US dollar clearing balances in New York for cross-border wire transfers.', bankIds: [] },
      { name: 'Interbank Call Money Market (NDS-CALL)', description: '1-day uncollateralized overnight lending between scheduled commercial banks.', bankIds: [] },
      { name: 'Branch Strongroom Physical Cash', description: 'Daily teller counter cash held across bank branches.', bankIds: ['axis', 'canara', 'idfc', 'kotak', 'ujjivan'] }
    ]
  }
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
            <p className="company-sector-distribution-note">
              Examples are illustrative; bank names identify institutions named in the supplied associations.
            </p>
            <div className="company-sector-distribution-categories">
              {investmentSectorDistribution.map((sector, sectorIndex) => (
                <details
                  className="company-sector-category"
                  key={sector.label}
                  open={sectorIndex === 0}
                >
                  <summary className="company-sector-category-summary">
                    <SectorDistributionIcon type={sector.icon} color={sector.color} />
                    <strong className="company-sector-category-title">{sector.label}</strong>
                    <span className="company-sector-category-value">
                      {formatSectorAmount(sector.amount)} · {sector.share.toFixed(1)}%
                    </span>
                  </summary>
                  <ol className="company-sector-example-list">
                    {sector.examples.map(example => {
                      const associatedBanks = banks.filter(bank => example.bankIds.includes(bank.id));
                      return (
                        <li className="company-sector-example" key={example.name}>
                          <p className="company-sector-example-copy">
                            <strong>{example.name}</strong> — {example.description}
                          </p>
                          {associatedBanks.length > 0 && (
                            <div className="company-sector-example-banks">
                              {associatedBanks.map(bank => (
                                <span className="company-sector-bank" key={bank.id}>
                                  <span>{bank.label}</span>
                                </span>
                              ))}
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ol>
                </details>
              ))}
            </div>
          </article>
        )}

        <CompanyStatementInsights
          additionalFunds={bankInvestmentAmount}
          spendingAmount={validAllocation ? spendingAmount : null}
          spendingShare={validAllocation ? spendingShare : null}
        />

        <p className="company-performance-disclaimer">
          Fund totals are distributed evenly across the periods provided. Sector examples and bank associations are illustrative, not verified bank exposures. Dashboard investment, profit, and ending-balance figures are savings projections, not audited business results or realized company income.
        </p>
      </main>
    </section>
  );
}
