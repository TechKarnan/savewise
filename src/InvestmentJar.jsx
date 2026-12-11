import React from 'react';

export default function InvestmentJar() {
  return (
    <section className="investment-jar-panel" aria-labelledby="investmentJarTitle">
      <div className="investment-jar-intro">
        <span className="investment-jar-kicker">10% OF TOTAL CONTRIBUTIONS</span>
        <h2 id="investmentJarTitle">Buy more time...!</h2>
        <p>See how long 10% could cover life at ₹25,000 per month.</p>
      </div>

      <div className="investment-jar-visual" aria-hidden="true">
        <div className="investment-jar-neck" />
        <div className="investment-jar-glass" id="investmentJarGlass">
          <div className="investment-jar-remaining" />
          <div className="investment-jar-coverage" />
          <div className="investment-jar-number investment-jar-number-remaining">
            <span id="investmentJarRemaining">10 years</span>
          </div>
          <div className="investment-jar-number investment-jar-number-coverage">
            <span id="investmentJarCoverageLabel">0 years</span>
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
          <span><i />At ₹25,000/month</span>
          <strong id="investmentJarCoverage">0 years</strong>
        </div>
        <p id="investmentJarNote">
          Estimate uses 10% of total contributions as a one-time amount; excludes growth, inflation and taxes.
        </p>
      </div>
    </section>
  );
}
