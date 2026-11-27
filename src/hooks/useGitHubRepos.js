import { useEffect, useState } from 'react'

// Loads public repositories from the /api/github function.
// status: 'loading' | 'ready' | 'error'
export default function useGitHubRepos() {
  const [state, setState] = useState({ status: 'loading', repos: [] })
  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/github', { signal: controller.signal })
      .then((response) =>
        response.ok ? response.json() : Promise.reject(response.status),
      )
      .then((repos) => setState({ status: 'ready', repos }))
      .catch((error) => {
        if (error?.name !== 'AbortError')
          setState({ status: 'error', repos: [] })
      })
    return () => controller.abort()
  }, [])
  return state
}
