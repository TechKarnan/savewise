import React, { useEffect, useState } from 'react';

const categories = [
  { id: 'java', label: 'Java', icon: '☕', tag: 'java' },
  { id: 'springboot', label: 'Spring Boot', icon: '🍃', tag: 'springboot' },
  { id: 'react', label: 'React', icon: '⚛', tag: 'react' },
  { id: 'angular', label: 'Angular', icon: '△', tag: 'angular' },
  { id: 'aws', label: 'AWS', icon: '☁', tag: 'aws' },
  { id: 'docker', label: 'Docker', icon: '▣', tag: 'docker' },
  { id: 'kubernetes', label: 'Kubernetes', icon: '⎈', tag: 'kubernetes' },
  { id: 'python', label: 'Python', icon: '⌘', tag: 'python' },
  { id: 'ai', label: 'AI', icon: '✳', tag: 'ai' }
];

const freshArticleWindow = 24 * 60 * 60 * 1000;

function getArticleUrl(url) {
  try {
    const parsedUrl = new URL(url);
    return parsedUrl.protocol === 'https:' && parsedUrl.hostname === 'dev.to'
      ? parsedUrl.href
      : null;
  } catch {
    return null;
  }
}

function TechArticleCard({ article, featured = false }) {
  return (
    <article className={`daily-tech-card${featured ? ' is-featured' : ''}`}>
      <div className="daily-tech-card-topline">
        <span>{featured ? 'TODAY’S FEATURED READ' : 'PICKED FOR YOU'}</span>
        <span>{article.reading_time_minutes || 5} min read</span>
      </div>
      <h2>{article.title}</h2>
      <p className="daily-tech-description">
        {article.description || 'Open this community post to explore the topic and examples.'}
      </p>
      {article.tag_list.length > 0 && (
        <div className="daily-tech-tags" aria-label="Article topics">
          {article.tag_list.slice(0, 3).map(tag => <span key={tag}>#{tag}</span>)}
        </div>
      )}
      <div className="daily-tech-card-footer">
        <span>
          {article.user?.name ? `By ${article.user.name}` : 'DEV community'}
          {article.published_at && ` · ${new Intl.DateTimeFormat('en', {
            month: 'short',
            day: 'numeric'
          }).format(new Date(article.published_at))}`}
        </span>
        <a href={article.url} target="_blank" rel="noreferrer">
          Read article <span aria-hidden="true">↗</span>
        </a>
      </div>
    </article>
  );
}

export default function TechIndustryPage({ active }) {
  const [selectedCategory, setSelectedCategory] = useState(categories[0].id);
  const [articles, setArticles] = useState([]);
  const [status, setStatus] = useState('idle');
  const [retry, setRetry] = useState(0);
  const [today, setToday] = useState(() => new Date());
  const selectedTopic = categories.find(category => category.id === selectedCategory);
  const todayKey = `${today.getFullYear()}-${today.getMonth()}-${today.getDate()}`;
  const todayLabel = new Intl.DateTimeFormat('en', {
    weekday: 'long',
    month: 'long',
    day: 'numeric'
  }).format(today);

  useEffect(() => {
    if (!active) return undefined;

    const updateDate = () => setToday(new Date());
    updateDate();
    const intervalId = window.setInterval(updateDate, 60_000);
    return () => window.clearInterval(intervalId);
  }, [active]);

  useEffect(() => {
    if (!active) return undefined;

    const controller = new AbortController();
    async function loadArticles() {
      setStatus('loading');
      setArticles([]);

      try {
        const query = new URLSearchParams({
          tag: selectedTopic.tag,
          top: '1',
          per_page: '30'
        });
        const response = await fetch(`https://dev.to/api/articles?${query}`, {
          cache: 'no-store',
          signal: controller.signal,
          headers: { Accept: 'application/vnd.forem.api-v1+json' }
        });
        if (!response.ok) {
          throw new Error(`DEV returned ${response.status} for ${selectedTopic.tag}`);
        }

        const result = await response.json();
        if (!Array.isArray(result)) {
          throw new Error('DEV returned an unexpected response');
        }

        const now = Date.now();
        const articlesById = new Map();
        result.forEach(article => {
          const publishedAt = Date.parse(article.published_at);
          const age = now - publishedAt;
          const articleTags = Array.isArray(article.tag_list) ? article.tag_list : [];
          const matchesTopic = articleTags.includes(selectedTopic.tag);
          const safeUrl = getArticleUrl(article.url);
          if (
            article.id &&
            article.title &&
            safeUrl &&
            matchesTopic &&
            Number.isFinite(publishedAt) &&
            age >= 0 &&
            age <= freshArticleWindow
          ) {
            articlesById.set(article.id, {
              ...article,
              url: safeUrl,
              tag_list: articleTags
            });
          }
        });

        const validArticles = [...articlesById.values()]
          .sort((a, b) => Date.parse(b.published_at) - Date.parse(a.published_at))
          .slice(0, 6);

        setArticles(validArticles);
        setStatus(validArticles.length ? 'loaded' : 'empty');
      } catch (error) {
        if (error.name === 'AbortError') return;
        console.error('Unable to load daily technology articles:', error);
        setStatus('error');
      }
    }

    loadArticles();
    return () => controller.abort();
  }, [active, selectedTopic.tags, retry, todayKey]);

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
              <span className="tech-pulse-kicker">A LITTLE LEARNING, EVERY DAY</span>
              <h1 id="techPulseTitle">Explore technology</h1>
              <p>Fresh reads on Java, Spring Boot, React, Angular, AWS, Docker, Kubernetes, Python, and AI.</p>
            </div>
            <div className="daily-tech-date">
              <span aria-hidden="true">✦</span>
              <div><small>TODAY</small><strong>{todayLabel}</strong></div>
            </div>
          </div>

          <div className="daily-tech-prompt">
            <span className="daily-tech-prompt-icon" aria-hidden="true">☕</span>
            <p><strong>Your 10-minute tech break</strong> Read a short intro, notice one new idea, and try explaining it in your own words.</p>
          </div>

          <div className="daily-tech-categories" role="tablist" aria-label="Choose a technology topic">
            {categories.map(category => (
              <button
                type="button"
                role="tab"
                id={`daily-tech-tab-${category.id}`}
                aria-selected={selectedCategory === category.id}
                aria-controls="dailyTechPanel"
                className={selectedCategory === category.id ? 'active' : ''}
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
              >
                <span aria-hidden="true">{category.icon}</span>{category.label}
              </button>
            ))}
          </div>

          <div
            id="dailyTechPanel"
            className="daily-tech-content"
            role="tabpanel"
            aria-labelledby={`daily-tech-tab-${selectedCategory}`}
            aria-live="polite"
          >
            <div className="daily-tech-feed-status">
              <span className={`tech-status-dot ${status === 'loaded' ? 'loaded' : status === 'error' ? 'error' : status === 'loading' ? 'loading' : ''}`} />
              {status === 'loaded' && `Today’s ${selectedTopic.label.toLowerCase()} reads from the DEV community`}
              {status === 'loading' && 'Finding today’s reads…'}
              {status === 'error' && 'Could not load today’s reads.'}
              {status === 'empty' && 'No articles from the last 24 hours for this topic.'}
              {status === 'idle' && 'Choose a topic to find today’s reads.'}
              <a href="https://dev.to/" target="_blank" rel="noreferrer">Source: DEV ↗</a>
            </div>

            {status === 'loading' && (
              <div className="daily-tech-loading" aria-label="Loading articles">
                <span /><span /><span />
              </div>
            )}

            {status === 'error' && (
              <div className="daily-tech-message">
                <strong>Let’s try that again.</strong>
                <p>Check your connection and reload the daily picks.</p>
                <button type="button" onClick={() => setRetry(value => value + 1)}>Try again</button>
              </div>
            )}

            {status === 'empty' && (
              <div className="daily-tech-message">
                <strong>No new posts in this topic in the last 24 hours.</strong>
                <p>Try another topic or come back tomorrow for fresh community reads.</p>
              </div>
            )}

            {status === 'loaded' && (
              <>
                <TechArticleCard article={articles[0]} featured />
                {articles.length > 1 && (
                  <div className="daily-tech-more">
                    <h2>More to explore</h2>
                    <div className="daily-tech-grid">
                      {articles.slice(1).map(article => (
                        <TechArticleCard article={article} key={article.id} />
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          <p className="daily-tech-note">
            Daily picks are public DEV community articles published in the last 24 hours. The feed refreshes when you open this page, change topics, and each new day. Article descriptions and reading times are provided by their authors.
          </p>
        </section>
      </main>
    </section>
  );
}
