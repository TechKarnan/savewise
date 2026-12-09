export const surveyCategories = [
  { id: 'frontend-backend', label: 'Frontend & Backend', icon: '⌘' },
  { id: 'cloud', label: 'Cloud computing', icon: '☁' },
  { id: 'ai', label: 'AI & LLMs', icon: '✳' },
  { id: 'databases', label: 'Databases', icon: '▤' }
];

export const surveyLeaderboards = {
  'frontend-backend': [
    {
      title: 'Programming languages',
      question: 'Used for extensive development work in the past year',
      year: 2026,
      respondents: 14099,
      source: 'https://survey.stackoverflow.co/2026/technology/data/languages',
      items: [
        { name: 'JavaScript', tag: 'javascript', pct: 62, count: 8742 },
        { name: 'SQL', tag: 'sql', pct: 58.4, count: 8237 },
        { name: 'HTML/CSS', tag: 'html+css', pct: 58.2, count: 8212 },
        { name: 'Python', tag: 'python', pct: 58, count: 8184 },
        { name: 'Bash/Shell', tag: 'bash', pct: 51.3, count: 7231 },
        { name: 'TypeScript', tag: 'typescript', pct: 43.8, count: 6171 },
        { name: 'Java', tag: 'java', pct: 27.6, count: 3885 },
        { name: 'C#', tag: 'csharp', pct: 27.1, count: 3826 },
        { name: 'PowerShell', tag: 'powershell', pct: 24.6, count: 3472 },
        { name: 'C++', tag: 'c++', pct: 24.3, count: 3425 },
        { name: 'C', tag: 'c', pct: 21.8, count: 3070 },
        { name: 'Rust', tag: 'rust', pct: 18, count: 2542 },
        { name: 'PHP', tag: 'php', pct: 17.7, count: 2490 },
        { name: 'Go', tag: 'go', pct: 16.5, count: 2332 }
      ]
    },
    {
      title: 'Web frameworks & technologies',
      question: 'Used in the past year',
      year: 2025,
      respondents: null,
      source: 'https://survey.stackoverflow.co/2025/technology#most-popular-technologies-web-frameworks-and-technologies',
      items: [
        { name: 'Node.js', tag: 'node.js', pct: 48.7 },
        { name: 'React', tag: 'reactjs', pct: 44.7 },
        { name: 'jQuery', tag: 'jquery', pct: 23.4 },
        { name: 'Next.js', tag: 'next.js', pct: 20.8 },
        { name: 'Express', tag: 'express', pct: 19.9 },
        { name: 'ASP.NET Core', tag: 'asp.net-core', pct: 19.7 },
        { name: 'Angular', tag: 'angular', pct: 18.2 },
        { name: 'Vue.js', tag: 'vue.js', pct: 17.6 },
        { name: 'FastAPI', tag: 'fastapi', pct: 14.8 },
        { name: 'Spring Boot', tag: 'spring-boot', pct: 14.7 },
        { name: 'Flask', tag: 'flask', pct: 14.4 },
        { name: 'ASP.NET', tag: 'asp.net', pct: 14.2 },
        { name: 'WordPress', tag: 'wordpress', pct: 13.6 },
        { name: 'Django', tag: 'django', pct: 12.6 },
        { name: 'Laravel', tag: 'laravel', pct: 8.9 },
        { name: 'Svelte', tag: 'svelte', pct: 7.2 },
        { name: 'NestJS', tag: 'nestjs', pct: 6.7 }
      ]
    }
  ],
  cloud: [
    {
      title: 'Cloud technology use',
      question: 'Respondents who used a cloud platform or cloud-related tools',
      year: 2026,
      respondents: 16241,
      source: 'https://survey.stackoverflow.co/2026/technology/data/tech-drop-down',
      items: [
        { name: 'Used cloud platforms/tools', pct: 59.5, count: 9659 }
      ]
    }
  ],
  ai: [
    {
      title: 'LLM providers used for development',
      question: 'Used for development work in the past year',
      year: 2026,
      respondents: 11895,
      source: 'https://survey.stackoverflow.co/2026/technology/data/llm',
      items: [
        { name: 'Anthropic', tag: 'anthropic', pct: 74.6, count: 8871 },
        { name: 'OpenAI', tag: 'openai', pct: 74.3, count: 8834 },
        { name: 'Google AI', tag: 'google-gemini', pct: 54.5, count: 6483 },
        { name: 'Microsoft', tag: 'microsoft', pct: 26.4, count: 3142 },
        { name: 'DeepSeek', tag: 'deepseek', pct: 18.9, count: 2253 },
        { name: 'Alibaba Qwen', tag: 'qwen', pct: 10.1, count: 1203 },
        { name: 'Mistral AI', tag: 'mistral', pct: 9.8, count: 1162 },
        { name: 'xAI', tag: 'xai', pct: 7.6, count: 906 },
        { name: 'Meta AI', tag: 'llama', pct: 6.3, count: 754 },
        { name: 'Moonshot AI', tag: 'kimi', pct: 4, count: 479 }
      ]
    }
  ],
  databases: [
    {
      title: 'Database technologies',
      question: 'Used for development work in the past year',
      year: 2026,
      respondents: 12061,
      source: 'https://survey.stackoverflow.co/2026/technology/data/databases',
      items: [
        { name: 'PostgreSQL', tag: 'postgresql', pct: 57.9, count: 6984 },
        { name: 'SQLite', tag: 'sqlite', pct: 42.1, count: 5083 },
        { name: 'MySQL', tag: 'mysql', pct: 35.1, count: 4235 },
        { name: 'Redis', tag: 'redis', pct: 28.3, count: 3414 },
        { name: 'Microsoft SQL Server', tag: 'sql-server', pct: 27.1, count: 3270 },
        { name: 'MariaDB', tag: 'mariadb', pct: 20.3, count: 2446 },
        { name: 'MongoDB', tag: 'mongodb', pct: 19, count: 2297 },
        { name: 'Elasticsearch', tag: 'elasticsearch', pct: 14.8, count: 1784 },
        { name: 'Oracle', tag: 'oracle-database', pct: 9.4, count: 1135 },
        { name: 'DynamoDB', tag: 'amazon-dynamodb', pct: 9.3, count: 1116 }
      ]
    }
  ]
};

export const cloudMarket = [
  { name: 'AWS', share: 26, color: '#f4a340' },
  { name: 'Microsoft Azure', share: 19, color: '#4285d4' },
  { name: 'Google Cloud', share: 16, color: '#49a67a' },
  { name: 'Other providers', share: 39, color: '#9aa9a0' }
];
