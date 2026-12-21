# Dynamic GitHub Developer Portfolio

<div align="center">

[![GitHub Pages Deployment](https://github.com/tufaful/tufaful.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/tufaful/tufaful.github.io/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.0-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8.3-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

A zero-backend, GitHub-synced portfolio built with **React**, **TypeScript**, **Vite**, and **Tailwind CSS**.  
Fork or copy it to `<your-username>.github.io` and get a live, auto-updating portfolio with **zero code changes**.

[Live Demo](https://tufaful.github.io/) · [Deploy Your Own](#deploy-your-own) · [Features](#features) · [Troubleshooting](#troubleshooting) · [Tech Stack](#tech-stack)

</div>

---

## Features

| Feature | What It Does |
| --- | --- |
| **Zero-Config Forking** | Auto-detects `<username>` and adapts name, bio, email (if public), avatar initials, links, and site metadata. |
| **SEO & Search Indexing** | Auto-generates owner-scoped `robots.txt`, `sitemap.xml`, canonical links, OpenGraph/Twitter share cards, and Schema.org JSON-LD. |
| **Dynamic Bento Grid** | Displays all public non-fork, non-archived repositories (even with short or empty descriptions) in an adaptive grid. |
| **Search, Filter & Sort** | Instant `Ctrl+K` / `⌘K` search, multi-language tabs (aggregated from GitHub language bytes), and sort by stars, updated date, or name. |
| **Repository Inspector** | Hash-routed modal (`#/repo/<name>`) with **README**, **Releases** (sizes + downloads), and **Recent Commits** tabs. |
| **Live Profile README** | Switch between Bento Grid and your `<username>/<username>` README (`README.md`, `readme.md`, `Readme.md`, `README.MD`, or API fallback). |
| **Safe GFM Rendering** | Parses GitHub-Flavored Markdown with `marked` + `DOMPurify`, relative asset/link resolution, and GitHub-style heading anchors. |
| **Activity Timeline** | Chronological feed of recent releases, new repositories, and code pushes (deduplicated per repo/type/day). |
| **Zero-Limit `data.json`** | GitHub Actions pre-generates `dist/data.json` (profile, repos, languages, releases, commits & activity) every 24 hours so visitors avoid the 60/hr shared-IP API limit. |
| **Caching & Fallback** | Prefers `data.json`, supports live **Refresh (↻)** + 30-minute `localStorage` cache, raw CDN README reads, and offline snapshot fallback. |
| **Theme & Accessibility** | Dynamic System (`prefers-color-scheme`) / Light / Dark modes, responsive mobile drawer, keyboard navigation, and `prefers-reduced-motion` support. |
| **README Auto-Updater** | Scheduled workflow (`.github/workflows/update-readme.yml`) refreshes `AUTO-PROJECTS`, `AUTO-ACTIVITY`, and `AUTO-UPDATED` markers every 24 hours. |

---

## Deploy Your Own

Go live in under 2 minutes with **zero code edits**:

### Step 1 — Fork or Copy the Repository
- Click **Fork** at the top-right (or import/copy into your account).
- Name the repository **`<your-username>.github.io`** (e.g. `octocat.github.io`).
- Keep visibility **Public** *(required for GitHub Pages on Free plans)*.

### Step 2 — Enable GitHub Pages *(One-Time)*
- Open **Settings → Pages** (under *Code and automation*).
- Under **Build and deployment → Source**, select **`GitHub Actions`**.
- *(Required once per repository because GitHub's default `GITHUB_TOKEN` cannot enable Pages automatically on a new fork.)*

### Step 3 — Enable Permissions & Both Workflows
- Go to **Settings → Actions → General → Workflow permissions**, select **`Read and write permissions`**, and click **Save**.
- Open the **Actions** tab *(if prompted, click **I understand my workflows, go ahead and enable them**)*.
- Enable and run **both** workflows from the left sidebar:
  1. **`Deploy Portfolio to GitHub Pages`** (`deploy.yml`) → **Run workflow** (`main`) — builds the site + fresh `data.json` and deploys automatically on pushes and every 24 hours (`00:15 UTC`).
  2. **`Update Dynamic Profile README`** (`update-readme.yml`) → enable if disabled → **Run workflow** (`main`) — runs every 24 hours (`00:00 UTC`) and safely skips if `README.md` has no `AUTO-PROJECTS` markers.

### Step 4 — Visit Your Live Portfolio
- Once deployment turns green, open **`https://<your-username>.github.io/`**.
- Your profile, repositories, activity, profile README, social share cards, `robots.txt`, `sitemap.xml`, and Schema.org metadata are all configured automatically.

> **Tips:**
> - To display the **Profile README** tab, create a public repository named `<your-username>/<your-username>` containing a `README.md` (or `readme.md`).
> - For **Google Search Console**, submit `https://<your-username>.github.io/sitemap.xml` — fork builds automatically exclude the original owner's verification file, so add your own HTML verification file under `public/` if needed.

<details>
<summary><strong>How Auto-Detection Works</strong></summary>

The active GitHub username is resolved in this priority order (`src/utils/githubOwner.ts`):

1. **URL query override** — `?owner=<username>` or `?user=<username>` *(great for previewing any account)*
2. **Hostname detection** — extracts `<username>` from `<username>.github.io`
3. **Build-time env (`VITE_GITHUB_OWNER`)** — auto-set from `${{ github.repository_owner }}` in `deploy.yml` *(keeps custom domains working too)*
4. **Local dev fallback** — defaults to `tufaful`

</details>

<details>
<summary><strong>How <code>.github/workflows/deploy.yml</code> Works</strong></summary>

1. Verifies GitHub Pages is enabled with **Source: `GitHub Actions`** (fails fast with a direct Settings link if not).
2. Checks out the repository and installs dependencies via `npm install --legacy-peer-deps` on Node.js 22.
3. Builds `./dist` with `VITE_GITHUB_OWNER=${{ github.repository_owner }}` (rewriting OpenGraph, Twitter, canonical, and JSON-LD metadata, generating `.nojekyll`, owner-scoped `robots.txt` + `sitemap.xml`, and splitting vendor bundles).
4. Runs `scripts/generate-data.mjs` using the built-in `GITHUB_TOKEN` (1,000 req/hr limit) to write `./dist/data.json` with profile, repos, language maps, releases, commits, and recent activity (no extra commits to `main`).
5. Configures, uploads, and deploys `./dist` using `actions/configure-pages@v6`, `actions/upload-pages-artifact@v5`, and `actions/deploy-pages@v5`.
6. Re-runs automatically on every push to `main` and every 24 hours (`cron: '15 0 * * *'`, ~6:15 AM BST).

</details>

---

## Troubleshooting

| Issue | Fix |
| --- | --- |
| `HttpError: Not Found` / `GitHub Pages Not Enabled` | Complete **Step 2** (**Settings → Pages → Source → `GitHub Actions`**), then click **Re-run all jobs**. |
| Wrong GitHub Pages source error | In **Settings → Pages**, change **Source** from *Deploy from a branch* to **`GitHub Actions`**, then re-run. |
| `Update Dynamic Profile README` cannot push | In **Settings → Actions → General → Workflow permissions**, enable **`Read and write permissions`** and save. |
| Pages option missing or 404 | Confirm the repository is **Public** (Free plan) and named `<your-username>.github.io`. |
| Profile README tab says not found | Ensure `<your-username>/<your-username>` is public and has a `README.md` / `readme.md`, then click **Refresh (↻)**. |
| Newly edited repo/description not showing | Click **Refresh (↻)** next to the theme toggle for an immediate live check, or wait for the daily 24-hour scheduled deploy. |
| Using a custom domain | Set it in **Settings → Pages → Custom domain** — `VITE_GITHUB_OWNER` is baked in at build time. |
| Google Search verification on a fork | The original owner's verification file is excluded automatically on forks; add your own Search Console HTML file to `public/` and submit `https://<your-username>.github.io/sitemap.xml`. |

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework & Language | React 19, TypeScript 7 |
| Styling & Fonts | Tailwind CSS v4 (`@tailwindcss/vite`), Bricolage Grotesque, Plus Jakarta Sans, IBM Plex Mono |
| Icons & Markdown | Lucide React, `marked`, `DOMPurify` |
| Build & Deployment | Vite 8, GitHub Actions, GitHub Pages |

<details>
<summary><strong>Project Structure</strong></summary>

```text
.
├── .github/workflows/
│   ├── deploy.yml                  # GitHub Pages pre-check, build & deploy
│   └── update-readme.yml           # Scheduled (every 24h) README updater
├── index.html                      # HTML shell, SEO/OpenGraph/JSON-LD defaults, theme init & fonts
├── LICENSE                         # MIT License
├── metadata.json                   # App metadata
├── package.json                    # Dependencies & scripts
├── tsconfig.json                   # TypeScript config
├── vite.config.ts                  # Vite config, fork SEO/sitemap/robots generation & .nojekyll
├── public/
│   ├── robots.txt                  # Search engine crawl rules + sitemap pointer
│   ├── sitemap.xml                 # Sitemap for search indexing (auto-scoped on build)
│   └── googlef8c85b2cab01a2c8.html # Google Search Console site verification file
├── scripts/
│   ├── generate-data.mjs           # CLI generator writing build-time dist/data.json
│   ├── generate-data-core.mjs      # Field trimming, filtering & concurrency helpers
│   ├── generate-data-core.test.mjs # Unit tests for generate-data-core
│   ├── update-readme.mjs           # CLI entry for marker-based README updates
│   ├── update-readme-core.mjs      # Formatting, filtering, sanitization & marker helpers
│   └── update-readme-core.test.mjs # Unit tests for update-readme-core
└── src/
    ├── main.tsx                    # React entry point
    ├── App.tsx                     # State, theme sync, hash routing, meta sync & ⌘K shortcut
    ├── index.css                   # Tailwind v4 tokens & .readme-prose styles
    ├── assets/images/              # Responsive 3:1 panoramic hero banner (WebP)
    ├── components/
    │   ├── TopBar.tsx              # Header, nav links & mobile drawer
    │   ├── HeroSection.tsx         # Dynamic hero synced with GitHub profile
    │   ├── ProjectBento.tsx        # Toolbar, language tabs, view switch & Bento grid
    │   ├── ProfileReadmeView.tsx   # Live rendered profile README view
    │   ├── RepoInspectorModal.tsx  # Modal with README, Releases & Commits tabs
    │   ├── ActivitySection.tsx     # Public GitHub activity timeline
    │   └── FooterSection.tsx       # Avatar/initials, contact links & footer
    ├── data/
    │   └── fallbackSnapshot.ts     # Offline / rate-limit snapshot (default owner only)
    ├── types/
    │   └── github.ts               # Shared TypeScript interfaces
    └── utils/
        ├── githubOwner.ts          # Auto-detection (query, hostname, env, fallback)
        ├── githubOwner.test.ts     # Unit tests for githubOwner
        ├── githubApi.ts            # GitHub REST & raw fetcher with multi-case README + caching
        ├── githubLogic.ts          # Filtering, sorting, language aggregation & formatters
        ├── githubLogic.test.ts     # Unit tests for githubLogic
        └── markdown.ts             # marked + DOMPurify sanitizer with anchor & URL resolution
```

</details>

---

## License

Released under the **[MIT License](LICENSE)** — anyone is free to fork, customize, and deploy their own copy.  
Copyright © 2026 **MD Tufaful Ambia** ([@tufaful](https://github.com/tufaful)) · [tufaful.inbox@gmail.com](mailto:tufaful.inbox@gmail.com)

<div align="center">

[Report Bug / Request Feature](https://github.com/tufaful/tufaful.github.io/issues)

</div>
