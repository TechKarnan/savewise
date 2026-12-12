import React, { useState } from 'react';
import { banks } from './Investments.jsx';

const quarters = {
  q2fy27: {
    label: 'Q2 FY27',
    months: 'July–September 2026',
    date: '30 September 2026',
    balances: {
      axis: {
        loans: 1_373_727,
        loanLabel: 'Net advances',
        deposits: 1_452_066
      },
      canara: {
        loans: 1_375_060,
        loanLabel: 'Global gross advances',
        deposits: 1_697_305
      },
      idfc: {
        loans: 338_929,
        loanLabel: 'Loans and advances',
        deposits: 348_583
      },
      kotak: {
        loans: 582_855,
        loanLabel: 'Advances',
        deposits: 606_234
      },
      ujjivan: {
        loans: 45_699,
        loanLabel: 'Gross loan book',
        deposits: 50_643
      }
    }
  },
  q1fy27: {
    label: 'Q1 FY27',
    months: 'April–June 2026',
    date: '30 June 2026',
    balances: {
      axis: {
        loans: 1_261_557,
        loanLabel: 'Net advances',
        deposits: 1_372_936
      },
      canara: {
        loans: 1_293_381,
        loanLabel: 'Global advances',
        deposits: 1_611_685
      },
      idfc: {
        loans: 305_488,
        loanLabel: 'Loans and advances',
        deposits: 311_892
      },
      kotak: {
        loans: 512_249,
        loanLabel: 'Net advances',
        deposits: 572_820
      },
      ujjivan: {
        loans: 42_903,
        loanLabel: 'Gross loan book',
        deposits: 48_129
      }
    }
  },
  q4fy26: {
    label: 'Q4 FY26',
    months: 'January–March 2026',
    date: '31 March 2026',
    balances: {
      axis: {
        loans: 1_233_570,
        loanLabel: 'Net advances',
        deposits: 1_335_834
      },
      canara: {
        loans: 1_237_548,
        loanLabel: 'Global gross advances',
        deposits: 1_568_678
      },
      idfc: {
        loans: 290_362,
        loanLabel: 'Loans and advances',
        deposits: 294_475
      },
      kotak: {
        loans: 496_009,
        loanLabel: 'Net advances',
        deposits: 572_456
      },
      ujjivan: {
        loans: 40_655,
        loanLabel: 'Gross loan book',
        deposits: 45_668
      }
    }
  }
};

const chart = {
  width: 960,
  height: 370,
  left: 64,
  top: 28,
  plotWidth: 850,
  plotHeight: 250,
  maxValueTrillion: 20
};

const yTicks = [0, 5, 10, 15, 20];
const rupeesInTrillion = value => value / 100_000;
const croreToRupees = value => value * 10_000_000;
const balanceWarningThreshold = 0.05;

function displayRupees(value) {
  const rupees = croreToRupees(value);
  if (rupees >= 1_000_000_000_000) {
    return `₹${(rupees / 1_000_000_000_000).toFixed(2)}T`;
  }
  if (rupees >= 1_000_000_000) {
    return `₹${(rupees / 1_000_000_000).toFixed(2)}B`;
  }
  return `₹${(rupees / 1_000_000).toFixed(2)}M`;
}

function getBalanceStatus(loans, deposits) {
  const differenceRatio = Math.abs(deposits - loans) / loans;

  if (differenceRatio <= balanceWarningThreshold) {
    return 'warn';
  }
  return deposits > loans ? 'safe' : 'danger';
}

