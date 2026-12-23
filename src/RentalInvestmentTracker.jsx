import React from 'react';

const RENTAL_YIELD_PERCENT = 4;

const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2
});

export default function RentalInvestmentTracker({ investmentValue = 0 }) {
  const propertyValue = Math.max(0, Number(investmentValue) || 0);
  const annualRent = propertyValue * RENTAL_YIELD_PERCENT / 100;
  const monthlyRent = annualRent / 12;

  return (
    <section
      className="share-quotes-section rental-investment-tracker"
      aria-label="Rental income snapshot"
    >
      <div className="rental-property-icon" aria-hidden="true">
        <img
          src={`${import.meta.env.BASE_URL}rental-investment-icon.jpg`}
          alt="House and rental yield growth illustration"
        />
      </div>
      <div className="rental-investment-values" aria-live="polite">
        <article className="rental-investment-metric">
          <span>Property value</span>
          <strong>{inr.format(propertyValue)}</strong>
        </article>
        <article className="rental-investment-metric">
          <span>Rental yield</span>
          <strong>{RENTAL_YIELD_PERCENT}%</strong>
        </article>
        <article className="rental-investment-metric rental-income-metric">
          <span>Estimated monthly rent</span>
          <strong>{inr.format(monthlyRent)}</strong>
        </article>
        <p className="rental-investment-note">
          Based on your Investments main-page value. Estimated annual rent = property value × {RENTAL_YIELD_PERCENT}%; monthly rent = annual rent ÷ 12.
        </p>
      </div>
    </section>
  );
}
