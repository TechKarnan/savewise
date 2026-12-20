import React, { useCallback, useEffect, useRef, useState } from 'react';

const goldQuoteSymbol = 'MCX:GOLD1!';
const quoteApi = 'https://scanner.tradingview.com/global/scan';
const quoteRefreshInterval = 60_000;
const investmentAmount = 100_000;
const portfolioStorageKey = 'savewise-gold-investment-v1';
const purchaseDate = '2026-12-01';
const purchasePricePerOunce = 387_625.53018;
const gramsPerTroyOunce = 31.1034768;
const purchasePricePer10g = purchasePricePerOunce * 10 / gramsPerTroyOunce;
const purchaseTimestamp = Date.parse(`${purchaseDate}T00:00:00+05:30`) / 1000;

const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2
});

function formatSignedMoney(value) {
  return `${value > 0 ? '+' : value < 0 ? '−' : ''}${inr.format(Math.abs(value))}`;
}

function formatSignedPercent(value) {
  return `${value > 0 ? '+' : ''}${value.toFixed(2)}%`;
}

function isValidPortfolio(value) {
  return (value?.version === 1 || value?.version === 2) &&
    value.investedAmount === investmentAmount &&
    Number.isFinite(value.goldGrams) &&
    value.goldGrams > 0 &&
    Number.isFinite(value.purchasePricePer10g) &&
    value.purchasePricePer10g > 0 &&
    Number.isFinite(value.purchasedAt) &&
    value.purchasedAt > 0;
}

function createDecemberPortfolio() {
  return {
    version: 2,
    investedAmount: investmentAmount,
    goldGrams: investmentAmount / (purchasePricePer10g / 10),
    purchasePricePer10g,
    purchaseDate,
    purchasedAt: purchaseTimestamp
  };
}

