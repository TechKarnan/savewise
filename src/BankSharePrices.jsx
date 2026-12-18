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
  'update_time',
  'float_shares_outstanding'
];
const portfolioStorageKey = 'savewise-bank-index-portfolio-v1';
const portfolioBudget = 100_000;
const comparisonInvestmentDate = '16 Dec 2026';
const comparisonClosingPrices = {
  axis: 1435.5,
  canara: 126.3,
  idfc: 80.4,
  kotak: 516.1,
  ujjivan: 51.27
};
const marketCapCategoryOverrides = {
  canara: 'Large-cap'
};
const marketCapRankingRange = [0, 600];
const marketCloseHour = 15;
const marketCloseMinute = 30;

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

function getPortfolioLiveValue(portfolio, quotes) {
  return banks.reduce((total, bank) => {
    const quote = quotes[bank.id];
    return total + (quote ? portfolio.holdings[bank.id].shares * quote.price : 0);
  }, 0);
}

function getPortfolioValueAtComparisonClose(portfolio) {
  return banks.reduce(
    (total, bank) => total + portfolio.holdings[bank.id].shares * comparisonClosingPrices[bank.id],
    0
  );
}

function getPortfolioPreviousCloseValue(portfolio) {
  return banks.reduce((total, bank) => {
    const closePrice = portfolio.previousClosePrices?.[bank.id];
    return total + (Number.isFinite(closePrice)
      ? portfolio.holdings[bank.id].shares * closePrice
      : 0);
  }, 0);
}

function getSignedDailyChange(portfolio, quotes) {
  return banks.reduce((total, bank) => {
    const quote = quotes[bank.id];
    if (!quote) return total;
    const signedChangeAbs = quote.change < 0
      ? -Math.abs(quote.changeAbs)
      : quote.change > 0
        ? Math.abs(quote.changeAbs)
        : 0;
    return total + portfolio.holdings[bank.id].shares * signedChangeAbs;
  }, 0);
}

function getIstNow() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return {
    date: `${values.year}-${values.month}-${values.day}`,
    hour: Number(values.hour),
    minute: Number(values.minute)
  };
}

