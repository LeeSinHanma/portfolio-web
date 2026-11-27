# Kenny Dael Asan — Developer Portfolio

**Live website: [kennydael-portfolio.vercel.app](https://kennydael-portfolio.vercel.app)**

A responsive single-page portfolio for Kenny Dael Asan, a software engineer and full-stack & mobile developer from Taguig City, Philippines. It presents seven projects, including the published Android app RideOut and the Godot game Slash Hero, alongside a skills toolkit, work history, education, and contact details. The hero features an interactive 3D phone running real RideOut screens, and a "Latest on GitHub" section loads public repositories live from the GitHub API.

![Desktop hero with the interactive 3D RideOut phone](docs/screenshots/desktop-hero.webp)

## Features

- **Responsive layout** for desktop, tablet, and mobile (breakpoints at 1500, 1100, 960, 760, and 360 px), built with CSS Grid and Flexbox.
- **Smooth navigation** between sections, with a sticky header that highlights the current section, a mobile menu, and a skip link.
- **Interactive 3D phone** (React Three Fiber): drag to turn, switch between RideOut's navigation and ride-summary screens, or pause. Visitors who prefer reduced motion, save data, or lack WebGL 2 get a static fallback.
- **Seven projects** with six category filters (Mobile, Games, Web, AI & vision, Desktop) and accessible detail dialogs with contributions, links, and launch trailers for RideOut and Slash Hero.
- **Live GitHub repositories:** the six most recently updated public repositories, fetched through a serverless function (`/api/github`) and cached on Vercel's CDN.
- **Animations:** hover effects on cards and links, an animated hero headline, and loading placeholders. All motion is disabled for visitors who prefer reduced motion.
- **Toolkit** of six skill groups with locally hosted technology logos and tooltips on hover, focus, or tap.
- **Contact:** downloadable resume, copy-email button, email/phone links, GitHub, and LinkedIn.
- **Accessibility and SEO:** keyboard focus handling in dialogs, labelled controls, Open Graph metadata, social-preview image, and a no-JavaScript fallback.

## Technologies used

| Area | Technologies |
| --- | --- |
| Framework | React 19, JavaScript (ES modules) |
| Build tool | Vite 8 |
| 3D | Three.js, React Three Fiber, Drei |
| Styling | Hand-written CSS (custom properties, Grid, Flexbox, media queries); no CSS framework |
| Data | GitHub REST API via a Vercel serverless function (`api/github.js`) |
| Quality | ESLint (with React Hooks and React Refresh plugins) |
| Hosting | Vercel |
| Assets | Self-hosted Manrope and DM Sans fonts; Devicon and Simple Icons logos; WebP images and H.264 video |

## How this was built

This site was built with [Claude Code](https://claude.com/claude-code), Anthropic's AI coding assistant, which wrote most of the code. My role was directing it: I decided what the site should include and how it should look, supplied the content and assets, reviewed and tested the results, and deployed it.

What's mine:

- **The work it showcases.** RideOut, Slash Hero, SentryDrive, Signify, and the other projects are my own; the screenshots, trailers, and descriptions come from them and from my resume.
- **Direction and decisions.** Which projects to feature, what to change, and what to keep.
- **Review and deployment.** Testing changes on desktop and mobile, setting up Vercel and the GitHub token, and publishing the site.

## Setup instructions

### Prerequisites

- [Node.js](https://nodejs.org/) 22.12 or newer (includes npm)
- Git

### Run locally

```bash
git clone https://github.com/LeeSinHanma/portfolio-web.git
cd portfolio-web
npm ci
npm run dev
```

Open the local URL Vite prints (usually http://localhost:5173).

### Other commands

```bash
npm run lint      # check code with ESLint
npm run build     # production build into dist/
npm run preview   # serve the production build locally
```

### Environment variables (optional)

Copy `.env.example` to `.env.local` and fill in what you need. The site runs without any of them.

| Variable | Purpose |
| --- | --- |
| `GITHUB_TOKEN` | Raises the GitHub API rate limit from 60 to 5,000 requests per hour for the "Latest on GitHub" section. Create a [fine-grained token](https://github.com/settings/personal-access-tokens/new) with **Public repositories** read-only access and no extra permissions. It is used only on the server. **Never** prefix it with `VITE_`, which would expose it in the browser bundle. |
| `SITE_URL` | Your public origin (for example `https://example.com`), used for the canonical URL and absolute social-preview image URLs. On Vercel, the production URL is detected automatically. |

`.env.local` is ignored by git. `npm run dev` and `npm run preview` serve `/api/github` locally through a small Vite plugin, so you don't need the Vercel CLI to test it.

### Deploy to Vercel

1. Push the repository to GitHub and import it at [vercel.com/new](https://vercel.com/new). `vercel.json` already sets the Vite preset, `npm run build`, and the `dist` output directory.
2. Optionally add `GITHUB_TOKEN` under **Project → Settings → Environment Variables** (Production and Preview).
3. Deploy. Vercel picks up `api/github.js` as a serverless function automatically. Each later push to `main` redeploys the site.

To check the deployment, open `/api/github` on the live site. It should return a JSON list of repositories.

## Screenshots

| Selected work | Latest on GitHub |
| --- | --- |
| ![Project cards for RideOut and Slash Hero with category filters](docs/screenshots/desktop-work.webp) | ![Repository cards loaded live from the GitHub API](docs/screenshots/desktop-github.webp) |

| Toolkit | Project dialog |
| --- | --- |
| ![Toolkit groups with technology logos](docs/screenshots/desktop-toolkit.webp) | ![Slash Hero project details dialog](docs/screenshots/desktop-dialog.webp) |

| Mobile: hero | Mobile: project card |
| --- | --- |
| <img src="docs/screenshots/mobile-hero.webp" width="300" alt="Mobile hero section"> | <img src="docs/screenshots/mobile-work.webp" width="300" alt="Mobile Slash Hero project card"> |

## Project structure

| File | Responsibility |
| --- | --- |
| `src/data/portfolio.js` | Profile, projects, contributions, links, skills, employment, education, and certification. **Start here when editing content.** |
| `src/data/skillIcons.js` | Skill-to-logo/symbol mappings. |
| `src/App.jsx` | Page composition: hero, about, toolkit, journey, and contact sections. |
| `src/components/Navigation.jsx` | Desktop/mobile navigation and active-section tracking. |
| `src/components/HeroShowcase.jsx` | Lazy loading, WebGL/motion checks, static fallback, scene controls, and error boundary for the 3D phone. |
| `src/components/PhoneCanvas.jsx` | 3D phone geometry, lighting, pointer response, and on-demand rendering. |
| `src/components/Projects.jsx` | Project filtering and selection. |
| `src/components/ProjectVisual.jsx` | Project card artwork: real RideOut and Slash Hero screenshots, and labelled conceptual illustrations for SentryDrive and Signify. |
| `src/components/ProjectDialog.jsx` | Project details dialog with contributions, links, optional video, and focus handling. |
| `src/components/GitHubRepos.jsx` | "Latest on GitHub" cards, loading placeholders, and error fallback. |
| `src/hooks/useGitHubRepos.js` | Fetches `/api/github`, cancelling the request on unmount. |
| `api/github.js` | Vercel serverless function: fetches public, non-fork, non-archived repositories and caches them on the CDN for an hour. |
| `src/components/Icon.jsx`, `SkillIcon.jsx` | Inline SVG icons and accessible skill tiles with tooltips. |
| `src/index.css` | Design tokens, layouts, responsive rules, interactions, and reduced-motion rules. |
| `index.html` | Title, description, Open Graph/Twitter metadata, and no-JavaScript fallback. |
| `vite.config.js` | Vite plugins: public-asset copying, production URL metadata, and local `/api/github`. |
| `vercel.json` | Vercel framework, build command, and output directory. |

Change the colour palette through the CSS variables at the top of `src/index.css`. When changing your name or introduction, also update the metadata and no-JavaScript fallback in `index.html` and the social-preview artwork (`public/og-image.svg` / `.png`).

## Assets and credits

- `public/media/`: WebP project images, the RideOut launch trailer (about 2.4 MB), and the Slash Hero launch trailer (about 1.6 MB). Videos load only when played. Slash Hero media comes from its store listing and trailer only, because several of the game's third-party art packs don't allow redistributing their files on their own.
- `public/documents/Kenny-Dael-Asan-Resume.pdf`: the downloadable resume.
- `public/ride-out-assets/`: original source assets, available in development but excluded from production builds. Put web-ready versions in `public/media/` instead.
- `public/fonts/`: self-hosted Manrope and DM Sans, with their SIL Open Font License files.
- `public/icons/`: Devicon (MIT) and Simple Icons (CC0) logos. See `public/icons/README.md` for attribution.

The Three.js scene is a separate lazy-loaded chunk (about 269 KB compressed), so Vite shows a large-chunk advisory during builds. That's expected, not an error. Visitors who prefer reduced motion or save data never download it.

## Verification

See `docs/verification.md` for earlier accessibility and browser checks and their limitations.
