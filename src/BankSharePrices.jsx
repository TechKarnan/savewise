import React, { useCallback, useEffect, useRef, useState } from 'react';
import { banks, BankLogo } from './Investments.jsx';

const bankQuoteSymbols = {
  axis: 'BSE:AXISBANK',
  canara: 'BSE:CANBK',
  idfc: 'BSE:IDFCFIRSTB',
  kotak: 'BSE:KOTAKBANK',
  ujjivan: 'BSE:UJJIVANSFB'
};

const quoteApi = 'https://scanner.tradingview.com/india/scan';
const quoteColumns = [
  'name',
  'close',
  'change',
  'change_abs',
  'update_time'
];
const comparisonInvestmentDate = '16 Dec 2026';
const portfolioInvestment = 100_000;
const comparisonClosingPrices = {
  axis: 1435.5,
  canara: 126.3,
  idfc: 80.4,
  kotak: 516.1,
  ujjivan: 51.27
};
const indexWeights = {
  axis: 0.4746,
  canara: 0.0443,
  idfc: 0.0587,
  kotak: 0.4121,
  ujjivan: 0.0102
};
const totalIndexWeight = Object.values(indexWeights).reduce(
  (total, weight) => total + weight,
  0
);
const fixedHoldings = Object.fromEntries(banks.map(bank => {
  const weight = indexWeights[bank.id] / totalIndexWeight;
  const allocation = portfolioInvestment * weight;
  return [bank.id, {
    shares: Math.floor(allocation / comparisonClosingPrices[bank.id]),
    weight,
    allocation
  }];
}));
const marketCapCategoryOverrides = {
  canara: 'Large-cap'
};
const marketCapRankingRange = [0, 600];

const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2
});

const inrWhole = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0
});

const quoteTime = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  dateStyle: 'medium',
  timeStyle: 'short'
});

function formatSignedMoney(value) {
  return `${value > 0 ? '+' : value < 0 ? '−' : ''}${inr.format(Math.abs(value))}`;
}

function getPortfolioLiveValue(quotes) {
  return banks.reduce((total, bank) => {
    const quote = quotes[bank.id];
    return total + (quote ? fixedHoldings[bank.id].shares * quote.price : 0);
  }, 0);
}

function getPortfolioValueAtComparisonClose() {
  return banks.reduce(
    (total, bank) => total + fixedHoldings[bank.id].shares * comparisonClosingPrices[bank.id],
    0
  );
}

function getSignedDailyChange(quotes) {
  return banks.reduce((total, bank) => {
    const quote = quotes[bank.id];
    if (!quote) return total;
    const signedChangeAbs = quote.change < 0
      ? -Math.abs(quote.changeAbs)
      : quote.change > 0
        ? Math.abs(quote.changeAbs)
        : 0;
    return total + fixedHoldings[bank.id].shares * signedChangeAbs;
  }, 0);
}

function getMarketCapCategories(rows) {
  const seenTickers = new Set();
  const rankedCompanies = [];

  rows.forEach(row => {
    const ticker = row.d?.[0];
    const marketCap = row.d?.[1];
    if (
      typeof ticker === 'string' &&
      Number.isFinite(marketCap) &&
      !seenTickers.has(ticker)
    ) {
      seenTickers.add(ticker);
      rankedCompanies.push(ticker);
    }
  });

  if (rankedCompanies.length < 250) {
    throw new Error('Market-cap ranking did not include enough companies');
  }

  const rankByTicker = new Map(rankedCompanies.map((ticker, index) => [ticker, index + 1]));
  return Object.fromEntries(banks.map(bank => {
    const ticker = bankQuoteSymbols[bank.id].split(':')[1];
    const rank = rankByTicker.get(ticker);
    const category = marketCapCategoryOverrides[bank.id] ?? (
      !rank || rank > 250
        ? 'Small-cap'
        : rank <= 100
          ? 'Large-cap'
          : 'Mid-cap'
    );
    return [bank.id, category];
  }));
}


