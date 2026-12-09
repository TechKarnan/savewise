import React, { useState } from 'react';
import { cloudMarket, surveyCategories, surveyLeaderboards } from './technologySurveyData.js';

const numberFormat = new Intl.NumberFormat('en-US');

function SurveyLeaderboard({ data, categoryId }) {
  const leadingTechnology = data.items[0];
  const formatPercentage = percentage =>
    percentage.toLocaleString('en-US', { maximumFractionDigits: 1 });

  return (
    <section className="tech-survey-board" aria-labelledby={`${categoryId}-${data.year}-${data.title.replaceAll(' ', '-')}`}>
      <div className="tech-survey-board-heading">
        <div>
          <h3 id={`${categoryId}-${data.year}-${data.title.replaceAll(' ', '-')}`}>{data.title}</h3>
          <p>{data.question}</p>
        </div>
        <a href={data.source} target="_blank" rel="noreferrer">Source · {data.year} ↗</a>
      </div>
      <div className="tech-survey-highlight">
        <span className="tech-survey-highlight-icon" aria-hidden="true">✦</span>
        <div>
          <span className="tech-survey-highlight-label">A popular place to start</span>
          <strong>{leadingTechnology.name}</strong>
          <small>{formatPercentage(leadingTechnology.pct)}% of respondents reported using it</small>
        </div>
        <strong className="tech-survey-highlight-value">{formatPercentage(leadingTechnology.pct)}<span>%</span></strong>
      </div>

      <div className="tech-adoption-chart" role="group" aria-label={`${data.year} survey usage chart`}>
        <div className="tech-chart-axis" aria-hidden="true">
          <span>Share of respondents</span>
          <div className="tech-chart-axis-plot">
            <div className="tech-chart-axis-ticks">
              <span>0%</span><span>25%</span><span>50%</span><span>75%</span><span>100%</span>
            </div>
          </div>
          <span />
        </div>
        {data.items.map((item, index) => (
          <div className="tech-chart-row" key={item.name}>
            <div className="tech-chart-label">
              <strong>{item.name}</strong>
              <span>{item.count === undefined ? 'Survey result' : `${numberFormat.format(item.count)} people`}</span>
            </div>
            <div className="tech-chart-plot">
              <div className="tech-chart-track">
                <span
                  className={`tech-chart-bar${index === 0 ? ' is-leading' : ''}`}
                  style={{ width: `${item.pct}%` }}
                />
              </div>
              <strong className="tech-chart-value">{formatPercentage(item.pct)}%</strong>
            </div>
          </div>
        ))}
      </div>
      <p className="tech-chart-footnote">
        {data.respondents
          ? `Survey sample: ${numberFormat.format(data.respondents)} people. People could select multiple technologies, so percentages do not add up to 100%.`
          : 'Latest survey category available is 2025. People could select multiple technologies, so percentages do not add up to 100%.'}
      </p>
    </section>
  );
}

