import React, { useState } from 'react';
import { calculateMonthsToPayout, calculateSimpleInterestPayouts } from './interestMath.js';

const INITIAL_STATE = {
  deposits: 500_000,
  vault: 500_000,
  loans: 0,
  capital: 100_000,
  year: 1
};
const MIN_RESERVE_RATIO = 0.2;
const money = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0
});
const payoutMoney = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2
});

function formatMoney(value) {
  return money.format(Math.round(value));
}

function formatDuration(months) {
  if (months === 0) return 'Goal already reached';

  const years = Math.floor(months / 12);
  const remainingMonths = months % 12;
  const parts = [];

  if (years > 0) parts.push(`${years} ${years === 1 ? 'year' : 'years'}`);
  if (remainingMonths > 0) {
    parts.push(`${remainingMonths} ${remainingMonths === 1 ? 'month' : 'months'}`);
  }

  return parts.join(' and ');
}

export default function BankSimulator({ active, initialInvestment = 0 }) {
  const [selectedTool, setSelectedTool] = useState(null);
  const [state, setState] = useState(INITIAL_STATE);
  const [saverRate, setSaverRate] = useState(4);
  const [loanRate, setLoanRate] = useState(10);
  const [principalInput, setPrincipalInput] = useState('100000');
  const [annualRateInput, setAnnualRateInput] = useState('7');
  const [durationInput, setDurationInput] = useState('1');
  const [durationUnit, setDurationUnit] = useState('years');
  const [monthlyInvestmentInput, setMonthlyInvestmentInput] = useState('110000');
  const [timelineRateInput, setTimelineRateInput] = useState('6.5');
  const [targetMonthlyPayoutInput, setTargetMonthlyPayoutInput] = useState('30000');
  const [ledger, setLedger] = useState([
    { year: 1, message: 'Bank opened with ₹5,00,000 in deposits and ₹1,00,000 owner capital.' }
  ]);

  const log = message => {
    setLedger(entries => [{ year: state.year, message }, ...entries]);
  };

  const deposit = amount => {
    setState(current => ({
      ...current,
      deposits: current.deposits + amount,
      vault: current.vault + amount
    }));
    log(`Accepted ${formatMoney(amount)} deposit. Cash added to the vault.`);
  };

  const withdraw = amount => {
    if (state.deposits < amount) {
      log('No deposits left to withdraw.');
      return;
    }
    if (state.vault < amount) {
      log('Liquidity crisis: not enough cash in the vault to pay the saver.');
      return;
    }

    setState(current => ({
      ...current,
      deposits: current.deposits - amount,
      vault: current.vault - amount
    }));
    log(`Saver withdrew ${formatMoney(amount)} from the vault.`);
  };

  const lend = amount => {
    const requiredVault = state.deposits * MIN_RESERVE_RATIO;
    if (state.vault - amount < requiredVault) {
      log(`Loan blocked: keep at least 20% (${formatMoney(requiredVault)}) in the vault.`);
      return;
    }

    setState(current => ({
      ...current,
      vault: current.vault - amount,
      loans: current.loans + amount
    }));
    log(`Approved ${formatMoney(amount)} loan. Cash moved from the vault into active loans.`);
  };

  const recordDefault = amount => {
    if (state.loans < amount) {
      log('No active loans to default.');
      return;
    }

    setState(current => ({
      ...current,
      loans: current.loans - amount,
      capital: current.capital - amount
    }));
    log(`Bad loan (NPA): borrower defaulted on ${formatMoney(amount)}. Loss deducted from bank capital.`);
  };

  const closeYear = () => {
    const earned = state.loans * (loanRate / 100);
    const paid = state.deposits * (saverRate / 100);
    const profit = earned - paid;

    setState(current => ({
      ...current,
      capital: current.capital + profit,
      vault: current.vault + profit,
      year: current.year + 1
    }));
    log(`Year closed: earned ${formatMoney(earned)} on loans − paid ${formatMoney(paid)} to savers = ${formatMoney(profit)} net ${profit < 0 ? 'loss' : 'profit'}.`);
  };

  const reservePercent = state.deposits > 0
    ? Math.round((state.vault / state.deposits) * 100)
    : 100;
  const principal = Number(principalInput);
  const annualRate = Number(annualRateInput);
  const duration = Number(durationInput);
  const hasValidPayoutInputs =
    principalInput.trim() !== '' &&
    annualRateInput.trim() !== '' &&
    durationInput.trim() !== '' &&
    Number.isFinite(principal) &&
    principal > 0 &&
    Number.isFinite(annualRate) &&
    annualRate >= 0 &&
    annualRate <= 100 &&
    Number.isFinite(duration) &&
    duration > 0;
  const payoutCalculation = calculateSimpleInterestPayouts(
    principal,
    annualRate,
    duration,
    durationUnit
  );
  const payoutCalculationIsFinite = Object.values(payoutCalculation).every(Number.isFinite) &&
    Number.isFinite(payoutCalculation.totalValue);
  const payoutError = !hasValidPayoutInputs
    ? 'Enter a positive investment amount and duration, and an annual rate from 0% to 100%.'
    : !payoutCalculationIsFinite
      ? 'These values are too large to calculate. Please enter smaller amounts.'
      : '';
  const monthlyInvestment = Number(monthlyInvestmentInput);
  const timelineRate = Number(timelineRateInput);
  const targetMonthlyPayout = Number(targetMonthlyPayoutInput);
  const startingInvestment = Number(initialInvestment);
  const hasValidTimelineInputs =
    monthlyInvestmentInput.trim() !== '' &&
    timelineRateInput.trim() !== '' &&
    targetMonthlyPayoutInput.trim() !== '' &&
    Number.isFinite(monthlyInvestment) &&
    monthlyInvestment >= 0 &&
    Number.isFinite(startingInvestment) &&
    startingInvestment >= 0 &&
    (monthlyInvestment > 0 || startingInvestment > 0) &&
    Number.isFinite(timelineRate) &&
    timelineRate >= 0 &&
    timelineRate <= 100 &&
    Number.isFinite(targetMonthlyPayout) &&
    targetMonthlyPayout > 0;
  const timelineMonths = hasValidTimelineInputs && timelineRate > 0
    ? calculateMonthsToPayout({
      initialInvestment: startingInvestment,
      monthlyInvestment,
      annualRatePercent: timelineRate,
      targetMonthlyPayout
    })
    : null;
  const timelineTargetPrincipal = hasValidTimelineInputs && timelineRate > 0
    ? targetMonthlyPayout * 1200 / timelineRate
    : null;
  const timelineError = !hasValidTimelineInputs
    ? 'Enter a positive target payout, non-negative investment amounts totaling more than zero, and an annual rate from 0% to 100%.'
    : timelineRate === 0
      ? 'A 0% interest rate cannot generate a monthly payout from interest.'
      : timelineMonths === null
        ? 'These values are too large to estimate. Please enter smaller amounts.'
        : '';
  const timelineDuration = timelineMonths === null
    ? ''
    : formatDuration(timelineMonths);

  return (
    <section
      id="bankSimulatorPage"
      className="bank-simulator-page"
      aria-labelledby={
        selectedTool === 'payout'
          ? 'bankPayoutCalculatorTitle'
          : selectedTool === 'timeline'
            ? 'bankPayoutTimelineTitle'
            : 'bankSimulatorTitle'
      }
      hidden={!active}
    >
      <header className="statement-page-header">
        <div className="statement-page-top">
          <a className="statement-brand" href="?" data-page-link="dashboard">✦ save<span>wise</span></a>
          <span className="statement-page-tag">LEARN HOW BANKS WORK</span>
        </div>
      </header>

      <main className="bank-simulator-main">
        <a className="statement-back-link" href="?" data-page-link="dashboard">
          <span aria-hidden="true">←</span> Back to savings dashboard
        </a>

        {selectedTool === null ? (
          <>
            <section className="bank-economics-overview" aria-labelledby="bankSimulatorTitle">
              <span className="bank-simulator-kicker">LEARN BY EXPLORING</span>
              <h1 id="bankSimulatorTitle">Economics &amp; Finance</h1>
              <p>Choose a tool to explore how banking works or estimate investment payouts.</p>
            </section>
            <div className="bank-economics-tools" aria-label="Economics and finance tools">
              <button
                type="button"
                className="statement-card-link bank-economics-tool-card"
                onClick={() => setSelectedTool('bank')}
                aria-label="Open the banking simulator"
              >
                <span className="statement-link-icon bank-economics-bank-icon" aria-hidden="true">
                  <img src={`${import.meta.env.BASE_URL}bank-statement-icon.jpg`} alt="" />
                </span>
                <span className="statement-link-copy">
                  <strong>Banking simulator</strong>
                  <small>Explore deposits, reserves, lending, and loan defaults</small>
                </span>
                <span className="statement-link-arrow" aria-hidden="true">→</span>
              </button>
              <button
                type="button"
                className="statement-card-link bank-economics-tool-card"
                onClick={() => setSelectedTool('payout')}
                aria-label="Open the investment payout calculator"
              >
                <span className="statement-link-icon bank-economics-payout-icon" aria-hidden="true">₹</span>
                <span className="statement-link-copy">
                  <strong>Investment payout calculator</strong>
                  <small>Estimate simple-interest payouts for your investment</small>
                </span>
                <span className="statement-link-arrow" aria-hidden="true">→</span>
              </button>
              <button
                type="button"
                className="statement-card-link bank-economics-tool-card"
                onClick={() => setSelectedTool('timeline')}
                aria-label="Open the monthly payout timeline calculator"
              >
                <span className="statement-link-icon bank-economics-timeline-icon" aria-hidden="true">◷</span>
                <span className="statement-link-copy">
                  <strong>Time to monthly payout</strong>
                  <small>Estimate how long monthly savings take to reach a payout goal</small>
                </span>
                <span className="statement-link-arrow" aria-hidden="true">→</span>
              </button>
            </div>
          </>
        ) : (
          <div className="bank-economics-tool-view">
            <button
              type="button"
              className="statement-back-link bank-economics-back"
              onClick={() => setSelectedTool(null)}
            >
              <span aria-hidden="true">←</span> Back to Economics &amp; Finance
            </button>

            {selectedTool === 'bank' && (
              <section className="bank-simulator-panel">
                <div className="bank-simulator-heading">
                  <div>
                    <span className="bank-simulator-kicker">LEARN BY EXPLORING</span>
                    <h1 id="bankSimulatorTitle">Banking simulator</h1>
                    <p>Explore how deposits, reserves, lending, interest, and loan defaults shape a simplified banking system.</p>
                  </div>
                  <span className="bank-simulator-mark" aria-hidden="true">
                    <img src={`${import.meta.env.BASE_URL}bank-statement-icon.jpg`} alt="" />
                  </span>
                </div>

                <div className="bank-simulator-metrics" aria-label="Bank status">
                  <div className="bank-simulator-metric">
                    <span>Customer deposits</span>
                    <strong>{formatMoney(state.deposits)}</strong>
                  </div>
                  <div className="bank-simulator-metric">
                    <span>Vault cash</span>
                    <strong>{formatMoney(state.vault)}</strong>
                  </div>
                  <div className="bank-simulator-metric">
                    <span>Active loans</span>
                    <strong>{formatMoney(state.loans)}</strong>
                  </div>
                  <div className="bank-simulator-metric">
                    <span>Bank own capital</span>
                    <strong>{formatMoney(state.capital)}</strong>
                  </div>
                  <div className="bank-simulator-metric">
                    <span>Vault safety</span>
                    <strong className={reservePercent < MIN_RESERVE_RATIO * 100 ? 'is-below-reserve' : ''}>
                      {reservePercent}%
                    </strong>
                    <small>Minimum lending reserve: 20%</small>
                  </div>
                  <div className="bank-simulator-metric">
                    <span>Year</span>
                    <strong>{state.year}</strong>
                  </div>
                </div>

                <section className="bank-simulator-card" aria-labelledby="bankSimulatorActionsTitle">
                  <div className="bank-simulator-section-heading">
                    <div>
                      <span className="bank-simulator-step">01</span>
                      <h2 id="bankSimulatorActionsTitle">Manual actions</h2>
                    </div>
                    <span>Choose an action to update the ledger</span>
                  </div>
                  <div className="bank-simulator-actions">
                    <button type="button" onClick={() => deposit(100_000)}>+ ₹1L saver deposit</button>
                    <button type="button" className="is-danger" onClick={() => withdraw(100_000)}>− ₹1L saver withdrawal</button>
                    <button type="button" onClick={() => lend(100_000)}>Approve ₹1L loan</button>
                    <button type="button" className="is-danger" onClick={() => recordDefault(50_000)}>₹50k loan default (NPA)</button>
                    <button type="button" className="is-success" onClick={closeYear}>Run 1 year · collect interest</button>
                  </div>

                  <div className="bank-simulator-rates">
                    <label className="bank-simulator-rate">
                      <span>Saver rate <strong>{saverRate}%</strong></span>
                      <input
                        type="range"
                        min="2"
                        max="8"
                        value={saverRate}
                        onChange={event => setSaverRate(Number(event.target.value))}
                      />
                      <span className="bank-simulator-range-labels"><span>2%</span><span>8%</span></span>
                    </label>
                    <label className="bank-simulator-rate">
                      <span>Loan rate <strong>{loanRate}%</strong></span>
                      <input
                        type="range"
                        min="6"
                        max="18"
                        value={loanRate}
                        onChange={event => setLoanRate(Number(event.target.value))}
                      />
                      <span className="bank-simulator-range-labels"><span>6%</span><span>18%</span></span>
                    </label>
                  </div>
                </section>

                <section className="bank-simulator-card bank-simulator-ledger-card" aria-labelledby="bankSimulatorLedgerTitle">
                  <div className="bank-simulator-section-heading">
                    <div>
                      <span className="bank-simulator-step">02</span>
                      <h2 id="bankSimulatorLedgerTitle">Live bank ledger</h2>
                    </div>
                    <span>{ledger.length} {ledger.length === 1 ? 'entry' : 'entries'}</span>
                  </div>
                  <div className="bank-simulator-ledger" role="log" aria-live="polite" aria-relevant="additions">
                    {ledger.map((entry, index) => (
                      <div className="bank-simulator-ledger-entry" key={`${entry.year}-${index}`}>
                        <span>YEAR {entry.year}</span>
                        <p>{entry.message}</p>
                      </div>
                    ))}
                  </div>
                </section>

                <p className="bank-simulator-disclaimer">
                  Educational model only. Real banks operate under more detailed accounting, liquidity, and capital rules.
                </p>
              </section>
            )}

            {selectedTool === 'payout' && (
              <section className="bank-payout-calculator" aria-labelledby="bankPayoutCalculatorTitle">
                <div className="bank-payout-heading">
                  <div>
                    <span className="bank-simulator-kicker">PLAN YOUR RETURNS</span>
                    <h2 id="bankPayoutCalculatorTitle">Investment payout calculator</h2>
                    <p>Estimate interest payouts from an investment amount, rate, and term.</p>
                  </div>
                  <span className="bank-payout-method">Simple interest</span>
                </div>

                <div className="bank-payout-fields">
                  <label className="bank-payout-field">
                    <span>Principal / investment amount</span>
                    <div className="bank-payout-input-wrap">
                      <span aria-hidden="true">₹</span>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={principalInput}
                        onChange={event => setPrincipalInput(event.target.value)}
                        aria-label="Principal or investment amount in rupees"
                      />
                    </div>
                  </label>
                  <label className="bank-payout-field">
                    <span>Annual interest rate</span>
                    <div className="bank-payout-input-wrap">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="any"
                        value={annualRateInput}
                        onChange={event => setAnnualRateInput(event.target.value)}
                        aria-label="Annual interest rate percentage"
                      />
                      <span aria-hidden="true">%</span>
                    </div>
                  </label>
                  <div className="bank-payout-field">
                    <label htmlFor="bankPayoutDuration">Investment duration</label>
                    <div className="bank-payout-duration">
                      <input
                        id="bankPayoutDuration"
                        type="number"
                        min="0"
                        step="any"
                        value={durationInput}
                        onChange={event => setDurationInput(event.target.value)}
                      />
                      <select
                        value={durationUnit}
                        onChange={event => setDurationUnit(event.target.value)}
                        aria-label="Investment duration unit"
                      >
                        <option value="days">Days</option>
                        <option value="months">Months</option>
                        <option value="years">Years</option>
                      </select>
                    </div>
                  </div>
                </div>

                {payoutError && <p className="bank-payout-error" role="alert">{payoutError}</p>}

                <div className="bank-payout-results" aria-live="polite">
                  <div className="bank-payout-result">
                    <span>Monthly payout</span>
                    <strong>{payoutCalculationIsFinite && hasValidPayoutInputs ? payoutMoney.format(payoutCalculation.monthly) : '—'}</strong>
                  </div>
                  <div className="bank-payout-result">
                    <span>Quarterly payout</span>
                    <strong>{payoutCalculationIsFinite && hasValidPayoutInputs ? payoutMoney.format(payoutCalculation.quarterly) : '—'}</strong>
                  </div>
                  <div className="bank-payout-result">
                    <span>Yearly payout</span>
                    <strong>{payoutCalculationIsFinite && hasValidPayoutInputs ? payoutMoney.format(payoutCalculation.yearly) : '—'}</strong>
                  </div>
                </div>

                {payoutCalculationIsFinite && hasValidPayoutInputs && (
                  <div className="bank-payout-term-summary">
                    <span>
                      Estimated interest for {duration} {durationUnit}: <strong>{payoutMoney.format(payoutCalculation.totalInterest)}</strong>
                    </span>
                    <span>
                      Estimated total at term end: <strong>{payoutMoney.format(payoutCalculation.totalValue)}</strong>
                    </span>
                  </div>
                )}

                <p className="bank-payout-disclaimer">
                  Estimates use simple interest on a fixed principal; payouts are annualized, and the term total prorates days using a 365-day year. No compounding, fees, or taxes are included.
                </p>
              </section>
            )}

            {selectedTool === 'timeline' && (
              <section className="bank-payout-calculator" aria-labelledby="bankPayoutTimelineTitle">
                <div className="bank-payout-heading">
                  <div>
                    <span className="bank-simulator-kicker">PLAN YOUR SAVINGS</span>
                    <h2 id="bankPayoutTimelineTitle">Time to monthly payout</h2>
                    <p>See how long regular investments may take to support your target monthly payout.</p>
                  </div>
                  <span className="bank-payout-method">Simple interest</span>
                </div>

                <div className="bank-payout-fields bank-timeline-fields">
                  <div className="bank-payout-field">
                    <span>Starting investments from main page</span>
                    <output className="bank-payout-input-wrap bank-timeline-starting-value">
                      <span aria-hidden="true">₹</span>
                      <strong>{formatMoney(startingInvestment)}</strong>
                    </output>
                  </div>
                  <label className="bank-payout-field">
                    <span>Monthly investment</span>
                    <div className="bank-payout-input-wrap">
                      <span aria-hidden="true">₹</span>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={monthlyInvestmentInput}
                        onChange={event => setMonthlyInvestmentInput(event.target.value)}
                        aria-label="Monthly investment in rupees"
                      />
                    </div>
                  </label>
                  <label className="bank-payout-field">
                    <span>Annual interest rate</span>
                    <div className="bank-payout-input-wrap">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="any"
                        value={timelineRateInput}
                        onChange={event => setTimelineRateInput(event.target.value)}
                        aria-label="Annual interest rate percentage"
                      />
                      <span aria-hidden="true">%</span>
                    </div>
                  </label>
                  <label className="bank-payout-field">
                    <span>Target monthly payout</span>
                    <div className="bank-payout-input-wrap">
                      <span aria-hidden="true">₹</span>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={targetMonthlyPayoutInput}
                        onChange={event => setTargetMonthlyPayoutInput(event.target.value)}
                        aria-label="Target monthly payout in rupees"
                      />
                    </div>
                  </label>
                </div>

                {timelineError && <p className="bank-payout-error" role="alert">{timelineError}</p>}

                {!timelineError && (
                  <div className="bank-payout-results bank-timeline-results" aria-live="polite">
                    <div className="bank-payout-result">
                      <span>Time required</span>
                      <strong>{timelineDuration}</strong>
                    </div>
                    <div className="bank-payout-result">
                      <span>Funds needed for target payout</span>
                      <strong>{formatMoney(timelineTargetPrincipal)}</strong>
                    </div>
                  </div>
                )}

                <p className="bank-payout-disclaimer">
                  Starts with your current main-page investments. Assumes each monthly investment is made at the start of the month and earns simple interest until the goal is reached. Interest is not reinvested; actual rates, taxes, fees, and deposit timing may differ.
                </p>
              </section>
            )}
          </div>
        )}
      </main>
    </section>
  );
}
