import React, { useEffect, useRef, useState } from 'react';
import { banks } from './Investments.jsx';

const bankQuoteSymbols = {
  axis: 'BSE:AXISBANK',
  canara: 'BSE:CANBK',
  idfc: 'BSE:IDFCFIRSTB',
  kotak: 'BSE:KOTAKBANK',
  ujjivan: 'BSE:UJJIVANSFB'
};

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

const interestVisualScale = 10;
const principalReferenceAmount = 2_000_000;

const initialInvestments = Object.fromEntries(
  banks.map(bank => [bank.id, { previous: '', current: '' }])
);

const initialRates = Object.fromEntries(
  banks.map(bank => [bank.id, '6.5'])
);

function formatCompactPrincipal(amount) {
  if (amount >= 10_000_000) {
    return `₹${(amount / 10_000_000).toFixed(1).replace(/\.0$/, '')}Cr`;
  }
  if (amount >= 100_000) {
    return `₹${(amount / 100_000).toFixed(1).replace(/\.0$/, '')}L`;
  }
  if (amount >= 1_000) {
    return `₹${(amount / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  }
  return principalMoney.format(amount);
}

function MonthlyInterestChart({
  currentPrincipal,
  currentInterest,
  bankName
}) {
  const progressStyle = (principal, interest) => {
    const scaledInterest = interest * interestVisualScale;
    const visualTotal = principal + scaledInterest;
    const scaleToFit = visualTotal > principalReferenceAmount
      ? principalReferenceAmount / visualTotal
      : 1;

    return {
      '--principal-progress': `${principal / principalReferenceAmount * scaleToFit * 100}%`,
      '--interest-progress': `${scaledInterest / principalReferenceAmount * scaleToFit * 100}%`
    };
  };

  return (
    <div
      className="bank-interest-chart"
      role="img"
      aria-label={`${bankName}: current month principal ${money.format(currentPrincipal)} and estimated interest ${money.format(currentInterest)}`}
    >
      <div className="bank-interest-chart-legend" aria-hidden="true">
        <span><i className="principal" />Principal</span>
        <span><i className="interest" />Interest earned</span>
      </div>
      <div className="bank-interest-periods">
        <div className="bank-interest-period">
          <div className="bank-interest-period-values">
            <strong>Current month</strong>
            <span>+ {money.format(currentInterest)}</span>
          </div>
          <div className="bank-interest-track current" style={progressStyle(currentPrincipal, currentInterest)} aria-hidden="true">
            <i className="principal"><b>{formatCompactPrincipal(currentPrincipal)}</b></i>
            <i className="interest" />
          </div>
        </div>
      </div>
    </div>
  );
}

function CurrentBankSharePrices() {
  const sectionRef = useRef(null);
  const widgetRefs = useRef([]);
  const widgetLoadedRef = useRef(false);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;
    const page = section.closest('.share-market-page') || section;

    const loadWidget = () => {
      if (page.hidden || widgetLoadedRef.current) return;

      widgetLoadedRef.current = true;
      banks.forEach((bank, index) => {
        const widget = widgetRefs.current[index];
        if (!widget) return;

        const script = document.createElement('script');
        script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-tickers.js';
        script.async = true;
        script.type = 'text/javascript';
        script.textContent = JSON.stringify({
          symbols: [{
            proName: bankQuoteSymbols[bank.id],
            title: bank.label
          }],
          colorTheme: 'light',
          isTransparent: false,
          showSymbolLogo: true,
          locale: 'en'
        });
        script.onerror = () => {
          widgetLoadedRef.current = false;
          setLoadError(true);
        };
        widget.appendChild(script);
      });
    };

    loadWidget();
    const observer = new MutationObserver(loadWidget);
    observer.observe(page, { attributes: true, attributeFilter: ['hidden'] });

    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="share-quotes-section"
      aria-labelledby="shareQuotesTitle"
    >
      <div className="share-quotes-heading">
        <div>
          <span className="share-market-kicker">INDEPENDENT MARKET DATA</span>
          <h2 id="shareQuotesTitle">Today’s bank share prices</h2>
          <p>
            Share prices are shown in INR, with the daily percentage change. Quotes may be delayed;
            outside market hours, the latest available price is shown.
          </p>
        </div>
      </div>
      <div className="tradingview-widget-container">
        <div className="tradingview-bank-quotes">
          {banks.map((bank, index) => (
            <div
              className="tradingview-bank-quote"
              key={bank.id}
              ref={element => { widgetRefs.current[index] = element; }}
            >
              <div className="tradingview-widget-container__widget" />
              <span className="tradingview-quote-currency" aria-hidden="true">INR</span>
            </div>
          ))}
        </div>
        <div className="tradingview-widget-copyright">
          <a
            href="https://www.tradingview.com/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Market data provided by TradingView
          </a>
        </div>
      </div>
      {loadError && (
        <p className="share-quotes-error" role="status">
          Market quotes could not be loaded. Check your connection and reload the page.
        </p>
      )}
    </section>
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

          <CurrentBankSharePrices />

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
              return (
                <div className="share-input-row" key={result.bank.id}>
                  <div className="share-bank-identity">
                    <span className={`bank-logo-frame bank-logo-frame-${result.bank.id}`} aria-hidden="true">
                      <img src={result.bank.logo} alt="" />
                    </span>
                    <strong>{result.bank.label}</strong>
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
                <p>Compare estimated interest from your monthly bank investments.</p>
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
                      currentPrincipal={result.currentPrincipal}
                      currentInterest={result.currentInterest}
                    />
                  </article>
                );
              })}
            </div>
          </section>

          <p className="share-market-disclaimer">
            Market quotes are provided independently by TradingView and may be delayed; outside market hours, the latest available price may be shown. Interest comparisons below are estimates based on the rates and investment amounts you enter, not share prices or investment recommendations.
          </p>
        </section>
      </main>
    </section>
  );
}