function BankSharePriceCard({ bank, quote, holding, marketCapCategory, loading }) {
  const symbol = bankQuoteSymbols[bank.id];
  const [exchange, ticker] = symbol.split(':');
  const tradingViewUrl = `https://www.tradingview.com/symbols/${exchange}-${ticker}/`;
  const isUp = quote?.change > 0;
  const isDown = quote?.change < 0;

  return (
    <article className="bank-share-price-card">
      <div className="bank-share-price-card-heading">
        <BankLogo bank={bank} />
        <div>
          <strong>{bank.label}</strong>
          <span>{ticker} · {exchange}</span>
        </div>
      </div>

      {quote ? (
        <>
          <div className="bank-share-price-values">
            <strong>{inr.format(quote.price)}</strong>
            <span className={isUp ? 'is-up' : isDown ? 'is-down' : 'is-unchanged'}>
              {quote.changeAbs > 0 ? '+' : quote.changeAbs < 0 ? '−' : ''}
              {inr.format(Math.abs(quote.changeAbs))}
            </span>
            <span className={isUp ? 'is-up' : isDown ? 'is-down' : 'is-unchanged'}>
              {quote.change > 0 ? '+' : ''}
              {quote.change.toFixed(2)}%
            </span>
          </div>
          <div className="bank-share-price-meta">
            <span>{quoteTime.format(new Date(quote.timestamp * 1000))} IST</span>
            {marketCapCategory && (
              <span className={`bank-share-cap-badge is-${marketCapCategory.toLowerCase().replace('-', '')}`}>
                {marketCapCategory}
              </span>
            )}
          </div>
          {holding && (
            <div className="bank-share-price-holding">
              <span>Your shares</span>
              <strong>{holding.shares} {holding.shares === 1 ? 'share' : 'shares'}</strong>
              <small>{(holding.weight * 100).toFixed(2)}% initial allocation</small>
            </div>
          )}
        </>
      ) : (
        <p className="bank-share-price-pending">
          {loading ? 'Loading quote…' : 'Quote unavailable'}
        </p>
      )}

      <a href={tradingViewUrl} target="_blank" rel="noopener noreferrer">
        Open on TradingView <span aria-hidden="true">↗</span>
      </a>
    </article>
  );
}

