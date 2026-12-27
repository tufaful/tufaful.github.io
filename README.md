# MD Tufaful Ambia — Developer Portfolio

<div align="center">

![Full-stack software engineering, cloud architecture, Linux, Docker, and GitHub ecosystem panoramic banner](src/assets/images/hero_developer_banner.webp)

[![Live Site](https://img.shields.io/badge/Live_Site-tufaful.github.io-2563EB?logo=googlechrome&logoColor=white)](https://tufaful.github.io/)
[![GitHub Pages Deployment](https://github.com/tufaful/tufaful.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/tufaful/tufaful.github.io/actions/workflows/deploy.yml)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.0-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8.3-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

**Software built directly in the open.**  
Independent Software Developer · Full-Stack Web & Android Development · Building Practical, Scalable & User-Friendly Software.

[Visit Live Portfolio](https://tufaful.github.io/) · [Featured Projects](#shipped-projects) · [Portfolio Highlights](#portfolio-features--ux) · [SEO & Workflows](#seo-sitemap--manual-workflows) · [Deployment Guide](DEPLOYMENT.md)

</div>

---

## Live Preview

**[`https://tufaful.github.io/`](https://tufaful.github.io/)** serves as the central showcase for my public software projects, release notes, documentation, and recent GitHub activity—powered directly by live repository metadata and a pre-generated static snapshot (`dist/data.json`) with zero backend required.

- **Direct Links**: [Explore Projects](https://tufaful.github.io/#projects) · [GitHub Profile](https://github.com/tufaful) · [Deployment & Fork Guide](DEPLOYMENT.md)

---

## Portfolio Features & UX

Designed around clean typography, fast navigation, and resilient offline-ready data loading:

- **Dynamic Bento Project Grid** — Automatically showcases public non-fork, non-archived repositories in a balanced responsive layout synced with GitHub.
- **Instant Search, Filtering & Sorting** — Keyboard-first **`Ctrl+K` / `⌘K`** search, language tabs computed from real GitHub language bytes, and sorting by stars, latest activity, or name.
- **Hash-Routed Repository Inspector (`#/repo/<name>`)** — Shareable modal with **README**, **Releases** (asset sizes and download links), and **Recent Commits** tabs.
- **Live Profile README View** — Toggle seamlessly between the Bento Grid and the rendered `<username>/<username>` profile README using safe GitHub-Flavored Markdown (`marked` + `DOMPurify`).
- **Chronological Activity Timeline** — Surface-level feed of recent pushes, new repositories, and published releases, deduplicated cleanly per repository and day.
- **Resilient Data Layer** — Prefers build-time `dist/data.json` to avoid GitHub's unauthenticated rate limit, paired with a manual **Refresh (↻)** button, 30-minute `localStorage` caching, and a verified offline fallback snapshot.
- **Adaptive Theme & Accessibility** — System (`prefers-color-scheme`), Light, and Dark modes synced without flash, responsive mobile drawer, clear focus outlines, and `prefers-reduced-motion` support.

---

## Shipped Projects

All projects featured on the live portfolio are real public repositories maintained on [`github.com/tufaful`](https://github.com/tufaful):

| Project | Focus | Stack / Topics | Links |
| --- | --- | --- | --- |
| **Shop Management Pro** | Offline-first retail ERP & POS with sales, inventory, purchases, customer/supplier ledgers, accounting, cash management, payroll, reports, and backups. | `HTML` · `erp` · `pos` · `offline-first` · `retail` | [Repo](https://github.com/tufaful/Shop-Management-Pro) · [Live](https://shopmanagementpro.netlify.app/) |
| **Tally Khata Pro** | Offline-first Android digital ledger and bookkeeping app for customer accounts, credit tracking, transactions, digital receipts, and financial summaries. | `Kotlin` · `Jetpack Compose` · `Room` · `offline-first` | [Repo](https://github.com/tufaful/Tally-Khata-Pro) |
| **PayrollMS** | Full-stack corporate HR, attendance, and payroll management with employee records, biometric integration, shift scheduling, overtime, and Excel reporting. | `TypeScript` · `React` · `SQLite` · `zkteco` | [Repo](https://github.com/tufaful/PayrollMS) |
| **AttendGate** | Offline-first biometric Android attendance system with AI face recognition, anti-spoofing, multi-modal verification, reports, and encrypted backups. | `Kotlin` · `FaceNet` · `TFLite` · `biometric` | [Repo](https://github.com/tufaful/AttendGate) |
| **RentLedger** | 100% offline Android rental management & double-entry accounting app with 15 financial reports, PDF/CSV/XLSX exports, AES-256 backups, and EN/BN UI. | `Kotlin` · `Jetpack Compose` · `Room` · `accounting` | [Repo](https://github.com/tufaful/RentLedger) |
| **tufaful.github.io** | This dynamic GitHub-powered portfolio and documentation website with live repo inspection, Markdown rendering, search, and static snapshot generation. | `React 19` · `TypeScript` · `Vite 8` · `Tailwind v4` | [Repo](https://github.com/tufaful/tufaful.github.io) · [Live](https://tufaful.github.io/) |

### Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend & Language** | React 19, TypeScript 7 |
| **Styling & Typography** | Tailwind CSS v4 (`@tailwindcss/vite`), Bricolage Grotesque, Plus Jakarta Sans, IBM Plex Mono |
| **Icons & Markdown** | Lucide React, `marked`, `DOMPurify` |
| **Build & Hosting** | Vite 8, GitHub Actions, GitHub Pages |

---

## SEO, Sitemap & Manual Workflows

- **Search & Social Metadata** — Configured with canonical URLs, OpenGraph/Twitter share cards, dynamic `<title>` and meta updates, and `Schema.org` `ProfilePage` JSON-LD tied to live repository data.
- **Sitemap & Crawl Setup** — [`sitemap.xml`](sitemap.xml) lives in the repository root and is regenerated with a fresh `<lastmod>` date into `dist/sitemap.xml` on every production build alongside `robots.txt` and `.nojekyll`. Both `https://tufaful.github.io/sitemap.xml` and `https://tufaful.github.io/robots.txt` serve `HTTP/2 200` and are verified accessible to Googlebot in Search Console.
  - Submit **`sitemap.xml`** (not `/public/sitemap.xml`) in Google Search Console.
- **Google Site Verification** — `public/googlef8c85b2cab01a2c8.html` verifies domain ownership on the main site and is automatically excluded on fork builds.
- **Manual GitHub Actions (`workflow_dispatch`)** — Both workflows are intentionally set to **manual trigger only** (no automatic `push` or scheduled `cron` runs):
  - **`Deploy Portfolio to GitHub Pages`** (`.github/workflows/deploy.yml`) — Builds `./dist`, generates `dist/data.json`, and deploys when triggered from the **Actions** tab.
  - **`Update Dynamic Profile README`** (`.github/workflows/update-readme.yml`) — Runs only on demand and safely skips when no `<!-- AUTO-PROJECTS:START -->` marker is present.

---

## Want to Deploy Your Own Copy?

For fork instructions, one-time GitHub Pages setup, local development commands, auto-detection rules, project structure, and troubleshooting, read the dedicated installation guide:

➡️ **[DEPLOYMENT.md — Installation, Fork & Deployment Guide](DEPLOYMENT.md)**
