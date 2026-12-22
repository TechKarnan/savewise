import React, { useCallback, useEffect, useRef, useState } from 'react';

const goldQuoteSymbol = 'MCX:GOLD1!';
const quoteApi = 'https://scanner.tradingview.com/global/scan';
const quoteRefreshInterval = 60_000;
const investmentAmount = 100_000;
const purchaseDate = '2026-12-01';
const purchasePricePerOunce = 387_625.53018;
const gramsPerTroyOunce = 31.1034768;
const purchasePricePer10g = purchasePricePerOunce * 10 / gramsPerTroyOunce;
const goldGrams = investmentAmount / (purchasePricePer10g / 10);

const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2
});

export default function GoldInvestmentTracker() {
  const sectionRef = useRef(null);
  const requestRef = useRef(null);
  const [quote, setQuote] = useState(null);
  const [error, setError] = useState('');

  const loadQuote = useCallback(async () => {
    if (document.hidden || sectionRef.current?.closest('.share-market-page')?.hidden) {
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
          columns: ['name', 'close']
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
        !Number.isFinite(quoteData[1]) || quoteData[1] <= 0
      ) {
        throw new Error(`Quote data is unavailable for ${goldQuoteSymbol}`);
      }

      if (requestRef.current === controller) {
        const nextQuote = {
          pricePer10g: quoteData[1]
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
  }, []);

  useEffect(() => {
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
  }, [loadQuote]);

  const currentValue = quote
    ? goldGrams * quote.pricePer10g / 10
    : null;
  const currentValueTone = currentValue === null
    ? ''
    : currentValue > investmentAmount
      ? ' is-up'
      : currentValue < investmentAmount
        ? ' is-down'
        : ' is-unchanged';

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
          <span>Invested · {new Date(`${purchaseDate}T00:00:00`).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
          })} close</span>
          <strong>{inr.format(investmentAmount)}</strong>
        </article>
        <article className="gold-investment-metric">
          <span>Gold acquired</span>
          <strong>{goldGrams.toFixed(3)} g</strong>
        </article>
        <article className={`gold-investment-metric${currentValueTone}`}>
          <span>Estimated current value</span>
          <strong>{currentValue === null ? '—' : inr.format(currentValue)}</strong>
        </article>
        <p className="gold-investment-note">
          Hypothetical MCX gold value from {purchaseDate}; excludes physical-gold taxes, making charges, and fees.
        </p>
      </div>

      {error && <p className="share-quotes-error" role="alert">{error}</p>}
    </section>
  );
}
