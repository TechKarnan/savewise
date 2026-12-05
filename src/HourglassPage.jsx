import React, { useEffect, useState } from 'react';

export default function HourglassPage() {
  const [elapsedSeconds, setElapsedSeconds] = useState(() => getElapsedSeconds());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setElapsedSeconds(getElapsedSeconds());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const secondsRemaining = 86_400 - elapsedSeconds;
  const collectedPercent = elapsedSeconds / 86_400 * 100;
  const remainingPercent = 100 - collectedPercent;
  const sandProgress = collectedPercent / 100;
  const remainingLabel = remainingPercent.toFixed(1);
  const collectedLabel = collectedPercent.toFixed(1);
  const upperSandHeight = 166 * (1 - sandProgress);
  const upperLabelY = 54 + 166 * sandProgress + upperSandHeight * 0.38;
  const upperLabelFontSize = getPercentLabelFontSize(
    remainingLabel,
    upperSandHeight,
    getHourglassWidthAtY(upperLabelY, true),
  );
  const lowerSandHeight = 166 * sandProgress;
  const lowerLabelY = 386 - lowerSandHeight * 0.5;
  const lowerLabelFontSize = getPercentLabelFontSize(
    collectedLabel,
    lowerSandHeight,
    getHourglassWidthAtY(lowerLabelY, false),
  );
  const formatTime = totalSeconds =>
    [Math.floor(totalSeconds / 3600), Math.floor(totalSeconds % 3600 / 60), totalSeconds % 60]
      .map(value => String(value).padStart(2, '0'))
      .join(':');

  return (
    <section
      id="hourglassPage"
      className="hourglass-page"
      aria-labelledby="hourglassTitle"
      hidden
    >
      <header className="statement-page-header">
        <div className="statement-page-top">
          <a className="statement-brand" href="?" data-page-link="dashboard">
            ✦ save<span>wise</span>
          </a>
          <span className="statement-page-tag">UPSKILL · EARN · INVEST</span>
        </div>
      </header>

      <main className="hourglass-main">
        <a className="statement-back-link" href="?" data-page-link="dashboard">
          <span aria-hidden="true">←</span> Back to savings dashboard
        </a>

        <section className="hourglass-panel">
          <div className="hourglass-copy">
            <span className="share-market-kicker">GIVE YOUR INVESTMENTS TIME</span>
            <h1 id="hourglassTitle">Your money can work while you sleep</h1>
            <p>
              With consistent investing, your savings can keep earning estimated interest
              around the clock. Let time and compounding help build tomorrow’s possibilities.
            </p>
            <div className="hourglass-day-progress">
              <div className="hourglass-day-progress-heading">
                <strong>Today’s 24-hour growth cycle</strong>
                <span>{formatTime(secondsRemaining)} left</span>
              </div>
              <div
                className="hourglass-day-track"
                role="progressbar"
                aria-label="Today's 24-hour cycle collected"
                aria-valuemin="0"
                aria-valuemax="100"
                aria-valuenow={collectedPercent.toFixed(2)}
                aria-valuetext={`${collectedPercent.toFixed(1)}% collected, ${remainingPercent.toFixed(1)}% remaining`}
              >
                <span style={{ width: `${collectedPercent}%` }} />
              </div>
              <div className="hourglass-day-stats">
                <span><strong>{collectedPercent.toFixed(1)}%</strong> collected</span>
                <span><strong>{remainingPercent.toFixed(1)}%</strong> remaining</span>
              </div>
            </div>
            <a className="hourglass-action" href="?view=shares" data-page-link="shares">
              Explore your bank growth <span aria-hidden="true">→</span>
            </a>
          </div>

          <div className="hourglass-visual-wrap">
            <span className="hourglass-glow" aria-hidden="true" />
            <svg
              className="hourglass-visual"
              viewBox="0 0 320 450"
              role="img"
              aria-label={`Sand hourglass: ${collectedPercent.toFixed(1)} percent of today's 24-hour cycle has passed`}
            >
              <defs>
                <linearGradient id="hourglass-glass" x1="0" x2="1">
                  <stop offset="0" stopColor="#d7e8df" stopOpacity=".52" />
                  <stop offset=".18" stopColor="#fff" stopOpacity=".82" />
                  <stop offset=".52" stopColor="#eef7f1" stopOpacity=".3" />
                  <stop offset=".84" stopColor="#fff" stopOpacity=".72" />
                  <stop offset="1" stopColor="#c9ded2" stopOpacity=".48" />
                </linearGradient>
                <linearGradient id="hourglass-sand" x1="0" x2="0.9" y1="0" y2="1">
                  <stop offset="0" stopColor="#f9d98a" />
                  <stop offset=".38" stopColor="#e9bd68" />
                  <stop offset=".72" stopColor="#d7a64e" />
                  <stop offset="1" stopColor="#c38a35" />
                </linearGradient>
                <clipPath id="hourglass-chamber">
                  <path d="M66 54 H254 C249 118 211 166 166 220 C211 274 249 322 254 386 H66 C71 322 109 274 154 220 C109 166 71 118 66 54Z" />
                </clipPath>
                <filter id="hourglass-shadow" x="-30%" y="-20%" width="160%" height="150%">
                  <feDropShadow dx="0" dy="12" stdDeviation="10" floodColor="#174a35" floodOpacity=".16" />
                </filter>
              </defs>

              <ellipse cx="160" cy="420" rx="96" ry="15" fill="#174a35" opacity=".09" />
              <g filter="url(#hourglass-shadow)">
                <rect x="44" y="30" width="232" height="25" rx="12" fill="#146347" />
                <rect x="44" y="385" width="232" height="25" rx="12" fill="#146347" />
                <rect x="58" y="37" width="204" height="10" rx="5" fill="#2b8a63" opacity=".72" />
                <rect x="58" y="392" width="204" height="8" rx="4" fill="#2b8a63" opacity=".72" />

                <g clipPath="url(#hourglass-chamber)">
                  <rect
                    className="hourglass-sand-top"
                    x="58"
                    y="54"
                    width="204"
                    height="166"
                    fill="url(#hourglass-sand)"
                    style={{ transform: `scaleY(${1 - sandProgress})` }}
                  />
                  <rect
                    className="hourglass-sand-bottom"
                    x="58"
                    y="220"
                    width="204"
                    height="166"
                    fill="url(#hourglass-sand)"
                    style={{ transform: `scaleY(${sandProgress})` }}
                  />
                  <circle className="hourglass-sand-grain grain-one" cx="159.4" cy="210" r="1.25" fill="#f3d28a" />
                  <circle className="hourglass-sand-grain grain-two" cx="160.7" cy="218" r="1.05" fill="#d8ae62" />
                  <circle className="hourglass-sand-grain grain-three" cx="159.1" cy="226" r="1.2" fill="#f6dda0" />
                  <circle className="hourglass-sand-grain grain-four" cx="160.9" cy="234" r="1" fill="#d3a454" />
                  <circle className="hourglass-sand-grain grain-five" cx="159.5" cy="242" r="1.2" fill="#edd08e" />
                  <circle className="hourglass-sand-grain grain-six" cx="160.6" cy="250" r="1.05" fill="#d6a957" />
                </g>

                <path
                  d="M66 54 H254 C249 118 211 166 166 220 C211 274 249 322 254 386 H66 C71 322 109 274 154 220 C109 166 71 118 66 54Z"
                  fill="url(#hourglass-glass)"
                  stroke="#b8d2c3"
                  strokeWidth="5"
                  strokeLinejoin="round"
                />
                <path d="M82 66 C87 120 119 165 151 204" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity=".8" />
                <path d="M238 70 C230 122 203 161 174 197" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".62" />
                <path d="M82 374 C89 325 118 282 148 246" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".7" />
                <text
                  className="hourglass-percent"
                  x="160"
                  y={upperLabelY}
                  textAnchor="middle"
                  style={{ fontSize: `${upperLabelFontSize}px` }}
                  opacity={upperLabelFontSize >= 8 ? 1 : 0}
                >
                  {remainingLabel}
                </text>
                <text
                  className="hourglass-percent"
                  x="160"
                  y={lowerLabelY}
                  textAnchor="middle"
                  style={{ fontSize: `${lowerLabelFontSize}px` }}
                  opacity={lowerLabelFontSize >= 8 ? 1 : 0}
                >
                  {collectedLabel}
                </text>
              </g>
            </svg>
            <span className="hourglass-caption">
              <i aria-hidden="true" />
              {collectedPercent.toFixed(1)}% of today collected
            </span>
          </div>
          <p className="hourglass-disclaimer">
            A visual reminder of time at work—not a live earnings meter. Actual interest depends on your balances, bank rates and terms.
          </p>
        </section>
      </main>
    </section>
  );
}

function getElapsedSeconds() {
  const now = new Date();
  return now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
}

function getPercentLabelFontSize(label, sandHeight, chamberWidth) {
  const availableWidth = Math.max(0, chamberWidth - 14);
  return Math.min(20, sandHeight * 0.52, availableWidth / (label.length * 0.62));
}

function getHourglassWidthAtY(y, upperChamber) {
  const curve = upperChamber
    ? { x: [66, 71, 109, 154], y: [54, 118, 166, 220] }
    : { x: [154, 109, 71, 66], y: [220, 274, 322, 386] };
  let low = 0;
  let high = 1;

  for (let iteration = 0; iteration < 20; iteration += 1) {
    const midpoint = (low + high) / 2;
    if (getBezierCoordinate(curve.y, midpoint) < y) low = midpoint;
    else high = midpoint;
  }

  const leftEdge = getBezierCoordinate(curve.x, (low + high) / 2);
  return 320 - leftEdge * 2;
}

function getBezierCoordinate(points, progress) {
  const inverse = 1 - progress;
  return inverse ** 3 * points[0]
    + 3 * inverse ** 2 * progress * points[1]
    + 3 * inverse * progress ** 2 * points[2]
    + progress ** 3 * points[3];
}
