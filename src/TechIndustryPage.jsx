import React from 'react';

const categories = [
  { id: 'java', label: 'Java', icon: 'JAVA' },
  { id: 'springboot', label: 'Spring Boot', icon: '🍃' },
  { id: 'react', label: 'React', icon: '⚛' },
  { id: 'angular', label: 'Angular', icon: '△' },
  { id: 'aws', label: 'AWS', icon: '☁' },
  { id: 'docker', label: 'Docker', icon: '▣' },
  { id: 'kubernetes', label: 'Kubernetes', icon: '⎈' },
  { id: 'python', label: 'Python', icon: '⌘' },
  { id: 'ai', label: 'AI', icon: '✳' },
  { id: 'ethicalhacking', label: 'Ethical Hacking Labs', icon: '🛡️', contentType: 'ethical-hacking-labs' },
  { id: 'systemdesign', label: 'System Design', icon: '⌬' },
  { id: 'javadsa', label: 'Java DSA', icon: 'DSA' },
  { id: 'javaproblemsolving', label: 'Java Problem Solving', icon: 'JAVA' },
  { id: 'banking', label: 'Banking', icon: '🏦', contentType: 'learning-concepts' },
  {
    id: 'chatgpt',
    label: 'ChatGPT',
    iconUrl: `${import.meta.env.BASE_URL}ai-logos/chatgpt.svg`,
    providerUrl: 'https://chatgpt.com/'
  },
  {
    id: 'gemini',
    label: 'Gemini',
    iconUrl: `${import.meta.env.BASE_URL}ai-logos/gemini.png`,
    providerUrl: 'https://gemini.google.com/app'
  },
  {
    id: 'claude',
    label: 'Claude',
    iconUrl: `${import.meta.env.BASE_URL}ai-logos/claude.svg`,
    providerUrl: 'https://claude.ai/new'
  }
];

function createAiModeUrl(category) {
  const variationId = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  const request = category.contentType === 'learning-concepts'
    ? 'Teach me 10 useful banking concepts, from foundational to more advanced. Explain each in clear, simple language and include a practical example. Focus on how banking works, such as deposits, lending, interest, payments, reserves, credit creation, and risk. Do not include news or interview questions.'
    : category.contentType === 'ethical-hacking-labs'
      ? 'Create exactly 10 fresh, distinct, hands-on ethical hacking lab exercises, not conceptual explanations or interview questions. For each, provide a safe training target, objective, tools, numbered practice steps, what to observe, and a defensive fix. Use only isolated, intentionally vulnerable local labs such as OWASP Juice Shop or WebGoat, or systems the learner explicitly owns and is authorized to test. Include varied practical areas such as setting up a lab, mapping lab services, inspecting web traffic, checking security headers, testing authentication and access controls with test accounts, validating input handling, reviewing TLS settings, and analyzing security logs. Keep every activity within the lab; do not target public systems or include stealth, persistence, credential theft, malware, or evasion.'
      : `Give me exactly 10 frequently asked interview questions about ${category.label} that are commonly asked at product-based companies. Include a mix of fundamentals, practical scenarios, problem-solving, and advanced concepts where relevant. Questions only; do not include answers. Avoid repeating questions from earlier in this conversation if available.`;
  const prompt = [
    request,
    'Make this a new, varied set rather than a generic repeated list.',
    `Variation ID: ${variationId}`
  ].join(' ');
  const url = new URL('https://www.google.com/search');
  url.searchParams.set('udm', '50');
  url.searchParams.set('q', prompt);
  return url.toString();
}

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
              <p>Choose a topic for product-company interview questions or explore concepts in Google AI Mode.</p>
            </div>
          </div>

          <div className="daily-tech-topic-grid" aria-label="Technology topics">
            {categories.map(category => (
              <a
                className="daily-tech-topic-card"
                key={category.id}
                href={category.providerUrl ?? createAiModeUrl(category)}
                target="_blank"
                rel="noreferrer"
                onClick={event => {
                  if (!category.providerUrl) {
                    event.currentTarget.href = createAiModeUrl(category);
                  }
                }}
                aria-label={category.providerUrl
                  ? `Open ${category.label}`
                  : category.contentType === 'learning-concepts'
                    ? 'Ask Google AI Mode to teach 10 banking concepts'
                    : category.contentType === 'ethical-hacking-labs'
                        ? 'Ask Google AI Mode for 10 hands-on ethical hacking lab exercises'
                      : `Ask Google AI Mode for 10 frequently asked ${category.label} interview questions at product-based companies`}
              >
                <span
                  className={`daily-tech-topic-icon${category.iconUrl
                    ? ` daily-tech-ai-logo-icon daily-tech-ai-logo-icon--${category.id}`
                    : category.id === 'java' || category.id === 'javadsa' || category.id === 'javaproblemsolving'
                      ? ' java-topic-icon'
                      : ''}`}
                  aria-hidden="true"
                >
                  {category.iconUrl
                    ? <img className="daily-tech-ai-logo" src={category.iconUrl} alt="" />
                    : category.icon}
                </span>
                <span className="daily-tech-topic-label">{category.label}</span>
                <span className="daily-tech-topic-arrow" aria-hidden="true">↗</span>
              </a>
            ))}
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