export default function BankSharePrices({ cumulativeInterest }) {
  const sectionRef = useRef(null);
  const requestRef = useRef(null);
  const [quotes, setQuotes] = useState({});
  const [marketCapCategories, setMarketCapCategories] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [marketCapError, setMarketCapError] = useState('');

  const loadQuotes = useCallback(async () => {
    if (document.hidden || sectionRef.current?.closest('.share-market-page')?.hidden) return;

    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;
    setLoading(true);
    setError('');

    try {
      const response = await fetch(quoteApi, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify({
          symbols: {
            tickers: banks.map(bank => bankQuoteSymbols[bank.id]),
            query: { types: [] }
          },
          columns: quoteColumns
        }),
        signal: controller.signal
      });

      if (!response.ok) {
        throw new Error(`TradingView scanner returned HTTP ${response.status}`);
      }

      const payload = await response.json();
      if (!Array.isArray(payload.data)) {
        throw new Error('TradingView scanner returned an invalid response');
      }

      const quoteRows = new Map(payload.data.map(row => [row.s, row.d]));
      const nextQuotes = Object.fromEntries(banks.map(bank => {
        const symbol = bankQuoteSymbols[bank.id];
        const data = quoteRows.get(symbol);
        if (
          !Array.isArray(data) ||
          !Number.isFinite(data[1]) || data[1] <= 0 ||
          !Number.isFinite(data[2]) ||
          !Number.isFinite(data[3]) ||
          !Number.isFinite(data[4]) || data[4] <= 0
        ) {
          throw new Error(`Quote data is unavailable for ${symbol}`);
        }

        return [bank.id, {
          price: data[1],
          change: data[2],
          changeAbs: data[3],
          timestamp: data[4]
        }];
      }));

      if (requestRef.current === controller) {
        setQuotes(nextQuotes);
      }

      try {
        const rankingResponse = await fetch(quoteApi, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain' },
          body: JSON.stringify({
            filter: [{ left: 'market_cap_basic', operation: 'nempty' }],
            options: { lang: 'en' },
            markets: ['india'],
            symbols: { query: { types: [] }, tickers: [] },
            columns: ['name', 'market_cap_basic'],
            sort: { sortBy: 'market_cap_basic', sortOrder: 'desc' },
            range: marketCapRankingRange
          }),
          signal: controller.signal
        });

        if (!rankingResponse.ok) {
          throw new Error(`TradingView market-cap scanner returned HTTP ${rankingResponse.status}`);
        }

        const rankingPayload = await rankingResponse.json();
        if (!Array.isArray(rankingPayload.data)) {
          throw new Error('TradingView market-cap scanner returned an invalid response');
        }

        const categories = getMarketCapCategories(rankingPayload.data);
        if (requestRef.current === controller) {
          setMarketCapCategories(categories);
          setMarketCapError('');
        }
      } catch (rankingError) {
        if (rankingError.name === 'AbortError') throw rankingError;
        if (requestRef.current === controller) {
          setMarketCapError('Market-cap categories could not be refreshed.');
        }
      }
    } catch (requestError) {
      if (requestError.name !== 'AbortError' && requestRef.current === controller) {
        setError('Share prices could not be loaded. Please try refreshing.');
      }
    } finally {
      if (requestRef.current === controller) {
        requestRef.current = null;
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;
    const page = section.closest('.share-market-page') || section;
    const observer = new MutationObserver(loadQuotes);
    observer.observe(page, { attributes: true, attributeFilter: ['hidden'] });

    const onVisibilityChange = () => {
      if (!document.hidden) loadQuotes();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    loadQuotes();

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      requestRef.current?.abort();
      requestRef.current = null;
    };
  }, [loadQuotes]);

  const dailyChange = getSignedDailyChange(quotes);
  const currentValue = getPortfolioLiveValue(quotes);
  const comparisonValue = getPortfolioValueAtComparisonClose();
  const portfolioValueTone = currentValue > comparisonValue
    ? 'is-up'
    : currentValue < comparisonValue
      ? 'is-down'
      : 'is-unchanged';
  const quotesReady = banks.every(bank => Number.isFinite(quotes[bank.id]?.price));

  return (
    <section
      ref={sectionRef}
      className="share-quotes-section bank-share-prices"
      aria-labelledby="bankSharePricesTitle"
    >
      <div className="share-quotes-heading">
        <div>
          <span className="share-market-kicker">DAILY MARKET QUOTES · BSE</span>
          <h2 id="bankSharePricesTitle">Bank share prices</h2>
        </div>
        <button
          className="share-quotes-refresh"
          type="button"
          onClick={loadQuotes}
          disabled={loading}
        >
          {loading ? 'Refreshing…' : 'Refresh prices'}
        </button>
      </div>

      {quotesReady ? (
        <div className="share-investment-summary bank-index-portfolio-summary" aria-live="polite">
          <div className={portfolioValueTone}>
            <span>Estimated portfolio value</span>
            <strong>{inr.format(currentValue)}</strong>
          </div>
          <div className={dailyChange >= 0 ? 'is-up' : 'is-down'}>
            <span>Today’s change</span>
            <strong>{formatSignedMoney(dailyChange)}</strong>
          </div>
          <div className="is-up">
            <span>FD change</span>
            <strong>+{inrWhole.format(cumulativeInterest)}</strong>
          </div>
          <div className="bank-index-investment-baseline">
            <span>Same shares · {comparisonInvestmentDate} close</span>
            <strong>{inr.format(comparisonValue)}</strong>
          </div>
        </div>
      ) : (
        <p className="share-investment-wait" role="status">
          {loading
            ? 'Loading share prices for the fixed portfolio…'
            : 'Current share prices are unavailable, so the fixed portfolio value cannot be updated.'}
        </p>
      )}

      <div className="bank-share-price-grid">
        {banks.map(bank => (
          <BankSharePriceCard
            key={bank.id}
            bank={bank}
            quote={quotes[bank.id]}
            holding={fixedHoldings[bank.id]}
            marketCapCategory={marketCapCategories[bank.id]}
            loading={loading}
          />
        ))}
      </div>

      {error && <p className="share-quotes-error" role="alert">{error}</p>}
      {marketCapError && <p className="share-quotes-error" role="status">{marketCapError}</p>}
    </section>
  );
}
