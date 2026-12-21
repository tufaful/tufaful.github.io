import fs from 'node:fs/promises';
import path from 'node:path';
import {
  MAX_COMMITS_PER_REPO,
  MAX_DETAIL_REPOS,
  MAX_RELEASES_PER_REPO,
  buildStaticSnapshot,
  isEligibleRepo,
  pickCommit,
  pickRelease,
  runWithConcurrency,
  sanitizeLanguageMap,
  sortReposForSnapshot,
} from './generate-data-core.mjs';

const GITHUB_USERNAME_RE = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;
const CONCURRENCY = 5;

const rawOwner = (
  process.env.GITHUB_OWNER ||
  process.env.VITE_GITHUB_OWNER ||
  process.env.GITHUB_REPOSITORY_OWNER ||
  'tufaful'
).trim();

const owner = GITHUB_USERNAME_RE.test(rawOwner) ? rawOwner : 'tufaful';
const outputPath = path.resolve(process.env.DATA_OUTPUT_PATH || 'dist/data.json');
const token = process.env.GITHUB_TOKEN || '';
const allowFailure = process.argv.includes('--allow-failure');

function buildHeaders() {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': `${owner}-portfolio-data-generator`,
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function fetchJson(url, { optional = false } = {}) {
  const response = await fetch(url, {
    headers: buildHeaders(),
    signal: AbortSignal.timeout(15000),
  });
  if (optional && (response.status === 404 || response.status === 409)) {
    return null;
  }
  if (!response.ok) {
    const remaining = response.headers.get('x-ratelimit-remaining');
    const detail = remaining === '0' ? ' (rate limit reached)' : '';
    throw new Error(`GitHub API ${response.status}${detail}: ${url}`);
  }
  return response.json();
}

async function main() {
  const encodedOwner = encodeURIComponent(owner);

  const [profile, repos, events] = await Promise.all([
    fetchJson(`https://api.github.com/users/${encodedOwner}`),
    fetchJson(`https://api.github.com/users/${encodedOwner}/repos?per_page=100&sort=pushed`),
    fetchJson(`https://api.github.com/users/${encodedOwner}/events/public?per_page=30`, {
      optional: true,
    }).catch((err) => {
      console.warn(`Skipping public events for ${owner}: ${err.message}`);
      return [];
    }),
  ]);

  if (!profile || !Array.isArray(repos)) {
    throw new Error(`Invalid GitHub payload received for ${owner}`);
  }

  const eligibleRepos = sortReposForSnapshot(repos.filter((repo) => isEligibleRepo(repo, owner)));
  const reposForDetails = eligibleRepos.slice(0, MAX_DETAIL_REPOS);

  const repoLanguages = {};
  const repoDetails = {};

  await runWithConcurrency(reposForDetails, CONCURRENCY, async (repo) => {
    const encodedRepo = encodeURIComponent(repo.name);
    const [rawLangs, rawReleases, rawCommits] = await Promise.all([
      fetchJson(`https://api.github.com/repos/${encodedOwner}/${encodedRepo}/languages`, {
        optional: true,
      }).catch((err) => {
        console.warn(`Skipping languages for ${repo.name}: ${err.message}`);
        return null;
      }),
      fetchJson(
        `https://api.github.com/repos/${encodedOwner}/${encodedRepo}/releases?per_page=${MAX_RELEASES_PER_REPO}`,
        { optional: true }
      ).catch((err) => {
        console.warn(`Skipping releases for ${repo.name}: ${err.message}`);
        return null;
      }),
      fetchJson(
        `https://api.github.com/repos/${encodedOwner}/${encodedRepo}/commits?per_page=${MAX_COMMITS_PER_REPO}`,
        { optional: true }
      ).catch((err) => {
        console.warn(`Skipping commits for ${repo.name}: ${err.message}`);
        return null;
      }),
    ]);

    const cleanLangs = sanitizeLanguageMap(rawLangs);
    if (Object.keys(cleanLangs).length > 0) {
      repoLanguages[repo.name] = cleanLangs;
    }

    repoDetails[repo.name] = {
      releases: Array.isArray(rawReleases)
        ? rawReleases.slice(0, MAX_RELEASES_PER_REPO).map(pickRelease)
        : [],
      commits: Array.isArray(rawCommits)
        ? rawCommits.slice(0, MAX_COMMITS_PER_REPO).map(pickCommit)
        : [],
    };
  });

  const snapshot = buildStaticSnapshot({
    owner,
    profile,
    repos,
    events: Array.isArray(events) ? events : [],
    repoLanguages,
    repoDetails,
    generatedAt: Date.now(),
  });

  await fs.mkdir(path.dirname(outputPath), { recursive: true });
  await fs.writeFile(outputPath, `${JSON.stringify(snapshot)}\n`, 'utf8');

  const sizeKb = (Buffer.byteLength(JSON.stringify(snapshot), 'utf8') / 1024).toFixed(1);
  console.log(
    `Generated ${path.relative(process.cwd(), outputPath)} for ${owner}: ${snapshot.repos.length} repos, ${Object.keys(repoLanguages).length} language maps, ${Object.keys(repoDetails).length} detail entries (${sizeKb} KB).`
  );
}

main().catch((error) => {
  if (allowFailure) {
    console.warn(`Skipping static data.json generation: ${error.message}`);
    process.exitCode = 0;
    return;
  }
  console.error(`Static data.json generation failed: ${error.message}`);
  process.exitCode = 1;
});
