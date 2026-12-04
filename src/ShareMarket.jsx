import React, { useState } from 'react';
import { banks } from './Investments.jsx';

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

const initialInvestments = Object.fromEntries(
  banks.map(bank => [bank.id, { previous: '', current: '' }])
);

const initialRates = Object.fromEntries(
  banks.map(bank => [bank.id, '6.5'])
);

function MonthlyInterestChart({
  previousPrincipal,
  previousInterest,
  currentPrincipal,
  currentInterest,
  bankName
}) {
  const maxTotal = Math.max(
    previousPrincipal + previousInterest,
    currentPrincipal + currentInterest,
    1
  );
  const barHeight = (principal, interest) =>
    principal + interest > 0
      ? Math.max(3, (principal + interest) / maxTotal * 102)
      : 0;
  const interestHeight = (principal, interest) => {
    if (interest === 0) return 0;
    return Math.min(barHeight(principal, interest), Math.max(4, barHeight(principal, interest) * interest / (principal + interest)));
  };

  return (
    <div
      className="bank-interest-chart"
      role="img"
      aria-label={`${bankName}: previous month principal ${money.format(previousPrincipal)} and interest earned ${money.format(previousInterest)}; current month principal ${money.format(currentPrincipal)} and interest earned ${money.format(currentInterest)}`}
    >
      <div className="bank-interest-chart-legend" aria-hidden="true">
        <span><i className="principal" />Principal</span>
        <span><i className="interest" />Interest earned</span>
      </div>
      <div className="bank-interest-bars">
        <div className="bank-interest-bar-column">
          <div className="bank-interest-values">
            <small>+ {money.format(previousInterest)}</small>
          </div>
          <span
            className="bank-interest-stack previous"
            style={{ height: `${barHeight(previousPrincipal, previousInterest)}px` }}
          >
            <span
              className="bank-interest-segment principal"
              style={{ height: `${barHeight(previousPrincipal, previousInterest) - interestHeight(previousPrincipal, previousInterest)}px` }}
            >
              <b>{principalMoney.format(previousPrincipal)}</b>
            </span>
            <i
              className="bank-interest-segment interest"
              style={{ height: `${interestHeight(previousPrincipal, previousInterest)}px` }}
            />
          </span>
          <small>Previous</small>
        </div>
        <div className="bank-interest-bar-column">
          <div className="bank-interest-values">
            <small>+ {money.format(currentInterest)}</small>
          </div>
          <span
            className="bank-interest-stack current"
            style={{ height: `${barHeight(currentPrincipal, currentInterest)}px` }}
          >
            <span
              className="bank-interest-segment principal"
              style={{ height: `${barHeight(currentPrincipal, currentInterest) - interestHeight(currentPrincipal, currentInterest)}px` }}
            >
              <b>{principalMoney.format(currentPrincipal)}</b>
            </span>
            <i
              className="bank-interest-segment interest"
              style={{ height: `${interestHeight(currentPrincipal, currentInterest)}px` }}
            />
          </span>
          <small>Current</small>
        </div>
      </div>
    </div>
  );
}