function isAtOrAfterMarketClose(istNow) {
  return istNow.hour > marketCloseHour ||
    (istNow.hour === marketCloseHour && istNow.minute >= marketCloseMinute);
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

function isValidPortfolio(value) {
  return value?.version === 1 &&
    value.investedAmount === portfolioBudget &&
    (!Object.hasOwn(value, 'previousCloseValue') || (Number.isFinite(value.previousCloseValue) && value.previousCloseValue >= 0)) &&
    (!Object.hasOwn(value, 'previousClosePrices') || Object.values(value.previousClosePrices || {}).every(price => Number.isFinite(price) && price > 0)) &&
    (!Object.hasOwn(value, 'closeValueDate') || value.closeValueDate === null || typeof value.closeValueDate === 'string') &&
    (!Object.hasOwn(value, 'todaysChange') || Number.isFinite(value.todaysChange)) &&
    (!Object.hasOwn(value, 'closeSaved') || typeof value.closeSaved === 'boolean') &&
    (!Object.hasOwn(value, 'todaysChange') || Number.isFinite(value.todaysChange)) &&
    Number.isFinite(value.cash) && value.cash >= 0 &&
    Number.isFinite(value.purchaseCost) && value.purchaseCost >= 0 &&
    banks.every(bank =>
      Number.isInteger(value.holdings?.[bank.id]?.shares) &&
      value.holdings[bank.id].shares >= 0 &&
      Number.isFinite(value.holdings[bank.id].weight) &&
      value.holdings[bank.id].weight > 0 &&
      Number.isFinite(value.holdings[bank.id].allocation) &&
      value.holdings[bank.id].allocation > 0
    );
}

function alignLegacyPortfolio(portfolio, quotes) {
  if (portfolio.allocationMethod === 'float-market-cap-whole-share-v2') {
    return portfolio;
  }

  let cash = portfolio.cash;
  const holdings = Object.fromEntries(
    banks.map(bank => [bank.id, { ...portfolio.holdings[bank.id] }])
  );
  banks.forEach(bank => {
    const price = quotes[bank.id].price;
    const sharesAtMarketCapWeight = Math.floor(holdings[bank.id].allocation / price);
    const sharesToMoveToCash = Math.max(0, holdings[bank.id].shares - sharesAtMarketCapWeight);
    holdings[bank.id].shares -= sharesToMoveToCash;
    cash += sharesToMoveToCash * price;
  });

  return {
    ...portfolio,
    holdings,
    cash,
    allocationMethod: 'float-market-cap-whole-share-v2'
  };
}

function createPortfolio(quotes) {
  const totalFreeFloatMarketCap = banks.reduce(
    (total, bank) => total + quotes[bank.id].freeFloatMarketCap,
    0
  );
  const holdings = {};
  let purchaseCost = 0;

  banks.forEach(bank => {
    const quote = quotes[bank.id];
    const weight = quote.freeFloatMarketCap / totalFreeFloatMarketCap;
    const allocation = portfolioBudget * weight;
    const shares = Math.floor(allocation / quote.price);
    purchaseCost += shares * quote.price;
    holdings[bank.id] = { shares, weight, allocation };
  });
  const initialCash = portfolioBudget - purchaseCost;
  const istNow = getIstNow();
  const initialValue = banks.reduce(
    (total, bank) => total + holdings[bank.id].shares * quotes[bank.id].price,
    0
  );

  return {
    version: 1,
    investedAmount: portfolioBudget,
    purchaseCost,
    cash: initialCash,
    previousCloseValue: initialValue,
    previousClosePrices: Object.fromEntries(
      banks.map(bank => [bank.id, quotes[bank.id].price])
    ),
    lastKnownValue: initialValue,
    todaysChange: 0,
    closeSaved: false,
    closeValueDate: null,
    investedAt: new Date().toISOString(),
    allocationMethod: 'float-market-cap-whole-share-v2',
    holdings
  };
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
  const portfolioRef = useRef(null);
  const storageBlockedRef = useRef(false);
  const [quotes, setQuotes] = useState({});
  const [marketCapCategories, setMarketCapCategories] = useState({});
  const [portfolio, setPortfolio] = useState(null);
  const [storageReady, setStorageReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [marketCapError, setMarketCapError] = useState('');
  const [storageError, setStorageError] = useState('');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(portfolioStorageKey);
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (!isValidPortfolio(parsed)) {
          storageBlockedRef.current = true;
          setStorageError('Saved portfolio data is invalid. It was left unchanged; clear this app’s saved portfolio data to start a new one.');
        } else {
          const istNow = getIstNow();
          const alreadyClosedToday = parsed.closeValueDate === istNow.date &&
            isAtOrAfterMarketClose(istNow);
          const normalized = {
            ...parsed,
            previousClosePrices: parsed.previousClosePrices &&
              Object.values(parsed.previousClosePrices).every(price => Number.isFinite(price) && price > 0)
                ? parsed.previousClosePrices
                : null,
            closeValueDate: alreadyClosedToday &&
              parsed.previousCloseValue === portfolioBudget
                ? null
                : parsed.closeValueDate,
            previousCloseValue: alreadyClosedToday &&
              Number.isFinite(parsed.lastKnownValue) &&
              parsed.previousCloseValue === portfolioBudget
                ? parsed.lastKnownValue
                : Number.isFinite(parsed.previousCloseValue)
              ? parsed.previousCloseValue
              : portfolioBudget,
            lastKnownValue: Number.isFinite(parsed.lastKnownValue)
              ? parsed.lastKnownValue
              : parsed.investedAmount,
            todaysChange: alreadyClosedToday &&
              Number.isFinite(parsed.todaysChange)
                ? parsed.todaysChange
                : 0
          };
          portfolioRef.current = normalized;
          setPortfolio(normalized);
        }
      }
    } catch {
      setStorageError('Local storage is unavailable. Your portfolio will only be kept until this page is closed.');
    } finally {
      setStorageReady(true);
    }
  }, []);

  const savePortfolio = useCallback(nextPortfolio => {
    portfolioRef.current = nextPortfolio;
    setPortfolio(nextPortfolio);
    try {
      localStorage.setItem(portfolioStorageKey, JSON.stringify(nextPortfolio));
      setStorageError('');
    } catch {
      setStorageError('Could not save your portfolio to local storage. Your current session will continue, but the portfolio may not persist after closing this page.');
    }
  }, []);

  const loadQuotes = useCallback(async () => {
    if (!storageReady) return;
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
          !Number.isFinite(data[4]) || data[4] <= 0 ||
          !Number.isFinite(data[5]) || data[5] <= 0
        ) {
          throw new Error(`Quote data is unavailable for ${symbol}`);
        }

        return [bank.id, {
          price: data[1],
          change: data[2],
          changeAbs: data[3],
          timestamp: data[4],
          freeFloatMarketCap: data[1] * data[5]
        }];
      }));

      if (requestRef.current === controller) {
        setQuotes(nextQuotes);
        if (!portfolioRef.current && !storageBlockedRef.current) {
          savePortfolio(createPortfolio(nextQuotes));
        } else if (portfolioRef.current) {
          let alignedPortfolio = alignLegacyPortfolio(portfolioRef.current, nextQuotes);
          const istNow = getIstNow();
          const dailyChange = getSignedDailyChange(alignedPortfolio, nextQuotes);
          const liveValue = banks.reduce(
            (total, bank) => total + alignedPortfolio.holdings[bank.id].shares * nextQuotes[bank.id].price,
            0
          );
          const canRollClose = isAtOrAfterMarketClose(istNow) &&
            alignedPortfolio.closeValueDate !== istNow.date;
          if (canRollClose) {
            alignedPortfolio = {
              ...alignedPortfolio,
              previousCloseValue: liveValue,
              previousClosePrices: Object.fromEntries(
                banks.map(bank => [bank.id, nextQuotes[bank.id].price])
              ),
              todaysChange: dailyChange,
              closeValueDate: istNow.date,
              lastKnownValue: liveValue
            };
          } else {
            alignedPortfolio = {
              ...alignedPortfolio,
              todaysChange: isAtOrAfterMarketClose(istNow) &&
                alignedPortfolio.closeValueDate === istNow.date
                  ? (alignedPortfolio.todaysChange ?? 0)
                  : dailyChange,
              lastKnownValue: liveValue
            };
          }
          if (
            alignedPortfolio.previousCloseValue === undefined ||
            alignedPortfolio.lastKnownValue !== portfolioRef.current.lastKnownValue ||
            alignedPortfolio.closeValueDate !== portfolioRef.current.closeValueDate ||
            alignedPortfolio !== portfolioRef.current
          ) {
            savePortfolio(alignedPortfolio);
          }
        }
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
  }, [savePortfolio, storageReady]);

  useEffect(() => {
    if (!storageReady) return undefined;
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
  }, [loadQuotes, storageReady]);

  const dailyChange = portfolio
    ? getSignedDailyChange(portfolio, quotes)
    : 0;
  const currentValue = portfolio
    ? getPortfolioLiveValue(portfolio, quotes)
    : 0;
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

      {portfolio && quotesReady ? (
        <div className="share-investment-summary bank-index-portfolio-summary" aria-live="polite">
          <div>
            <span>Estimated portfolio value</span>
            <strong>{inr.format(getPortfolioLiveValue(portfolio, quotes))}</strong>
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
            <strong>{inr.format(getPortfolioValueAtComparisonClose(portfolio))}</strong>
          </div>
        </div>
      ) : (
        <p className="share-investment-wait" role="status">
          {portfolio
            ? loading
              ? 'Refreshing share prices for your saved portfolio…'
              : 'Current share prices are unavailable, so your saved portfolio value cannot be updated.'
            : loading
              ? 'Loading share prices and setting up your ₹1,00,000 index-style portfolio…'
              : 'Your ₹1,00,000 portfolio will be set up when all five share prices are available.'}
        </p>
      )}

      <div className="bank-share-price-grid">
        {banks.map(bank => (
          <BankSharePriceCard
            key={bank.id}
            bank={bank}
            quote={quotes[bank.id]}
            holding={portfolio?.holdings[bank.id]}
            marketCapCategory={marketCapCategories[bank.id]}
            loading={loading}
          />
        ))}
      </div>

      {error && <p className="share-quotes-error" role="alert">{error}</p>}
      {marketCapError && <p className="share-quotes-error" role="status">{marketCapError}</p>}
      {storageError && <p className="share-quotes-error" role="alert">{storageError}</p>}
      <p className="bank-share-price-disclaimer">
        Cap labels use each company’s rank in TradingView’s Indian market-cap scan: top 100 large-cap, next 150 mid-cap, remainder small-cap. Canara Bank is shown as Large-cap by classification override; labels are estimates, not the official AMFI list. Shares are allocated by each bank’s free-float market-cap weight, independently of cap labels. Only whole shares are held, so the remaining cash stays uninvested rather than being used to favor lower-priced stocks. Holdings are saved on this device and are not rebalanced daily. Quotes may be delayed and the TradingView scanner endpoint is undocumented.
      </p>
    </section>
  );
}
