import React from 'react';

export default function InvestmentJar() {
  return (
    <section className="investment-jar-panel" aria-labelledby="investmentJarTitle">
      <div className="investment-jar-intro">
        <span className="investment-jar-kicker">EARNINGS THAT BUY BACK YOUR TIME</span>
        <h2 id="investmentJarTitle">Buy more time...!</h2>
        <p>See how long your earnings could give you the freedom to live on your terms.</p>
      </div>

      <div className="investment-jar-visual" aria-hidden="true">
        <div className="investment-jar-neck" />
        <div className="investment-jar-glass" id="investmentJarGlass">
          <div className="investment-jar-number investment-jar-number-remaining">
            <span id="investmentJarRemaining">20 years</span>
          </div>
          <div className="investment-jar-coverage" />
          <div className="investment-jar-principal" />
          <div className="investment-jar-number investment-jar-number-principal">
            <span id="investmentJarPrincipalLabel">₹0</span>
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
          <span><i />Your total contributions</span>
          <strong id="investmentJarPrincipal">₹0</strong>
        </div>
        <div className="investment-jar-value coverage">
          <span><i />At ₹25,000/month</span>
          <strong id="investmentJarCoverage">0 years</strong>
        </div>
        <p id="investmentJarNote">
          Estimated from total contributions only; excludes interest and inflation.
        </p>
      </div>
    </section>
  );
}
