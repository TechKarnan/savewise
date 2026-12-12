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
const quoteColumns = ['name', 'close', 'change', 'change_abs', 'update_mode', 'update_time'];

const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2
});

const quoteTime = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  dateStyle: 'medium',
  timeStyle: 'short'
});

function getDelayLabel(updateMode) {
  const delaySeconds = Number(updateMode.match(/delayed_streaming_(\d+)/)?.[1]);
  return Number.isFinite(delaySeconds) && delaySeconds > 0
    ? `Delayed ${Math.round(delaySeconds / 60)} min`
    : 'Market data';
}

function BankSharePriceCard({ bank, quote, loading }) {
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
            <span>{getDelayLabel(quote.updateMode)}</span>
          </div>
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

export default function BankSharePrices() {
  const sectionRef = useRef(null);
  const requestRef = useRef(null);
  const [quotes, setQuotes] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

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
          typeof data[4] !== 'string' ||
          !Number.isFinite(data[5]) || data[5] <= 0
        ) {
          throw new Error(`Quote data is unavailable for ${symbol}`);
        }

        return [bank.id, {
          price: data[1],
          change: data[2],
          changeAbs: data[3],
          updateMode: data[4],
          timestamp: data[5]
        }];
      }));

      if (requestRef.current === controller) setQuotes(nextQuotes);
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
          <p>Prices and daily changes fetched from TradingView’s scanner.</p>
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

      <div className="bank-share-price-grid">
        {banks.map(bank => (
          <BankSharePriceCard
            key={bank.id}
            bank={bank}
            quote={quotes[bank.id]}
            loading={loading}
          />
        ))}
      </div>

      {error && <p className="share-quotes-error" role="alert">{error}</p>}
      <p className="bank-share-price-disclaimer">
        Quotes may be delayed. TradingView’s scanner endpoint is undocumented and may change.
      </p>
    </section>
  );
}
