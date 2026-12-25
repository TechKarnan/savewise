import React from 'react';

const categories = [
  { id: 'java', label: 'Java', icon: 'JAVA', tag: 'java' },
  { id: 'springboot', label: 'Spring Boot', icon: '🍃', tag: 'spring boot' },
  { id: 'react', label: 'React', icon: '⚛', tag: 'react' },
  { id: 'angular', label: 'Angular', icon: '△', tag: 'angular' },
  { id: 'aws', label: 'AWS', icon: '☁', tag: 'aws' },
  { id: 'docker', label: 'Docker', icon: '▣', tag: 'docker' },
  { id: 'kubernetes', label: 'Kubernetes', icon: '⎈', tag: 'kubernetes' },
  { id: 'python', label: 'Python', icon: '⌘', tag: 'python' },
  { id: 'ai', label: 'AI', icon: '✳', tag: 'AI concepts' },
  { id: 'systemdesign', label: 'System Design', icon: '⌬', tag: 'system design' },
  { id: 'javadsa', label: 'Java DSA', icon: 'DSA', tag: 'java dsa' },
  { id: 'javaproblemsolving', label: 'Java Problem Solving', icon: 'JAVA', tag: 'java problem solving' },
  { id: 'corefinance', label: 'Core Finance', icon: '₹', href: 'https://www.khanacademy.org/economics-finance-domain/core-finance', externalLabel: 'Khan Academy' },
  { id: 'banking', label: 'Banking', icon: '🏦', href: 'https://www.idfcfirstacademy.com/', externalLabel: 'IDFC FIRST Academy' }
];

export default function TechIndustryPage({ active }) {
  return (
    <section id="techPulsePage" className="tech-pulse-page" aria-labelledby="techPulseTitle" hidden={!active}>
      <header className="statement-page-header">
        <div className="statement-page-top">
          <a className="statement-brand" href="?" data-page-link="dashboard">✦ save<span>wise</span></a>
          <span className="statement-page-tag">YOUR DAILY TECH BREAK</span>
        </div>
      </header>

      <main className="tech-pulse-main">
        <a className="statement-back-link" href="?" data-page-link="dashboard">
          <span aria-hidden="true">←</span> Back to savings dashboard
        </a>

        <section className="daily-tech-page" aria-labelledby="techPulseTitle">
          <div className="daily-tech-heading">
            <div className="daily-tech-heading-copy">
              <h1 id="techPulseTitle">Explore technology</h1>
              <p>Choose a topic and open fresh articles on DEV Community.</p>
            </div>
          </div>

          <div className="daily-tech-topic-grid" aria-label="Technology topics">
            {categories.map(category => {
              const isExternalCourse = Boolean(category.href);
              const href = category.href ||
                `https://dev.to/search?utf8=%E2%9C%93&q=${encodeURIComponent(category.tag).replace(/%20/g, '+')}+`;
              return (
                <a
                  className="daily-tech-topic-card"
                  key={category.id}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={isExternalCourse
                    ? `Open ${category.label} on ${category.externalLabel}`
                    : `Search DEV Community for ${category.tag}`}
                >
                  <span className={`daily-tech-topic-icon${category.id === 'java' || category.id === 'javadsa' || category.id === 'javaproblemsolving' ? ' java-topic-icon' : ''}`} aria-hidden="true">{category.icon}</span>
                  <span className="daily-tech-topic-label">{category.label}</span>
                  <span className="daily-tech-topic-arrow" aria-hidden="true">↗</span>
                </a>
              );
            })}
          </div>

          <section
            className="company-sector-distribution-card daily-tech-company-directory"
            aria-labelledby="dailyTechCompanyDirectoryTitle"
          >
            <div className="daily-tech-company-card">
              <span className="daily-tech-company-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14.5 4.2c2-1.1 3.9-1.4 5.3-1.5-.1 1.5-.4 3.3-1.5 5.3l-7.1 7.1-3.8-3.8 7.1-7.1Z" />
                  <circle cx="16.2" cy="7.7" r="1.2" />
                  <path d="m11.3 12.7-3.5.2-3 3 5 .8m4-1.8-.2 3.5-3 3-.8-5" />
                  <path d="M4 5.5v3M2.5 7h3M19.5 15v4M17.5 17h4" />
                </svg>
              </span>
              <div className="daily-tech-company-copy">
                <span className="daily-tech-company-eyebrow">Build your next chapter</span>
                <h2 id="dailyTechCompanyDirectoryTitle">Explore product-based companies</h2>
                <p>Discover Bengaluru teams, what they build, and where your skills can take you next.</p>
              </div>
              <div className="daily-tech-company-actions">
                <a
                  className="daily-tech-company-directory-link"
                  href="https://www.productbased.in/companies/city/bangalore"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Bengaluru company profiles <span aria-hidden="true">↗</span>
                </a>
                <a
                  className="daily-tech-company-directory-link daily-tech-company-directory-link-secondary"
                  href="https://www.productbased.in/companies"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  All product companies <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
          </section>
        </section>
      </main>
    </section>
  );
}
