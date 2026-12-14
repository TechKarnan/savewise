import React, { Fragment, useEffect, useState } from 'react';

export default function InvestmentJar() {
  const [today, setToday] = useState(() => new Date());
  const nextYearDays = Array.from({ length: 366 }, (_, index) => {
    const date = new Date(today);
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() + index - 1);
    return date;
  });
  const endDate = nextYearDays[nextYearDays.length - 1];
  const startDate = nextYearDays[0];
  const yearRange = `${startDate.toLocaleDateString('en', { month: 'short', day: 'numeric' })} – ${endDate.toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' })}`;
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());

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
          <div className="investment-jar-neck" />
          <div className="investment-jar-glass" id="investmentJarGlass">
            <div className="investment-jar-remaining" />
            <div className="investment-jar-coverage">
              <span className="investment-jar-coverage-label" id="investmentJarCoverageLabel" />
            </div>
            <span className="investment-jar-shine" />
          </div>
          <div className="investment-jar-base" />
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
            {nextYearDays.map((date, index) => (
              <span
                className={[
                  'year-horizon-day',
                  date.getTime() === startOfToday.getTime() - 86_400_000 ? 'is-past' : '',
                  date.getTime() === startOfToday.getTime() ? 'is-current' : '',
                  date > startOfToday ? 'is-future' : ''
                ].filter(Boolean).join(' ')}
                key={date.toISOString()}
                style={{
                  gridRow: (((today.getDay() - 1 + index) % 7) + 7) % 7 + 1,
                  gridColumn: Math.floor((today.getDay() - 1 + index) / 7) + 1
                }}
                title={date.toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
              />
            ))}
          </div>
          <div className="year-horizon-legend" aria-hidden="true">
            <span><i className="is-past" />Yesterday</span>
            <span><i className="is-current" />Today</span>
            <span><i className="is-future" />Next 365 days</span>
          </div>
        </div>
      </section>
    </Fragment>
  );
}
