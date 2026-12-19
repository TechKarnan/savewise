import React, { useState } from 'react';
import { banks } from './Investments.jsx';
import BankSharePrices from './BankSharePrices.jsx';
import GoldInvestmentTracker from './GoldInvestmentTracker.jsx';

const money = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2
});

const principalMoney = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0
});

const existingPrincipals = {
  axis: 865_000,
  canara: 130_000,
  kotak: 70_000,
  idfc: 50_000,
  ujjivan: 110_000
};

const initialInvestments = Object.fromEntries(
  banks.map(bank => [bank.id, ''])
);

const initialRates = Object.fromEntries(
  banks.map(bank => [bank.id, '6.5'])
);

export default function ShareMarket({ cumulativeInterest }) {
  const [investments, setInvestments] = useState(initialInvestments);
  const [annualRates, setAnnualRates] = useState(initialRates);

  const updateInvestment = (bankId, rawValue) => {
    const value = rawValue === ''
      ? ''
      : String(Math.max(0, Number(rawValue) || 0));
    setInvestments(previous => ({ ...previous, [bankId]: value }));
  };

  const updateAnnualRate = (bankId, rawValue) => {
    setAnnualRates(previous => ({ ...previous, [bankId]: rawValue }));
  };

  const results = banks.map(bank => {
    const existingPrincipal = existingPrincipals[bank.id] || 0;
    const previousPrincipal = existingPrincipal;
    const currentPrincipal = existingPrincipal + (Number(investments[bank.id]) || 0);
    const rate = Math.min(100, Math.max(0, Number(annualRates[bank.id]) || 0));
    const monthlyRate = Math.pow(1 + rate / 100, 1 / 12) - 1;
    const previousInterest = previousPrincipal * monthlyRate;
    const currentInterest = currentPrincipal * monthlyRate;
    const change = currentInterest - previousInterest;
    const interestTrend = change > 0 ? 'up' : change < 0 ? 'down' : 'unchanged';

    return {
      bank,
      currentPrincipal,
      currentInterest,
      interestTrend
    };
  });
  const portfolioSummary = results.reduce(
    (summary, result) => ({
      currentPrincipal: summary.currentPrincipal + result.currentPrincipal,
      currentInterest: summary.currentInterest + result.currentInterest
    }),
    { currentPrincipal: 0, currentInterest: 0 }
  );

  return (
    <section
      id="shareMarketPage"
      className="share-market-page"
      aria-labelledby="shareMarketTitle"
      hidden
    >
      <header className="statement-page-header">
        <div className="statement-page-top">
          <a className="statement-brand" href="?" data-page-link="dashboard">
            ✦ save<span>wise</span>
          </a>
          <span className="statement-page-tag">EARN · UPSKILL · INVEST</span>
        </div>
      </header>

      <main className="share-market-main">
        <a className="statement-back-link" href="?" data-page-link="dashboard">
          <span aria-hidden="true">←</span> Back to savings dashboard
        </a>

        <section className="share-market-panel">
          <div className="share-market-heading">
            <div>
              <span className="share-market-kicker">YOUR MONEY, GROWING WITH PURPOSE</span>
              <h1 id="shareMarketTitle">Bank shares &amp; gold tracker</h1>
              <p>Track MCX gold rates and daily share prices across five banks, and estimate interest from your monthly investments.</p>
            </div>
          </div>

          <section className="share-growth-summary" aria-label="Investment growth summary">
            <div className="share-growth-message">
              <span className="share-growth-icon" aria-hidden="true">↗</span>
              <div>
                <strong>Every step forward counts</strong>
                <p>Keep investing consistently and let time work alongside you.</p>
              </div>
            </div>
            <div className="share-growth-metrics">
              <div>
                <span>Principal used for estimate</span>
                <strong>{principalMoney.format(portfolioSummary.currentPrincipal)}</strong>
              </div>
              <div>
                <span>Est. monthly interest</span>
                <strong>{money.format(portfolioSummary.currentInterest)}</strong>
              </div>
              <div className="share-growth-market-icon">
                <img
                  src={`${import.meta.env.BASE_URL}bull-and-bear-market.jpg`}
                  alt="Bull and bear market symbol"
                />
                <span className="share-growth-market-label">FD Vs Stocks</span>
              </div>
            </div>
          </section>

          <div className="share-month-headings" aria-hidden="true">
            <span>Bank · estimated monthly interest</span>
            <span>Current month investment</span>
            <span>Annual interest rate</span>
          </div>

          <div className="share-input-list">
            {results.map(result => (
              <div className="share-input-row" key={result.bank.id}>
                <div className="share-bank-identity">
                  <span className={`bank-logo-frame bank-logo-frame-${result.bank.id}`} aria-hidden="true">
                    <img src={result.bank.logo} alt="" />
                  </span>
                  <div className="share-bank-identity-copy">
                    <strong>{result.bank.label}</strong>
                  </div>
                  <span
                    className={`share-bank-interest-trend is-${result.interestTrend}`}
                    aria-label={`${result.interestTrend === 'up' ? 'Up' : result.interestTrend === 'down' ? 'Down' : 'Unchanged'}: estimated monthly interest ${money.format(result.currentInterest)}`}
                    title="Estimated monthly interest using the reference balance and your current-month input"
                  >
                    {result.interestTrend === 'up' ? '↗ ' : result.interestTrend === 'down' ? '↘ ' : '↔ '}
                    {money.format(result.currentInterest)}
                  </span>
                </div>
                <label className="share-amount-field">
                  <span className="share-mobile-label">Additional current-month investment</span>
                  <span className="share-amount-input">
                    <b aria-hidden="true">₹</b>
                    <input
                      type="number"
                      min="0"
                      step="1000"
                      inputMode="decimal"
                      aria-label={`${result.bank.label} additional current-month investment`}
                      value={investments[result.bank.id]}
                      onChange={event => updateInvestment(result.bank.id, event.target.value)}
                    />
                  </span>
                </label>
                <label className="share-amount-field share-rate-field">
                  <span className="share-mobile-label">Annual interest rate</span>
                  <span className="share-amount-input">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.1"
                      inputMode="decimal"
                      aria-label={`${result.bank.label} annual interest rate`}
                      value={annualRates[result.bank.id]}
                      onChange={event => updateAnnualRate(result.bank.id, event.target.value)}
                    />
                    <b aria-hidden="true">%</b>
                  </span>
                </label>
              </div>
            ))}
          </div>

          <BankSharePrices cumulativeInterest={cumulativeInterest} />
          <GoldInvestmentTracker />

          <p className="share-market-disclaimer">
            TradingView quotes are shown separately from the reference balances used by the interest estimator. Reference balances are configured starting values, not live market prices. Monthly interest results are estimates based on the rates and investment amounts you enter, not financial advice.
          </p>
        </section>
      </main>
    </section>
  );
}
