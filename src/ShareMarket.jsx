import React, { useEffect, useRef, useState } from 'react';
import { BankLogo, banks } from './Investments.jsx';

const bankQuoteSymbols = {
  axis: 'BSE:AXISBANK',
  canara: 'BSE:CANBK',
  idfc: 'BSE:IDFCFIRSTB',
  kotak: 'BSE:KOTAKBANK',
  ujjivan: 'BSE:UJJIVANSFB'
};

const bankMarketCapCategories = {
  axis: 'Large-cap',
  canara: 'Large-cap',
  idfc: 'Mid-cap',
  kotak: 'Large-cap',
  ujjivan: 'Small-cap'
};

const bankQuoteApi = 'https://scanner.tradingview.com/india/scan';
const bankQuoteColumns = [
  'name',
  'close',
  'change',
  'change_abs',
  'exchange',
  'update_mode',
  'update_time',
  'float_shares_outstanding'
];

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

function formatQuoteTimestamp(timestamp) {
  const date = new Date(timestamp * 1000);
  const indiaTimeParts = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  }).formatToParts(date);
  const indiaHour = Number(indiaTimeParts.find(part => part.type === 'hour')?.value);
  const indiaMinute = Number(indiaTimeParts.find(part => part.type === 'minute')?.value);
  const dateLabel = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    month: 'short',
    day: 'numeric'
  }).format(date);
  const timeLabel = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  }).format(date);
  const isAfterMarketClose = indiaHour * 60 + indiaMinute >= 15 * 60 + 30;

  return `${isAfterMarketClose ? 'At close on' : 'As of'} ${dateLabel}, ${timeLabel} GMT+5:30`;
}