export default function TechIndustryPage({ active }) {
  const [selectedCategory, setSelectedCategory] = useState('frontend-backend');
  const selectedGroups = surveyLeaderboards[selectedCategory];
  const categoryLabel = surveyCategories.find(category => category.id === selectedCategory)?.label;

  return (
    <section id="techPulsePage" className="tech-pulse-page" aria-labelledby="techPulseTitle" hidden={!active}>
      <header className="statement-page-header">
        <div className="statement-page-top">
          <a className="statement-brand" href="?" data-page-link="dashboard">✦ save<span>wise</span></a>
          <span className="statement-page-tag">GLOBAL TECHNOLOGY INTELLIGENCE</span>
        </div>
      </header>

      <main className="tech-pulse-main">
        <a className="statement-back-link" href="?" data-page-link="dashboard">
          <span aria-hidden="true">←</span> Back to savings dashboard
        </a>

        <section className="tech-explorer" aria-labelledby="techPulseTitle">
          <div className="tech-explorer-heading">
            <div>
              <span className="tech-pulse-kicker">STACK OVERFLOW DEVELOPER SURVEY</span>
              <h1 id="techPulseTitle">Find your next thing to learn</h1>
              <p>See what developers use, then pick a skill that sparks your curiosity.</p>
            </div>
            <a href="https://survey.stackoverflow.co/2026/technology/" target="_blank" rel="noreferrer">
              Official 2026 survey ↗
            </a>
          </div>

          <div className="tech-category-tabs" role="tablist" aria-label="Technology categories">
            {surveyCategories.map(category => (
              <button
                type="button"
                role="tab"
                id={`tech-tab-${category.id}`}
                aria-selected={selectedCategory === category.id}
                aria-controls="techCategoryPanel"
                className={selectedCategory === category.id ? 'active' : ''}
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
              >
                <span aria-hidden="true">{category.icon}</span>{category.label}
              </button>
            ))}
          </div>

          <div id="techCategoryPanel" role="tabpanel" aria-labelledby={`tech-tab-${selectedCategory}`}>
            <div className="tech-live-status">
              <span className="tech-status-dot loaded" />
              Official survey data · {categoryLabel} · updated annually
              <a href="https://survey.stackoverflow.co/2026/technology/" target="_blank" rel="noreferrer">
                View methodology
              </a>
            </div>

            <aside className="tech-update-reminder" role="note" aria-label="Annual data update reminder">
              <span className="tech-update-reminder-icon" aria-hidden="true">↻</span>
              <p>
                <strong>Annual data update reminder</strong>
                These are saved survey figures and can change with each report. Check for the 2027
                Developer Survey results when published, then update this snapshot. A release date
                hasn’t been announced, and this page does not sync automatically.
              </p>
              <a href="https://survey.stackoverflow.co/" target="_blank" rel="noreferrer">
                Check survey ↗
              </a>
            </aside>

            {selectedGroups.map(data => (
              <SurveyLeaderboard
                data={data}
                categoryId={selectedCategory}
                key={`${data.year}-${data.title}`}
              />
            ))}

            {selectedCategory === 'cloud' && (
              <section className="tech-market-panel" aria-labelledby="cloudMarketTitle">
                <div className="tech-market-header">
                  <div>
                    <span className="tech-pulse-kicker">GLOBAL MARKET SNAPSHOT · Q3 2026</span>
                    <h3 id="cloudMarketTitle">Cloud infrastructure services</h3>
                  </div>
                  <a
                    href="https://www.srgresearch.com/articles/cloud-market-growth-rate-surges-to-well-over-50-per-year-q3-revenues-reach-168-billion"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Source: Synergy Research ↗
                  </a>
                </div>
                <div
                  className="tech-revenue-chart"
                  role="img"
                  aria-label="Cloud infrastructure services revenue: 167.7 billion US dollars in Q3 2026, 55 percent year-over-year growth, 558 billion US dollars trailing twelve months"
                >
                  <div className="tech-revenue-bar">
                    <span>Quarterly revenue · Q3 2026</span><strong>$167.7B</strong><i style={{ width: '30%' }} />
                  </div>
                  <div className="tech-revenue-bar growth">
                    <span>Year-over-year growth</span><strong>55%</strong><i style={{ width: '55%' }} />
                  </div>
                  <div className="tech-revenue-bar trailing">
                    <span>Trailing 12-month revenue</span><strong>$558B</strong><i style={{ width: '100%' }} />
                  </div>
                </div>
                <p className="tech-market-footnote">Revenue bars are scaled to $558B; growth is scaled to 100%.</p>
                <div className="tech-share-title">
                  <strong>Provider share of the global market</strong>
                  <span>Q3 2026 · market share, not developer adoption</span>
                </div>
                <div
                  className="tech-share-bar"
                  role="img"
                  aria-label="Cloud market share: AWS 26%, Microsoft Azure 19%, Google Cloud 16%, other providers 39%"
                >
                  {cloudMarket.map(provider => (
                    <span
                      key={provider.name}
                      style={{ width: `${provider.share}%`, background: provider.color }}
                      title={`${provider.name}: ${provider.share}%`}
                    />
                  ))}
                </div>
                <div className="tech-share-legend">
                  {cloudMarket.map(provider => (
                    <span key={provider.name}>
                      <i style={{ background: provider.color }} />{provider.name}<strong>{provider.share}%</strong>
                    </span>
                  ))}
                </div>
                <p className="tech-market-footnote">
                  This market includes IaaS, PaaS, and hosted private cloud services. Provider shares measure
                  suppliers’ portions of this market; this is separate from survey respondents’ cloud usage.
                </p>
              </section>
            )}

            {selectedCategory === 'ai' && (
              <section className="tech-market-panel tech-ai-market" aria-labelledby="aiMarketTitle">
                <div className="tech-market-header">
                  <div>
                    <span className="tech-pulse-kicker">AI INFRASTRUCTURE · Q3 2026</span>
                    <h3 id="aiMarketTitle">AI is reshaping cloud demand</h3>
                  </div>
                  <a
                    href="https://www.srgresearch.com/articles/cloud-market-growth-rate-surges-to-well-over-50-per-year-q3-revenues-reach-168-billion"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Source: Synergy Research ↗
                  </a>
                </div>
                <div className="tech-ai-callout">
                  <span>About 1 in 3 dollars spent on cloud computing goes to AI-related services.</span>
                  <div className="tech-ai-chart-track"><i /></div>
                  <strong>≈⅓</strong>
                </div>
                <p className="tech-market-footnote">
                  An estimate of spending on AI-related cloud services, not total AI-industry revenue.
                </p>
              </section>
            )}

            <aside className="tech-data-note">
              <strong>About these numbers</strong>
              <p>
                Percentages show the share of survey respondents who reported using each technology—not
                market share or revenue. The 2026 survey does not provide separate framework adoption results,
                so the latest available web-framework comparison is from 2025. These annual survey results
                update when a new survey is released, not in real time.
              </p>
              <div>
                <a href="https://survey.stackoverflow.co/2026/technology/" target="_blank" rel="noreferrer">2026 survey ↗</a>
                <a href="https://survey.stackoverflow.co/2025/technology" target="_blank" rel="noreferrer">2025 survey ↗</a>
              </div>
            </aside>
          </div>
        </section>
      </main>
    </section>
  );
}
