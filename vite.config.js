import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { cp } from 'node:fs/promises'
import { join, relative, resolve, sep } from 'node:path'
import process from 'node:process'

function siteMetadata(siteUrl) {
  return {
    name: 'portfolio-site-metadata',
    transformIndexHtml(html) {
      if (!siteUrl) return html
      const url = new URL(siteUrl)
      if (!['https:', 'http:'].includes(url.protocol))
        throw new Error('SITE_URL must use https:// or http://')
      const origin = url.origin
      return {
        html: html.replaceAll(
          'content="/og-image.png"',
          `content="${origin}/og-image.png"`,
        ),
        tags: [
          {
            tag: 'link',
            attrs: { rel: 'canonical', href: `${origin}/` },
            injectTo: 'head',
          },
          {
            tag: 'meta',
            attrs: { property: 'og:url', content: `${origin}/` },
            injectTo: 'head',
          },
        ],
      }
    },
  }
}

// Keep the supplied source recordings available locally without shipping them.
// Everything else under public/ continues to be included automatically.
function curatedPublicAssets() {
  let root, output
  return {
    name: 'curated-public-assets',
    apply: 'build',
    configResolved(config) {
      root = config.root
      output = resolve(root, config.build.outDir)
    },
    async closeBundle() {
      const source = join(root, 'public')
      await cp(source, output, {
        recursive: true,
        filter: (path) =>
          relative(source, path).split(sep)[0] !== 'ride-out-assets',
      })
    },
  }
}

// Serve the Vercel function at /api/github from `vite` and `vite preview`, so
// the GitHub section works locally without `vercel dev`. Responses are kept
// for 10 minutes to stay within GitHub's unauthenticated rate limit.
function githubApi() {
  let cached = null
  const handle = async (req, res, next) => {
    if (req.url?.split('?')[0] !== '/api/github') return next()
    try {
      if (!cached || Date.now() - cached.time > 10 * 60 * 1000) {
        const { GET } = await import('./api/github.js')
        const response = await GET()
        const entry = { status: response.status, body: await response.text() }
        cached = response.ok ? { ...entry, time: Date.now() } : null
        if (!response.ok) return send(res, entry)
      }
      send(res, cached)
    } catch (error) {
      next(error)
    }
  }
  const send = (res, { status, body }) => {
    res.statusCode = status
    res.setHeader('Content-Type', 'application/json')
    res.end(body)
  }
  return {
    name: 'github-api-dev',
    configureServer(server) {
      server.middlewares.use(handle)
    },
    configurePreviewServer(server) {
      server.middlewares.use(handle)
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), ['SITE_', 'VERCEL_', 'GITHUB_'])
  // Make a local .env GITHUB_TOKEN visible to the function during development.
  if (env.GITHUB_TOKEN) process.env.GITHUB_TOKEN ??= env.GITHUB_TOKEN
  const productionDomain = env.VERCEL_PROJECT_PRODUCTION_URL
  const siteUrl =
    env.SITE_URL || (productionDomain ? `https://${productionDomain}` : '')
  return {
    plugins: [
      react(),
      curatedPublicAssets(),
      siteMetadata(siteUrl),
      githubApi(),
    ],
    build: { copyPublicDir: false },
  }
})