function getQuoteDelayLabel(updateMode) {
  const delaySeconds = Number(updateMode.match(/delayed_streaming_(\d+)/)?.[1]);
  return Number.isFinite(delaySeconds) && delaySeconds > 0
    ? `Delayed by ${Math.round(delaySeconds / 60)} min`
    : 'Delayed market data';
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
  const requestRef = useRef(null);
  const loadQuotesRef = useRef(null);
  const [quotes, setQuotes] = useState({});
  const [totalInvestment, setTotalInvestment] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const parsedInvestment = Number(totalInvestment);
  const investmentAmount = Number.isFinite(parsedInvestment) && parsedInvestment > 0
    ? parsedInvestment
    : 0;
  const totalFreeFloatMarketCap = banks.reduce(
    (total, bank) => total + (quotes[bank.id]?.freeFloatMarketCap || 0),
    0
  );
  const portfolioReady = investmentAmount > 0 &&
    banks.every(bank =>
      quotes[bank.id]?.previousClose > 0 &&
      quotes[bank.id]?.freeFloatMarketCap > 0
    );
  const shareInvestments = banks.map(bank => {
    const quote = quotes[bank.id];
    if (!quote || quote.previousClose <= 0) {
      return {
        bank,
        quote,
        units: 0,
        allocationWeight: 0,
        allocation: 0,
        currentValue: 0,
        purchaseCost: 0
      };
    }

    const allocationWeight = totalFreeFloatMarketCap > 0
      ? quote.freeFloatMarketCap / totalFreeFloatMarketCap
      : 0;
    const allocation = portfolioReady ? investmentAmount * allocationWeight : 0;
    const units = Math.floor(allocation / quote.previousClose + 1e-10);
    const purchaseCost = units * quote.previousClose;
    const currentValue = units * quote.price;
    return {
      bank,
      quote,
      units,
      allocationWeight,
      allocation,
      currentValue,
      purchaseCost
    };
  });
  const cashRemaining = portfolioReady
    ? Math.max(0, investmentAmount - shareInvestments.reduce(
      (total, investment) => total + investment.purchaseCost,
      0
    ))
    : 0;
  const portfolioCurrentValue = portfolioReady
    ? cashRemaining + shareInvestments.reduce(
      (total, investment) => total + investment.currentValue,
      0
    )
    : 0;
  const portfolioProfitLoss = portfolioReady
    ? portfolioCurrentValue - investmentAmount
    : 0;
  const portfolioReturn = portfolioReady
    ? portfolioProfitLoss / investmentAmount * 100
    : 0;

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;
    const page = section.closest('.share-market-page') || section;

    const loadQuotes = async () => {
      if (page.hidden || document.hidden) return;

      requestRef.current?.abort();
      const controller = new AbortController();
      requestRef.current = controller;
      setLoading(true);
      setLoadError('');

      try {
        const response = await fetch(bankQuoteApi, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain' },
          body: JSON.stringify({
            symbols: {
              tickers: banks.map(bank => bankQuoteSymbols[bank.id]),
              query: { types: [] }
            },
            columns: bankQuoteColumns
          }),
          signal: controller.signal
        });
        if (!response.ok) {
          throw new Error(`Quote service returned HTTP ${response.status}`);
        }

        const payload = await response.json();
        if (!Array.isArray(payload.data)) {
          throw new Error('Quote service returned an invalid response');
        }

        const quotesBySymbol = new Map(
          payload.data.map(row => [row.s, row.d])
        );
        const nextQuotes = Object.fromEntries(banks.map(bank => {
          const symbol = bankQuoteSymbols[bank.id];
          const data = quotesBySymbol.get(symbol);
          if (
            !Array.isArray(data) ||
            !Number.isFinite(data[1]) ||
            data[1] <= 0 ||
            !Number.isFinite(data[2]) ||
            !Number.isFinite(data[3]) ||
            !Number.isFinite(data[6]) ||
            !Number.isFinite(data[7]) ||
            data[7] <= 0
          ) {
            throw new Error(`Quote data is unavailable for ${symbol}`);
          }

          return [bank.id, {
            price: data[1],
            percentageChange: data[2],
            change: data[3],
            previousClose: data[1] - data[3],
            freeFloatMarketCap: data[1] * data[7],
            updateMode: typeof data[5] === 'string' ? data[5] : '',
            timestamp: data[6]
          }];
        }));

        if (requestRef.current === controller) {
          setQuotes(nextQuotes);
        }
      } catch (error) {
        if (error.name !== 'AbortError' && requestRef.current === controller) {
          setLoadError('Share prices could not be loaded. Check your connection and try again.');
        }
      } finally {
        if (requestRef.current === controller) {
          requestRef.current = null;
          setLoading(false);
        }
      }
    };

    loadQuotesRef.current = loadQuotes;
    loadQuotes();
    const handleVisibilityChange = () => {
      if (!document.hidden) loadQuotes();
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    const observer = new MutationObserver(loadQuotes);
    observer.observe(page, { attributes: true, attributeFilter: ['hidden'] });

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      observer.disconnect();
      requestRef.current?.abort();
      loadQuotesRef.current = null;
    };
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
          <div className="share-quotes-title-row">
            <h2 id="shareQuotesTitle">Today’s bank share prices</h2>
          </div>
          <p>
            Prices and daily changes are fetched from TradingView’s scanner API. Quotes are delayed;
            the source is unofficial and may change.
          </p>
        </div>
        <div className="share-quotes-actions">
          <img
            className="share-market-figures"
            src={`${import.meta.env.BASE_URL}bull-and-bear-market.jpg`}
            alt="Bull and bear market emblem"
          />
          <button
            className="share-quotes-refresh"
            type="button"
            onClick={() => loadQuotesRef.current?.()}
            disabled={loading}
          >
            {loading ? 'Refreshing…' : 'Refresh prices'}
          </button>
        </div>
      </div>
      <div className="share-investment-planner">
        <label className="share-investment-input" htmlFor="shareInvestmentAmount">
          <span>Total amount to invest across these five shares</span>
          <span className="share-investment-input-wrap">
            <b aria-hidden="true">₹</b>
            <input
              id="shareInvestmentAmount"
              type="number"
              min="0"
              step="1000"
              inputMode="decimal"
              placeholder="Enter total investment"
              value={totalInvestment}
              onChange={event => setTotalInvestment(event.target.value)}
            />
          </span>
        </label>
        <p>
          Many index funds use free-float market-cap weights. This estimate weights these five banks
          by share price × float shares; it is not an official index. Only whole shares are purchased,
          and any remainder stays as cash. Daily gain or loss is estimated from the previous close
          and excludes fees and taxes.
        </p>
      </div>
      {investmentAmount > 0 && (
        portfolioReady ? (
          <div className="share-investment-summary" aria-live="polite">
            <div>
              <span>Total budget</span>
              <strong>{money.format(investmentAmount)}</strong>
            </div>
            <div>
              <span>Current value</span>
              <strong>{money.format(portfolioCurrentValue)}</strong>
            </div>
            <div>
              <span>Cash remaining</span>
              <strong>{money.format(cashRemaining)}</strong>
            </div>
            <div className={portfolioProfitLoss >= 0 ? 'is-up' : 'is-down'}>
              <span>Today’s profit / loss</span>
              <strong>
                {portfolioProfitLoss > 0 ? '+' : portfolioProfitLoss < 0 ? '−' : ''}
                {money.format(Math.abs(portfolioProfitLoss))}
                {' '}({portfolioReturn > 0 ? '+' : ''}{portfolioReturn.toFixed(2)}%)
              </strong>
            </div>
          </div>
        ) : (
          <p className="share-investment-wait" role="status">
            {loading
              ? 'Loading all five quotes and float-share data to calculate the portfolio…'
              : 'Portfolio calculation is unavailable until quotes and float-share data load for all five banks.'}
          </p>
        )
      )}
      <div className="share-quote-cards">
        {shareInvestments.map(({ bank, quote, units, allocationWeight, allocation }) => {
          const isUp = quote?.percentageChange > 0;
          const isDown = quote?.percentageChange < 0;
          const [exchange, ticker] = bankQuoteSymbols[bank.id].split(':');
          const tradingViewUrl = `https://www.tradingview.com/symbols/${exchange}-${ticker}/`;

          return (
            <article className="share-quote-card" key={bank.id}>
              <div className="share-quote-card-heading">
                <BankLogo bank={bank} />
                <div className="share-quote-bank-identity">
                  <strong>{bank.label}</strong>
                  <span>{ticker} · {exchange}</span>
                  <small className={`share-quote-cap-category share-quote-cap-${bankMarketCapCategories[bank.id].toLowerCase().replace('-cap', '')}`}>
                    {bankMarketCapCategories[bank.id]}
                  </small>
                </div>
                <span className="share-quote-currency">INR</span>
              </div>
              {quote ? (
                <>
                  <div className="share-quote-values">
                    <a
                      className="share-quote-price-link"
                      href={tradingViewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`View ${bank.label} price and chart on TradingView`}
                    >
                      {money.format(quote.price)}
                    </a>
                    <span className={isUp ? 'is-up' : isDown ? 'is-down' : 'is-unchanged'}>
                      {quote.change > 0 ? '+' : quote.change < 0 ? '−' : ''}
                      {money.format(Math.abs(quote.change))}
                    </span>
                    <span className={isUp ? 'is-up' : isDown ? 'is-down' : 'is-unchanged'}>
                      {quote.percentageChange > 0 ? '+' : quote.percentageChange < 0 ? '−' : ''}
                      {Math.abs(quote.percentageChange).toFixed(2)}%
                    </span>
                  </div>
                  <div className="share-quote-meta">
                    <span>{formatQuoteTimestamp(quote.timestamp)}</span>
                    <span>{getQuoteDelayLabel(quote.updateMode)}</span>
                    <a
                      href={tradingViewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      View on TradingView ↗
                    </a>
                  </div>
                  {investmentAmount > 0 && (
                    <div className="share-quote-investment">
                      {portfolioReady && (
                        <div>
                          <span>Estimated share of budget</span>
                          <strong>{(allocationWeight * 100).toFixed(2)}%</strong>
                        </div>
                      )}
                      <div className="share-quote-investment-shares">
                        <span>Whole shares to buy</span>
                        <strong>{units} {units === 1 ? 'share' : 'shares'}</strong>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <p className="share-quote-pending">
                  {loading ? 'Loading quote…' : 'Quote unavailable'}
                </p>
              )}
            </article>
          );
        })}
      </div>
      {loadError && <p className="share-quotes-error" role="alert">{loadError}</p>}
      <p className="share-quotes-attribution">
        Market data from TradingView. The scanner endpoint is undocumented and may change.
      </p>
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
