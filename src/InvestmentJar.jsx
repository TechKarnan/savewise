import React, { Fragment, useEffect, useState } from 'react';

export default function InvestmentJar() {
  const [today, setToday] = useState(() => new Date());
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  let startDate = new Date(today.getFullYear(), 11, 1);
  if (startDate > startOfToday) {
    startDate = new Date(today.getFullYear() - 1, 11, 1);
  }
  const horizonDays = Array.from({ length: 365 }, (_, index) => {
    const date = new Date(startDate);
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() + index);
    return date;
  });
  const endDate = horizonDays[horizonDays.length - 1];
  const yearRange = `${startDate.toLocaleDateString('en', { month: 'short', day: 'numeric' })} – ${endDate.toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' })}`;

  useEffect(() => {
    const updateToday = () => setToday(new Date());
    const intervalId = window.setInterval(updateToday, 60_000);
    return () => window.clearInterval(intervalId);
  }, []);

  return (
    <Fragment>
      <section className="investment-jar-panel" aria-labelledby="investmentJarTitle">
        <div className="investment-jar-intro">
          <span className="investment-jar-kicker">10% OF TOTAL CONTRIBUTIONS</span>
          <h2 id="investmentJarTitle">Buy more time...!</h2>
          <p>See how long 10% could cover life at ₹15,000 per month.</p>
        </div>

        <div className="investment-jar-visual" aria-hidden="true">
          <div className="investment-coverage-gauge">
            <svg viewBox="0 0 120 120" className="investment-coverage-gauge-svg">
              <defs>
                <linearGradient id="investment-coverage-gradient" x1="0" x2="1" y1="0" y2="1">
                  <stop offset="0%" stopColor="#80d9a8" />
                  <stop offset="100%" stopColor="#16875f" />
                </linearGradient>
              </defs>
              <circle className="investment-coverage-gauge-track" cx="60" cy="60" r="48" />
              <circle
                id="investmentJarGaugeArc"
                className="investment-coverage-gauge-arc"
                cx="60"
                cy="60"
                r="48"
                pathLength="100"
                strokeDasharray="100"
                strokeDashoffset="100"
              />
            </svg>
            <div className="investment-coverage-gauge-center">
              <strong id="investmentJarCoverageLabel" />
              <span>of 10 yrs</span>
            </div>
          </div>
        </div>

        <div className="investment-jar-values">
          <div className="investment-jar-value principal">
            <span><i />10% of contributions</span>
            <strong id="investmentJarIncome">₹0</strong>
          </div>
          <div className="investment-jar-value coverage">
            <span><i />At ₹15,000/month</span>
            <strong id="investmentJarCoverage">0 years</strong>
          </div>
          <p id="investmentJarNote">
            Estimate uses 10% of total contributions as a one-time amount; excludes growth, inflation and taxes.
          </p>
        </div>
      </section>

      <section className="month-progress-streak-panel" aria-labelledby="monthProgressPlantTitle">
        <div className="month-progress-jar-copy">
          <span className="investment-jar-kicker">THE NEXT 365 DAYS</span>
          <h2 id="monthProgressPlantTitle">Your one-year horizon</h2>
          <p>{yearRange}</p>
        </div>
        <div className="month-streak-visual">
          <div
            className="year-horizon-grid"
            role="img"
            aria-label={`One-year horizon from ${yearRange}`}
          >
            {horizonDays.map((date, index) => (
              <span
                className={[
                  'year-horizon-day',
                  date < startOfToday ? 'is-past' : '',
                  date.getTime() === startOfToday.getTime() ? 'is-current' : '',
                  date > startOfToday ? 'is-future' : ''
                ].filter(Boolean).join(' ')}
                key={date.toISOString()}
                style={{
                  gridRow: ((startDate.getDay() + index) % 7) + 1,
                  gridColumn: Math.floor((startDate.getDay() + index) / 7) + 1
                }}
                title={date.toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
              />
            ))}
          </div>
          <div className="year-horizon-legend" aria-hidden="true">
            <span><i className="is-past" />Past days</span>
            <span><i className="is-current" />Today</span>
            <span><i className="is-future" />Next 365 days</span>
          </div>
        </div>
      </section>
    </Fragment>
  );
}