function BankLoanDepositChart() {
  const [selectedQuarter, setSelectedQuarter] = useState('q2fy27');
  const quarter = quarters[selectedQuarter];
  const rows = banks.map(bank => ({
    bank,
    ...quarter.balances[bank.id],
    balanceStatus: getBalanceStatus(
      quarter.balances[bank.id].loans,
      quarter.balances[bank.id].deposits
    )
  }));
  const groupWidth = chart.plotWidth / rows.length;
  const barWidth = 34;
  const barGap = 9;
  const plotBottom = chart.top + chart.plotHeight;
  const toY = value =>
    plotBottom - (rupeesInTrillion(value) / chart.maxValueTrillion) * chart.plotHeight;

  return (
    <section className="share-quotes-section loan-deposit-section" aria-labelledby="loanDepositTitle">
      <div className="share-quotes-heading loan-deposit-heading">
        <div>
          <span className="share-market-kicker">BANK DISCLOSURES · QUARTERLY SNAPSHOTS</span>
          <div className="share-quotes-title-row">
            <h2 id="loanDepositTitle">Loans and customer deposits</h2>
          </div>
          <p>{quarter.months} · Reported balances as at {quarter.date}.</p>
        </div>
        <label className="loan-deposit-quarter-field">
          <span>Quarter</span>
          <select
            aria-label="Select bank balances quarter"
            value={selectedQuarter}
            onChange={event => setSelectedQuarter(event.target.value)}
          >
            {Object.entries(quarters).map(([key, item]) => (
              <option key={key} value={key}>{item.label} · {item.months}</option>
            ))}
          </select>
        </label>
      </div>

      <aside className="loan-deposit-sync-notice" aria-label="Next data sync reminder">
        <span className="loan-deposit-sync-icon" aria-hidden="true">↻</span>
        <div>
          <strong>Next sync: Q3 FY27 · expected January–February 2027</strong>
          <p>Q3 ends 31 December 2026. Timing is an estimate; sync each bank after its business update is published.</p>
        </div>
      </aside>

      <div className="loan-deposit-legend" aria-label="Chart legend">
        <span><i className="loan" />Loans / advances</span>
        <span><i className="deposit" />Customer deposits</span>
      </div>

      <div className="loan-deposit-chart-scroll">
        <svg
          key={selectedQuarter}
          className="loan-deposit-chart loan-deposit-desktop-chart"
          viewBox={`0 0 ${chart.width} ${chart.height}`}
          role="img"
          aria-labelledby="loanDepositChartTitle loanDepositChartDescription"
        >
          <title id="loanDepositChartTitle">{`Loans and customer deposits by bank, ${quarter.label}`}</title>
          <desc id="loanDepositChartDescription">
            Grouped bars compare verified reported loan or advance balances and deposits for five banks in {quarter.label}.
            Missing figures are not estimated. Values use INR millions, billions, or trillions; the vertical scale is in trillions.
          </desc>
          {yTicks.map(tick => {
            const y = plotBottom - tick / chart.maxValueTrillion * chart.plotHeight;
            return (
              <g key={tick}>
                <line
                  className={tick === 0 ? 'loan-deposit-baseline' : 'loan-deposit-gridline'}
                  x1={chart.left}
                  x2={chart.left + chart.plotWidth}
                  y1={y}
                  y2={y}
                />
                <text className="loan-deposit-y-label" x={chart.left - 10} y={y + 5} textAnchor="end">
                  {tick === 0 ? '₹0' : `₹${tick}T`}
                </text>
              </g>
            );
          })}
          {rows.map(({ bank, loans, deposits, balanceStatus }, index) => {
            const center = chart.left + groupWidth * (index + 0.5);
            const loanX = center - barWidth - barGap / 2;
            const depositX = center + barGap / 2;
            const loanY = loans === undefined ? null : toY(loans);
            const depositY = deposits === undefined ? null : toY(deposits);
            const isUjjivan = bank.id === 'ujjivan';
            return (
              <g key={bank.id}>
                {loans !== undefined && (
                  <>
                    <rect
                      className="loan-deposit-loan-bar"
                      style={{ animationDelay: `${index * 220}ms` }}
                      x={loanX}
                      y={loanY}
                      width={barWidth}
                      height={plotBottom - loanY}
                      rx="3"
                    >
                      <title>{`${bank.label} loans / advances: ${displayRupees(loans)}`}</title>
                    </rect>
                    <text
                      className="loan-deposit-bar-value"
                      x={isUjjivan ? center - 4 : loanX + barWidth / 2}
                      y={loanY - 7}
                      textAnchor={isUjjivan ? 'end' : 'middle'}
                    >
                      {displayRupees(loans)}
                    </text>
                  </>
                )}
                {deposits !== undefined && (
                  <>
                    <rect
                      className="loan-deposit-deposit-bar"
                      style={{ animationDelay: `${index * 220 + 110}ms` }}
                      x={depositX}
                      y={depositY}
                      width={barWidth}
                      height={plotBottom - depositY}
                      rx="3"
                    >
                      <title>{`${bank.label} customer deposits: ${displayRupees(deposits)}`}</title>
                    </rect>
                    <text
                      className="loan-deposit-bar-value"
                      x={isUjjivan ? center + 4 : depositX + barWidth / 2}
                      y={depositY - 7}
                      textAnchor={isUjjivan ? 'start' : 'middle'}
                    >
                      {displayRupees(deposits)}
                    </text>
                  </>
                )}
                <text className="loan-deposit-bank-label" x={center} y={plotBottom + 25} textAnchor="middle">
                  {bank.label}
                </text>
                <g aria-label={`${bank.label}: ${balanceStatus} loan-to-deposit balance indicator`}>
                    <rect
                      className={`loan-deposit-status-badge-bg is-${balanceStatus}`}
                      x={center - 34}
                      y={plotBottom + 34}
                      width="68"
                      height="19"
                      rx="9.5"
                    />
                    <text className={`loan-deposit-status-badge is-${balanceStatus}`} x={center} y={plotBottom + 47} textAnchor="middle">
                      {balanceStatus.toUpperCase()}
                    </text>
                </g>
              </g>
            );
          })}
        </svg>
      </div>

      <div key={selectedQuarter} className="loan-deposit-mobile-chart" aria-label={`${quarter.label} loan and deposit chart by bank`}>
        {rows.map(({ bank, loans, deposits, balanceStatus }, index) => (
          <article className="loan-deposit-mobile-bank" key={bank.id}>
            <div className="loan-deposit-mobile-bank-heading">
              <h3>{bank.label}</h3>
              <span className={`loan-deposit-status-badge-pill is-${balanceStatus}`}>
                {balanceStatus.toUpperCase()}
              </span>
            </div>
            <div className="loan-deposit-mobile-metric">
              <div>
                <span>Loans / advances</span>
                <strong>{displayRupees(loans)}</strong>
              </div>
              <div
                className="loan-deposit-mobile-track"
                role="meter"
                aria-label={`${bank.label} loans / advances`}
                aria-valuemin="0"
                aria-valuemax={chart.maxValueTrillion}
                aria-valuenow={rupeesInTrillion(loans)}
              >
                <span
                  className="loan"
                  style={{
                    width: `${rupeesInTrillion(loans) / chart.maxValueTrillion * 100}%`,
                    animationDelay: `${index * 220}ms`
                  }}
                />
              </div>
            </div>
            <div className="loan-deposit-mobile-metric">
              <div>
                <span>Customer deposits</span>
                <strong>{displayRupees(deposits)}</strong>
              </div>
              <div
                className="loan-deposit-mobile-track"
                role="meter"
                aria-label={`${bank.label} customer deposits`}
                aria-valuemin="0"
                aria-valuemax={chart.maxValueTrillion}
                aria-valuenow={rupeesInTrillion(deposits)}
              >
                <span
                  className="deposit"
                  style={{
                    width: `${rupeesInTrillion(deposits) / chart.maxValueTrillion * 100}%`,
                    animationDelay: `${index * 220 + 110}ms`
                  }}
                />
              </div>
            </div>
          </article>
        ))}
        <p className="loan-deposit-mobile-scale">Bar scale: ₹0–₹20T</p>
      </div>

      <p className="loan-deposit-footnote">
        Amounts use INR millions, billions, or trillions, converted from the verified dataset in ₹ crore; the chart scale is in trillions. Status is a simple loan-to-deposit comparison: SAFE when deposits exceed loans by more than 5%, WARN when the balances are within 5%, and DANGER when loans exceed deposits by more than 5%. This is not a credit or investment safety rating; reported definitions differ across banks.
      </p>
    </section>
  );
}

export default BankLoanDepositChart;