export default function ShareMarket() {
  const [investments, setInvestments] = useState(initialInvestments);
  const [annualRates, setAnnualRates] = useState(initialRates);

  const updateInvestment = (bankId, month, rawValue) => {
    const value = rawValue === ''
      ? ''
      : String(Math.max(0, Number(rawValue) || 0));
    setInvestments(previous => ({
      ...previous,
      [bankId]: { ...previous[bankId], [month]: value }
    }));
  };

  const updateAnnualRate = (bankId, rawValue) => {
    setAnnualRates(previous => ({ ...previous, [bankId]: rawValue }));
  };

  const results = banks.map(bank => {
    const previousPrincipal = Number(investments[bank.id].previous) || 0;
    const currentPrincipal = Number(investments[bank.id].current) || 0;
    const rate = Math.min(100, Math.max(0, Number(annualRates[bank.id]) || 0));
    const monthlyRate = Math.pow(1 + rate / 100, 1 / 12) - 1;
    const previousInterest = previousPrincipal * monthlyRate;
    const currentInterest = currentPrincipal * monthlyRate;
    const change = currentInterest - previousInterest;
    const changePercent = previousInterest > 0
      ? change / previousInterest * 100
      : null;

    return {
      bank,
      previousPrincipal,
      currentPrincipal,
      previousInterest,
      currentInterest,
      change,
      changePercent
    };
  });
  const portfolioSummary = results.reduce(
    (summary, result) => ({
      currentPrincipal: summary.currentPrincipal + result.currentPrincipal,
      currentInterest: summary.currentInterest + result.currentInterest,
      interestChange: summary.interestChange + result.change
    }),
    { currentPrincipal: 0, currentInterest: 0, interestChange: 0 }
  );
  const portfolioTrend = portfolioSummary.interestChange > 0
    ? 'up'
    : portfolioSummary.interestChange < 0
      ? 'down'
      : 'unchanged';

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
          <span className="statement-page-tag">UPSKILL · EARN · INVEST</span>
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
              <h1 id="shareMarketTitle">Build your investment momentum</h1>
              <p>Track each bank’s investment rate and see your estimated monthly interest grow.</p>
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
                <span>Invested this month</span>
                <strong>{principalMoney.format(portfolioSummary.currentPrincipal)}</strong>
              </div>
              <div>
                <span>Est. monthly interest</span>
                <strong>{money.format(portfolioSummary.currentInterest)}</strong>
              </div>
              <div className={`share-growth-change is-${portfolioTrend}`}>
                <span>Interest change</span>
                <strong>
                  {portfolioTrend === 'up' ? '↗ +' : portfolioTrend === 'down' ? '↘ −' : '↔ '}
                  {money.format(Math.abs(portfolioSummary.interestChange))}
                </strong>
              </div>
            </div>
          </section>

          <div className="share-month-headings" aria-hidden="true">
            <span>Bank</span>
            <span>Previous month investment</span>
            <span>Current month investment</span>
            <span>Annual interest rate</span>
          </div>

          <div className="share-input-list">
            {results.map(result => {
              const trend = result.change > 0
                ? 'up'
                : result.change < 0
                  ? 'down'
                  : 'unchanged';
              const trendLabel = trend === 'up'
                ? 'increased'
                : trend === 'down'
                  ? 'decreased'
                  : 'no change';
              return (
                <div className="share-input-row" key={result.bank.id}>
                  <div className="share-bank-identity">
                    <span className={`bank-logo-frame bank-logo-frame-${result.bank.id}`} aria-hidden="true">
                      <img src={result.bank.logo} alt="" />
                    </span>
                    <strong>{result.bank.label}</strong>
                    <span
                      className={`share-price-indicator is-${trend}`}
                      role="img"
                      aria-label={`Share price ${money.format(result.currentInterest)}, ${trendLabel} from previous month`}
                    >
                      <small>SHARE PRICE</small>
                      <span>
                        {money.format(result.currentInterest)}
                        <b aria-hidden="true">
                          {trend === 'up' ? '↗' : trend === 'down' ? '↘' : '↔'}
                        </b>
                      </span>
                    </span>
                  </div>
                  <label className="share-amount-field">
                    <span className="share-mobile-label">Previous month investment</span>
                    <span className="share-amount-input">
                      <b aria-hidden="true">₹</b>
                      <input
                        type="number"
                        min="0"
                        step="1000"
                        inputMode="decimal"
                        aria-label={`${result.bank.label} previous month investment`}
                        value={investments[result.bank.id].previous}
                        onChange={event =>
                          updateInvestment(result.bank.id, 'previous', event.target.value)
                        }
                      />
                    </span>
                  </label>
                  <label className="share-amount-field">
                    <span className="share-mobile-label">Current month investment</span>
                    <span className="share-amount-input">
                      <b aria-hidden="true">₹</b>
                      <input
                        type="number"
                        min="0"
                        step="1000"
                        inputMode="decimal"
                        aria-label={`${result.bank.label} current month investment`}
                        value={investments[result.bank.id].current}
                        onChange={event =>
                          updateInvestment(result.bank.id, 'current', event.target.value)
                        }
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
                        onChange={event =>
                          updateAnnualRate(result.bank.id, event.target.value)
                        }
                      />
                      <b aria-hidden="true">%</b>
                    </span>
                  </label>
                </div>
              );
            })}
          </div>

          <section className="share-results" aria-labelledby="shareResultsTitle">
            <div className="share-results-heading">
              <div>
                <h2 id="shareResultsTitle">Monthly interest by bank</h2>
                <p>The estimated interest is used as the example “share price.”</p>
              </div>
              <span>Previous month vs current month</span>
            </div>
            <div className="share-results-grid">
              {results.map(result => {
                const isUp = result.change >= 0;
                return (
                  <article className="share-result-card" key={result.bank.id}>
                    <div className="share-result-bank">
                      <strong>{result.bank.label}</strong>
                      {result.change === 0 ? (
                        <span className="share-no-change">No change</span>
                      ) : (
                        <span className={isUp ? 'is-up' : 'is-down'}>
                          {isUp ? '↗' : '↘'} {isUp ? '+' : '−'}
                          {money.format(Math.abs(result.change))}
                          {result.changePercent !== null &&
                            ` (${isUp ? '+' : ''}${result.changePercent.toFixed(1)}%)`}
                        </span>
                      )}
                    </div>
                    <MonthlyInterestChart
                      bankName={result.bank.label}
                      previousPrincipal={result.previousPrincipal}
                      previousInterest={result.previousInterest}
                      currentPrincipal={result.currentPrincipal}
                      currentInterest={result.currentInterest}
                    />
                  </article>
                );
              })}
            </div>
          </section>

          <p className="share-market-disclaimer">
            Estimates use the annual rate above and a monthly compounding estimate. Bank rates and actual interest may differ. This is not a real share price or investment recommendation.
          </p>
        </section>
      </main>
    </section>
  );
}
