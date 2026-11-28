# Kenny Dael Asan — Developer Portfolio

**Live website: [kennydael-portfolio.vercel.app](https://kennydael-portfolio.vercel.app)**

A responsive single-page portfolio for Kenny Dael Asan, a software engineer and full-stack & mobile developer from Taguig City, Philippines. It presents seven projects, including the published Android app RideOut, the Godot game Slash Hero, and the open-source point-of-sale app Tindahan System, alongside a skills toolkit, work history, education, and contact details.

The page opens as a scroll-driven story: one line, "From idea to a working system, that is what I do.", over a living WebGL background that changes colour and warps as you scroll. It then shows four ideas that became working software: RideOut, introduced by three riders coming up a road; Slash Hero, revealed by a sword slash that splits the screen open; and Tindahan System, where a sari-sari store's paper notebook is written out, struck through, and replaced by the real app; and SentryDrive, where heavy eyelids close over the screen, a drowsiness alarm goes off in the dark, and they snap open on the fleet dashboard. A "Latest on GitHub" section loads public repositories live from the GitHub API.

![Desktop landing screen: "From idea to a working system, that is what I do."](docs/screenshots/desktop-hero.webp)

## Features

- **Responsive layout** for desktop, tablet, and mobile (breakpoints at 1500, 1100, 960, 760, and 360 px), built with CSS Grid and Flexbox.
- **Smooth navigation** between sections, with a sticky header that highlights the current section, a mobile menu, and a skip link.
- **Scroll story landing:** the headline rises in word by word, then a prompt invites the visitor to scroll. A domain-warped WebGL backdrop blends between a palette for each section and warps harder through each change. Browsers without WebGL get flat section colours.
- **RideOut entrance:** a pinned, scroll-scrubbed canvas scene where three riders come up a road in formation and ride past, followed by the app's launch trailer.
- **Slash Hero entrance:** a timed sword strike crosses the screen with a flash, screen shake, sparks, and a short vibration on supported phones. The two halves then tear apart as you scroll and the logo punches through.
- **Tindahan System entrance:** a pinned, scroll-scrubbed notebook page. A store's handwritten lista of debts fills in line by line, a red pen strikes every line, then the app's real Overview screen rises over it and the question gives way to "The store notebook, finally retired." The launch trailer follows.
- **SentryDrive entrance:** a pinned, scroll-scrubbed blink. Two eyelids droop and close over the whole screen, the FatigueSense drowsiness alert pulses through them, then they snap open on SentryDrive's live fleet screen. Two showcase videos follow: FatigueSense in the vehicle, then SentryDrive across the fleet.
- **Scroll reveals:** sections and cards rise into place as they enter the view, and some elements follow the scrollbar both ways.
- **Seven projects** with six category filters (All work, Mobile, Games, Web, AI & vision, Desktop). RideOut, Slash Hero, Tindahan System, and SentryDrive link back to their story sections; Tindahan System, SentryDrive, and Signify take the wide cards. Accessible detail dialogs list contributions and links, with launch trailers for RideOut, Slash Hero, and Tindahan System, and both showcase videos for SentryDrive.
- **Live GitHub repositories:** the six most recently updated public repositories, fetched through a serverless function (`/api/github`) and cached on Vercel's CDN.
- **Reduced motion:** visitors who prefer reduced motion get still versions of every scene, with nothing pinned, shaken, or flashing. Keyboard users never land on content that is still hidden.
- **Toolkit** of six skill groups with locally hosted technology logos and tooltips on hover, focus, or tap.
- **Contact:** downloadable resume, copy-email button, email/phone links, GitHub, and LinkedIn.
- **Accessibility and SEO:** keyboard focus handling in dialogs, labelled controls, Open Graph metadata, social-preview image, and a no-JavaScript fallback.

## Technologies used

| Area | Technologies |
| --- | --- |
| Framework | React 19, JavaScript (ES modules) |
| Build tool | Vite 8 |
| Graphics | WebGL fragment shader (background), Canvas 2D (RideOut road scene), CSS clip-path and custom-property animation (Slash Hero, Tindahan System, SentryDrive) |
| Styling | Hand-written CSS (custom properties, Grid, Flexbox, media queries); no CSS framework |
| Data | GitHub REST API via a Vercel serverless function (`api/github.js`) |
| Quality | ESLint (with React Hooks and React Refresh plugins) |
| Hosting | Vercel |
| Assets | Self-hosted Manrope, DM Sans, and Fantasque Sans (handwriting) fonts; Devicon and Simple Icons logos; WebP images and H.264 video |

## How this was built

This site was built with [Claude Code](https://claude.com/claude-code), Anthropic's AI coding assistant, which wrote most of the code. My role was directing it: I decided what the site should include and how it should look, supplied the content and assets, reviewed and tested the results, and deployed it.

What's mine:

- **The work it showcases.** RideOut, Slash Hero, Tindahan System, SentryDrive, Signify, and the other projects are my own; the screenshots, trailers, and descriptions come from them and from my resume.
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

| RideOut entrance | Slash Hero entrance |
| --- | --- |
| ![Three RideOut riders coming up a road under the tagline "Different riders. One direction."](docs/screenshots/desktop-rideout.webp) | ![The Slash Hero logo after the slash splits the screen open](docs/screenshots/desktop-slashhero.webp) |

| Tindahan System entrance | Tindahan System card |
| --- | --- |
| ![A handwritten store lista with every line struck through in red, beside "Still keeping the store's lista in a notebook?"](docs/screenshots/desktop-tindahan.webp) | ![Tindahan System work card with the inventory and point-of-sale screens](docs/screenshots/desktop-tindahan-card.webp) |

| Selected work | Latest on GitHub |
| --- | --- |
| ![RideOut and Slash Hero project cards with "Featured above" links](docs/screenshots/desktop-work.webp) | ![Repository cards loaded live from the GitHub API](docs/screenshots/desktop-github.webp) |

| Toolkit | Project dialog |
| --- | --- |
| ![Toolkit groups with technology logos](docs/screenshots/desktop-toolkit.webp) | ![Slash Hero project details dialog](docs/screenshots/desktop-dialog.webp) |

| Mobile: landing | Mobile: RideOut entrance | Mobile: project card |
| --- | --- | --- |
| <img src="docs/screenshots/mobile-hero.webp" width="240" alt="Mobile landing screen with the scroll prompt"> | <img src="docs/screenshots/mobile-rideout.webp" width="240" alt="Mobile RideOut riders on the road"> | <img src="docs/screenshots/mobile-work.webp" width="240" alt="Mobile Slash Hero project card"> |

## Project structure

| File | Responsibility |
| --- | --- |
| `src/data/portfolio.js` | Profile, projects, contributions, links, skills, employment, education, and certification. **Start here when editing content.** |
| `src/data/skillIcons.js` | Skill-to-logo/symbol mappings. |
| `src/App.jsx` | Page composition: the story, work, about, toolkit, journey, and contact sections. |
| `src/components/Story.jsx` | The scroll story: landing headline and scroll prompt, the bridge line, and the RideOut, Slash Hero, and Tindahan System sections, including the Slash Hero slash entrance. |
| `src/components/WarpBackground.jsx` | WebGL warped-noise backdrop that blends between each section's palette and passes text colour to the page. |
| `src/components/RideIntro.jsx` | RideOut's pinned canvas scene: the road and the three riders. |
| `src/components/ListaIntro.jsx` | Tindahan System's pinned notebook scene: the lista written, struck through, and replaced by the app. |
| `src/hooks/useScrollMotion.js` | Scroll reveals (`data-reveal`) and scroll-scrubbed progress (`data-scrub`), with keyboard and reduced-motion safeguards. |
| `src/components/Navigation.jsx` | Desktop/mobile navigation and active-section tracking. The header stays hidden over the landing screen. |
| `src/components/Projects.jsx` | Project filtering and selection. |
| `src/components/ProjectVisual.jsx` | Project card artwork: real RideOut, Slash Hero, and Tindahan System screenshots, and labelled conceptual illustrations for SentryDrive and Signify. |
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

- `public/media/`: WebP project images, the three RideOut rider illustrations used on the road, the RideOut launch trailer (about 2.4 MB), the Slash Hero launch trailer (about 1.6 MB), and the Tindahan System launch trailer (about 2.5 MB, 1280 × 720). Videos load only when played. Tindahan System screens and its trailer come from the app running on a demo store; every product, customer, and amount is fictional. Slash Hero media comes from its store listing and trailer only, because several of the game's third-party art packs don't allow redistributing their files on their own.
- `public/documents/Kenny-Dael-Asan-Resume.pdf`: the downloadable resume.
- `public/ride-out-assets/`: original source assets, available in development but excluded from production builds. Put web-ready versions in `public/media/` instead.
- `public/fonts/`: self-hosted Manrope, DM Sans, and a Latin subset of Fantasque Sans Italic (the handwriting on the Tindahan notebook), with their SIL Open Font License files.
- `public/icons/`: Devicon (MIT) and Simple Icons (CC0) logos. See `public/icons/README.md` for attribution.

The site no longer uses Three.js. All animation is a small WebGL shader, a 2D canvas, and CSS, so the whole JavaScript bundle is about 280 KB before compression.

## Verification

See `docs/verification.md` for earlier accessibility and browser checks and their limitations.
