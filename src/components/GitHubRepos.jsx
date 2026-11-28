import { profile } from '../data/portfolio'
import useGitHubRepos from '../hooks/useGitHubRepos'
import Icon from './Icon'

const SHOWN = 6
const languageColors = {
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  Python: '#3572a5',
  Dart: '#00b4ab',
  Java: '#b07219',
  'C#': '#178600',
  'C++': '#f34b7d',
  GDScript: '#355570',
  Lua: '#6b7bd6',
  HTML: '#e34c26',
  CSS: '#663399',
}
const dateFormat = new Intl.DateTimeFormat('en', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
})

export default function GitHubRepos() {
  const { status, repos } = useGitHubRepos()
  const shown = repos.slice(0, SHOWN)

  return (
    <div className="github-work">
      <div className="additional-heading" data-reveal>
        <span className="eyebrow">LATEST ON GITHUB</span>
        <span className="mono">
          {status === 'ready'
            ? `${String(repos.length).padStart(2, '0')} PUBLIC REPOS`
            : status === 'loading'
              ? 'LOADING…'
              : ''}
        </span>
      </div>
      {status === 'loading' && (
        <div className="repo-grid" aria-hidden="true">
          {Array.from({ length: 3 }, (_, i) => (
            <div className="repo-card repo-card-placeholder" key={i} />
          ))}
        </div>
      )}
      {status === 'ready' && shown.length > 0 && (
        <ul className="repo-grid">
          {shown.map((repo) => (
            <li key={repo.id} data-reveal>
              <a
                className="repo-card"
                href={repo.url}
                target="_blank"
                rel="noreferrer"
              >
                <span className="repo-meta mono">
                  {repo.language && (
                    <span className="repo-language">
                      <span
                        className="repo-dot"
                        style={{
                          background:
                            languageColors[repo.language] || 'var(--accent)',
                        }}
                      />
                      {repo.language}
                    </span>
                  )}
                  <time dateTime={repo.pushedAt}>
                    {dateFormat.format(new Date(repo.pushedAt))}
                  </time>
                </span>
                <span className="repo-name">
                  {repo.name}
                  <Icon size={17} />
                </span>
                {repo.description && (
                  <span className="repo-description">{repo.description}</span>
                )}
                {repo.stars > 0 && (
                  <span className="repo-stars mono">★ {repo.stars}</span>
                )}
              </a>
            </li>
          ))}
        </ul>
      )}
      <a
        className="text-link github-all"
        href={profile.github}
        target="_blank"
        rel="noreferrer"
      >
        {status === 'error'
          ? 'Browse my repositories on GitHub'
          : 'See everything on GitHub'}
        <Icon size={15} />
      </a>
    </div>
  )
}
