// Vercel function: GET /api/github
// Fetches public repositories server-side so an optional GITHUB_TOKEN never
// reaches the browser, and lets Vercel's CDN cache the result.
import process from 'node:process'

const USERNAME = 'LeeSinHanma'
const REPOS_URL = `https://api.github.com/users/${USERNAME}/repos?type=owner&sort=pushed&per_page=100`

export async function GET() {
  const headers = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'portfolio-web',
  }
  if (process.env.GITHUB_TOKEN)
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`

  let response
  try {
    response = await fetch(REPOS_URL, { headers })
  } catch {
    return failure()
  }
  if (!response.ok) return failure()

  const repos = (await response.json())
    .filter(
      (repo) =>
        !repo.fork &&
        !repo.archived &&
        !repo.private &&
        // Skip the profile README repository (github.com/<user>/<user>).
        repo.name.toLowerCase() !== USERNAME.toLowerCase(),
    )
    .map((repo) => ({
      id: repo.id,
      name: repo.name,
      description: repo.description,
      url: repo.html_url,
      homepage: repo.homepage || null,
      language: repo.language,
      stars: repo.stargazers_count,
      topics: repo.topics ?? [],
      pushedAt: repo.pushed_at,
    }))

  return Response.json(repos, {
    headers: {
      // CDN keeps it for an hour, then serves the stale copy for up to a day
      // while refreshing in the background.
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  })
}

function failure() {
  return Response.json(
    { error: 'Could not load repositories from GitHub.' },
    { status: 502, headers: { 'Cache-Control': 'no-store' } },
  )
}
