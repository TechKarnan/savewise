import React, { Fragment, useEffect, useState } from 'react';

export default function InvestmentJar() {
  const [today, setToday] = useState(() => new Date());
  const [coveredThrough, setCoveredThrough] = useState(1);
  const year = today.getFullYear();
  const month = today.getMonth();
  const day = today.getDate();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthLabel = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' }).format(today);
  const monthDays = Array.from({ length: daysInMonth }, (_, index) => index + 1);

  useEffect(() => {
    const updateToday = () => setToday(new Date());
    const intervalId = window.setInterval(updateToday, 60_000);
    return () => window.clearInterval(intervalId);
  }, []);

  useEffect(() => {
    setCoveredThrough(1);
    const intervalId = window.setInterval(() => {
      setCoveredThrough(current => {
        if (current >= day) return 1;
        return current + 1;
      });
    }, 2000);
    return () => window.clearInterval(intervalId);
  }, [day, year, month]);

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
          <span className="investment-jar-kicker">DAILY CONSISTENCY</span>
          <h2 id="monthProgressPlantTitle">This month’s progress</h2>
          <p><strong>{day} of {daysInMonth} days</strong> covered for {monthLabel}.</p>
        </div>
        <div className="month-streak-visual">
          <div className="month-streak-month" aria-hidden="true">
            {today.toLocaleDateString('en', { month: 'short' })}
          </div>
          <div
            className="month-streak-grid"
            role="img"
            aria-label={`${day} of ${daysInMonth} days covered in ${monthLabel}`}
          >
            {monthDays.map(date => (
              <span
                className={[
                  'month-streak-day',
                  date <= coveredThrough && date <= day ? 'is-covered' : '',
                  date === day ? 'is-current' : '',
                  date > coveredThrough || date > day ? 'is-future' : ''
                ].filter(Boolean).join(' ')}
                key={date}
                title={`${monthLabel} ${date}${date === day ? ' · Today' : date < day ? ' · Covered' : ' · Upcoming'}`}
              />
            ))}
          </div>
          <div className="month-streak-legend" aria-hidden="true">
            <span>Less</span>
            <i /><i /><i /><i />
            <span>More</span>
          </div>
        </div>
      </section>
    </Fragment>
  );
}
