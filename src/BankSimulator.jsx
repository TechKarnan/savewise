import React, { useState } from 'react';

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

function formatMoney(value) {
  return money.format(Math.round(value));
}

export default function BankSimulator({ active }) {
  const [state, setState] = useState(INITIAL_STATE);
  const [saverRate, setSaverRate] = useState(4);
  const [loanRate, setLoanRate] = useState(10);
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

  return (
    <section
      id="bankSimulatorPage"
      className="bank-simulator-page"
      aria-labelledby="bankSimulatorTitle"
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

        <section className="bank-simulator-panel">
          <div className="bank-simulator-heading">
            <div>
              <span className="bank-simulator-kicker">LEARN BY EXPLORING</span>
              <h1 id="bankSimulatorTitle">Economics &amp; Finance</h1>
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
      </main>
    </section>
  );
}
