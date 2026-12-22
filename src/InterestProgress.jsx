import React from 'react';

function ProgressIcon({ type }) {
  if (type === 'sun') {
    return (
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="7" fill="#efbb43" />
        <path
          d="M32 10v9m0 26v9M10 32h9m26 0h9M16.5 16.5l6.4 6.4m18.2 18.2 6.4 6.4m0-31-6.4 6.4m-18.2 18.2-6.4 6.4"
          fill="none"
          stroke="#398b5e"
          strokeLinecap="round"
          strokeWidth="3"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <path d="M32 53V31m-1 13H21" fill="none" stroke="#24784e" strokeLinecap="round" strokeWidth="3" />
      <path d="M31 35c-12 0-17-7-17-18 10 0 18 5 19 16" fill="#91c995" stroke="#24784e" strokeLinejoin="round" strokeWidth="2.5" />
      <path d="M32 30c0-12 7-18 19-18 0 11-5 19-19 21" fill="#72b982" stroke="#24784e" strokeLinejoin="round" strokeWidth="2.5" />
      <path d="M23 53h18" fill="none" stroke="#24784e" strokeLinecap="round" strokeWidth="3" />
    </svg>
  );
}

function InterestProgressCard({
  title,
  valueId,
  barId,
  detailId,
  description,
  icon,
  forecast
}) {
  return (
    <article className={`interest-progress-card${forecast ? ' has-forecast' : ''}`}>
      <div
        className="interest-progress-ring"
        role="progressbar"
        id={barId}
        aria-label={title}
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow="0"
        aria-valuetext="0% elapsed"
      >
        <span className="interest-progress-ring-inner">
          <ProgressIcon type={icon} />
        </span>
      </div>
      <div className="interest-progress-copy">
        <h3>{title}</h3>
        <strong className="interest-progress-value" id={valueId}>₹0</strong>
        <p className="interest-progress-detail" id={detailId}>{description}</p>
        {forecast && (
          <div className="interest-progress-forecast">
            <span>Estimated total this month</span>
            <strong id="monthlyInterestForecastValue">₹0</strong>
            <small id="monthlyInterestForecastDetail">
              Projected for all days of this month.
            </small>
          </div>
        )}
      </div>
    </article>
  );
}

export default function InterestProgress() {
  return (
    <section className="panel interest-progress" aria-labelledby="interestProgressTitle">
      <div className="interest-progress-heading-row">
        <div className="interest-progress-heading">
          <span>DAILY FUNDS MOMENT</span>
          <h2 id="interestProgressTitle">Funds &amp; monthly progress</h2>
          <p>Track today’s funds and your progress through the month.</p>
        </div>
        <div
          className="interest-progress-processing-fee"
          role="group"
          aria-label="Processing fee equal to 10% of total monthly funds"
          aria-live="polite"
        >
          <div className="interest-progress-processing-fee-copy">
            <span>Processing fee</span>
            <small>10% of this month’s total</small>
          </div>
          <strong id="monthlyProcessingFeeValue">₹0.00</strong>
        </div>
      </div>

      <div className="interest-progress-grid">
        <InterestProgressCard
          title="Today’s funds"
          valueId="todayInterestValue"
          barId="todayInterestBar"
          detailId="todayInterestDetail"
          description="Progress through today."
          icon="sun"
        />
        <InterestProgressCard
          title="Funds this month"
          valueId="cumulativeInterestValue"
          barId="cumulativeInterestBar"
          detailId="cumulativeInterestDetail"
          description="Progress through this month."
          icon="plant"
          forecast
        />
      </div>
      <p className="interest-progress-note" id="interestProgressNote">
        Estimated funds use your current savings inputs. Actual returns may differ.
      </p>
    </section>
  );
}
