import React, { Fragment } from 'react';

export default function InvestmentJar() {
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
            <div className="investment-jar-coverage" />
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

      <section className="month-progress-jar-panel" aria-labelledby="monthProgressJarTitle">
        <div className="month-progress-jar-copy">
          <span className="investment-jar-kicker">A LITTLE PROGRESS, EVERY DAY</span>
          <h2 id="monthProgressJarTitle">This month’s progress</h2>
          <p>Watch the month fill up, one day at a time.</p>
        </div>
        <div className="month-progress-jar-visual" aria-hidden="true">
          <div className="investment-jar-neck" />
          <div
            className="investment-jar-glass month-progress-jar-glass"
            id="monthProgressJarGlass"
          >
            <div className="month-progress-jar-liquid" />
            <span className="investment-jar-shine" />
          </div>
          <div className="investment-jar-base" />
        </div>
      </section>
    </Fragment>
  );
}
