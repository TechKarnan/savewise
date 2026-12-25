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

function groupCompaniesBySector(companies) {
  if (!Array.isArray(companies) || companies.length === 0) {
    throw new Error('The company directory is empty or invalid.');
  }

  const groups = new Map();
  companies.forEach(company => {
    if (
      !company ||
      typeof company.sector !== 'string' ||
      typeof company.name !== 'string' ||
      typeof company.description !== 'string' ||
      typeof company.employeeSize !== 'string' ||
      typeof company.linkedinUrl !== 'string' ||
      !/^https:\/\/(?:www|in)\.linkedin\.com\/(?:company\/|search\/results\/companies\/)/.test(company.linkedinUrl) ||
      !['profile', 'search'].includes(company.linkedinLinkType)
    ) {
      throw new Error('The company directory contains an invalid record.');
    }

    const sectorCompanies = groups.get(company.sector) ?? [];
    sectorCompanies.push(company);
    groups.set(company.sector, sectorCompanies);
  });

  return Array.from(groups, ([sector, sectorCompanies]) => ({
    sector,
    companies: sectorCompanies
  }));
}

export default function TechIndustryPage({ active }) {
  const [companySectors, setCompanySectors] = React.useState(null);
  const [companyDirectoryLoading, setCompanyDirectoryLoading] = React.useState(false);
  const [companyDirectoryError, setCompanyDirectoryError] = React.useState('');
  const [companyDirectoryRetry, setCompanyDirectoryRetry] = React.useState(0);

  React.useEffect(() => {
    if (!active || companySectors !== null) return undefined;

    let cancelled = false;
    setCompanyDirectoryLoading(true);
    setCompanyDirectoryError('');

    import('./bengaluruCompanies.json')
      .then(({ default: companies }) => {
        if (!cancelled) setCompanySectors(groupCompaniesBySector(companies));
      })
      .catch(error => {
        if (cancelled) return;
        console.error('Failed to load the product-company directory:', error);
        setCompanyDirectoryError('The company directory could not be loaded.');
      })
      .finally(() => {
        if (!cancelled) setCompanyDirectoryLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [active, companySectors, companyDirectoryRetry]);

  const companyCount = companySectors?.reduce(
    (total, group) => total + group.companies.length,
    0
  ) ?? 0;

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
            <div className="company-sector-distribution-heading daily-tech-company-directory-heading">
              <div>
                <h2 id="dailyTechCompanyDirectoryTitle">Product-based companies</h2>
                <p>Company descriptions and employee sizes from the supplied CSV.</p>
              </div>
              {companySectors && (
                <span className="company-sector-category-value">
                  {companyCount} companies
                </span>
              )}
            </div>

            {companyDirectoryLoading && (
              <p className="daily-tech-company-state" role="status">
                Loading companies…
              </p>
            )}
            {companyDirectoryError && (
              <div className="daily-tech-company-error" role="alert">
                <span>{companyDirectoryError}</span>
                <button
                  type="button"
                  onClick={() => setCompanyDirectoryRetry(retry => retry + 1)}
                >
                  Retry
                </button>
              </div>
            )}
            {companySectors && (
              <div className="company-sector-distribution-categories">
                {companySectors.map(group => (
                  <details className="company-sector-category" key={group.sector}>
                    <summary className="company-sector-category-summary">
                      <svg
                        className="company-sector-distribution-icon"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#16875f"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M3 21h18M5 21V6l7-3 7 3v15M9 9h.01M15 9h.01M9 13h.01M15 13h.01M10 21v-4h4v4" />
                      </svg>
                      <strong className="company-sector-category-title">{group.sector}</strong>
                      <span className="company-sector-category-value">
                        {group.companies.length} companies
                      </span>
                    </summary>
                    <ul className="company-sector-example-list daily-tech-company-list">
                      {group.companies.map(company => (
                        <li className="company-sector-example" key={company.name}>
                          <p className="company-sector-example-copy">
                            <strong>{company.name}</strong> — {company.description || 'Description not provided in the CSV.'}
                          </p>
                          <div className="daily-tech-company-meta">
                            <span className="daily-tech-company-size">
                              Employee size: <strong>{company.employeeSize}</strong>
                            </span>
                            <a
                              className="daily-tech-company-link"
                              href={company.linkedinUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`${company.linkedinLinkType === 'profile' ? 'Open' : 'Search LinkedIn for'} ${company.name}`}
                            >
                              {company.linkedinLinkType === 'profile' ? 'LinkedIn profile' : 'Search LinkedIn'}
                              <span aria-hidden="true">↗</span>
                            </a>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </details>
                ))}
              </div>
            )}
          </section>
        </section>
      </main>
    </section>
  );
}