export default function GoldInvestmentTracker() {
  const sectionRef = useRef(null);
  const requestRef = useRef(null);
  const portfolioRef = useRef(null);
  const [quote, setQuote] = useState(null);
  const [portfolio, setPortfolio] = useState(null);
  const [storageReady, setStorageReady] = useState(false);
  const [error, setError] = useState('');
  const [storageError, setStorageError] = useState('');

  const savePortfolio = useCallback(nextPortfolio => {
    portfolioRef.current = nextPortfolio;
    setPortfolio(nextPortfolio);
    try {
      localStorage.setItem(portfolioStorageKey, JSON.stringify(nextPortfolio));
      setStorageError('');
    } catch {
      setStorageError('Could not save your gold investment to this device. It may not persist after closing this page.');
    }
  }, []);

  useEffect(() => {
    let saved;
    try {
      saved = localStorage.getItem(portfolioStorageKey);
    } catch {
      setStorageError('Local storage is unavailable. Gold tracking will only last until this page is closed.');
      const decemberPortfolio = createDecemberPortfolio();
      portfolioRef.current = decemberPortfolio;
      setPortfolio(decemberPortfolio);
      setStorageReady(true);
      return;
    }

    if (saved !== null) {
      let parsed;
      try {
        parsed = JSON.parse(saved);
      } catch {
        setStorageError('Saved gold investment data could not be read and was left unchanged.');
        setStorageReady(true);
        return;
      }

      if (!isValidPortfolio(parsed)) {
        setStorageError('Saved gold investment data is invalid and was left unchanged.');
      } else {
        const decemberPortfolio = createDecemberPortfolio();
        const isDecemberBaseline = parsed.version === decemberPortfolio.version &&
          parsed.purchaseDate === decemberPortfolio.purchaseDate &&
          parsed.purchasePricePer10g === decemberPortfolio.purchasePricePer10g &&
          parsed.goldGrams === decemberPortfolio.goldGrams;
        savePortfolio(isDecemberBaseline ? parsed : decemberPortfolio);
      }
    } else {
      savePortfolio(createDecemberPortfolio());
    }

    setStorageReady(true);
  }, [savePortfolio]);

  const loadQuote = useCallback(async () => {
    if (!storageReady || document.hidden || sectionRef.current?.closest('.share-market-page')?.hidden) {
      return;
    }

    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;
    setError('');

    try {
      const response = await fetch(quoteApi, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify({
          symbols: {
            tickers: [goldQuoteSymbol],
            query: { types: [] }
          },
          columns: ['name', 'close', 'change', 'change_abs', 'update_time']
        }),
        signal: controller.signal
      });

      if (!response.ok) {
        throw new Error(`TradingView scanner returned HTTP ${response.status}`);
      }

      const payload = await response.json();
      const quoteData = Array.isArray(payload.data)
        ? payload.data.find(row => row.s === goldQuoteSymbol)?.d
        : null;
      if (
        !Array.isArray(quoteData) ||
        !Number.isFinite(quoteData[1]) || quoteData[1] <= 0 ||
        !Number.isFinite(quoteData[2]) ||
        !Number.isFinite(quoteData[3]) ||
        !Number.isFinite(quoteData[4]) || quoteData[4] <= 0
      ) {
        throw new Error(`Quote data is unavailable for ${goldQuoteSymbol}`);
      }

      if (requestRef.current === controller) {
        const nextQuote = {
          pricePer10g: quoteData[1],
          changePercent: quoteData[2],
          changePer10g: quoteData[3],
          timestamp: quoteData[4]
        };
        setQuote(nextQuote);
      }
    } catch (requestError) {
      if (requestError.name !== 'AbortError' && requestRef.current === controller) {
        setError(`Live MCX gold rate could not be loaded: ${requestError.message}`);
      }
    } finally {
      if (requestRef.current === controller) {
        requestRef.current = null;
      }
    }
  }, [storageReady]);

  useEffect(() => {
    if (!storageReady) return undefined;
    const section = sectionRef.current;
    const page = section?.closest('.share-market-page');
    if (!section || !page) return undefined;

    const observer = new MutationObserver(loadQuote);
    observer.observe(page, { attributes: true, attributeFilter: ['hidden'] });

    const onVisibilityChange = () => {
      if (!document.hidden) loadQuote();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    const intervalId = window.setInterval(loadQuote, quoteRefreshInterval);
    loadQuote();

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.clearInterval(intervalId);
      requestRef.current?.abort();
      requestRef.current = null;
    };
  }, [loadQuote, storageReady]);

  const currentValue = quote && portfolio
    ? portfolio.goldGrams * quote.pricePer10g / 10
    : null;
  const dailyChange = quote && portfolio
    ? portfolio.goldGrams * quote.changePer10g / 10
    : null;
  const dailyTrend = dailyChange === null
    ? 'is-unchanged'
    : dailyChange > 0
      ? 'is-up'
      : dailyChange < 0
        ? 'is-down'
        : 'is-unchanged';

  return (
    <section
      ref={sectionRef}
      className="share-quotes-section gold-investment-tracker"
      aria-label="Gold investment snapshot"
    >
      <div className="gold-biscuit-stack">
        <img
          src={`${import.meta.env.BASE_URL}gold-biscuit-icon.jpg`}
          alt="Three gold biscuits stacked in a triangle"
        />
      </div>
      <div className="gold-investment-values" aria-live="polite">
        <article className="gold-investment-metric">
          <span>Estimated current value</span>
          <strong>{currentValue === null ? '—' : inr.format(currentValue)}</strong>
        </article>
        <article className={`gold-investment-metric ${dailyTrend}`}>
          <span>Latest session change</span>
          <strong>
            {dailyChange === null ? '—' : formatSignedMoney(dailyChange)}
            {quote && <small>{formatSignedPercent(quote.changePercent)}</small>}
          </strong>
        </article>
      </div>

      {error && <p className="share-quotes-error" role="alert">{error}</p>}
      {storageError && <p className="share-quotes-error" role="alert">{storageError}</p>}
    </section>
  );
}
