import React, { useEffect, useRef } from 'react';

const widgetConfig = {
  autosize: true,
  symbol: 'ECONOMICS:ININTR',
  interval: 'D',
  range: 'YTD',
  timezone: 'Asia/Kolkata',
  theme: 'light',
  style: '2',
  locale: 'en',
  allow_symbol_change: false,
  hide_top_toolbar: true,
  hide_legend: false,
  save_image: false,
  calendar: false,
  support_host: 'https://www.tradingview.com'
};

export default function RbiRepoRateChart() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const chart = document.createElement('div');
    chart.className = 'tradingview-widget-container__widget';
    chart.style.width = '100%';
    chart.style.height = 'calc(100% - 32px)';
    const attribution = document.createElement('div');
    attribution.className = 'tradingview-widget-copyright';
    const attributionLink = document.createElement('a');
    attributionLink.href = 'https://www.tradingview.com/symbols/ECONOMICS-ININTR/';
    attributionLink.target = '_blank';
    attributionLink.rel = 'noreferrer';
    attributionLink.textContent = 'Charts by TradingView';
    attribution.append(attributionLink);
    container.append(chart, attribution);

    let widgetScript = null;
    const mountWidget = () => {
      if (widgetScript || !container.clientWidth || !container.clientHeight) return;

      widgetScript = document.createElement('script');
      widgetScript.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js';
      widgetScript.type = 'text/javascript';
      widgetScript.async = true;
      widgetScript.textContent = JSON.stringify(widgetConfig);
      widgetScript.onerror = () => {
        chart.classList.add('is-error');
        chart.setAttribute('role', 'alert');
        chart.textContent = 'The embedded chart could not load. Use the live TradingView link above.';
      };
      container.append(widgetScript);
    };

    const observer = new ResizeObserver(mountWidget);
    observer.observe(container);
    mountWidget();

    return () => {
      observer.disconnect();
      container.replaceChildren();
    };
  }, []);

  return <div ref={containerRef} className="rbi-repo-rate-widget tradingview-widget-container" />;
}
