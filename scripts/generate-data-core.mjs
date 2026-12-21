const SCRATCH_NAME_PATTERNS = [
  /^test[-_\d]*$/i,
  /^tmp[-_]/i,
  /^temp[-_]/i,
  /^sandbox/i,
  /^playground/i,
  /^demo[-_]test/i,
];

export const MAX_DETAIL_REPOS = 40;
export const MAX_RELEASES_PER_REPO = 6;
export const MAX_COMMITS_PER_REPO = 8;

export function isEligibleRepo(repo, owner) {
  if (!repo || typeof repo.name !== 'string') return false;
  if (repo.private || repo.fork || repo.archived || repo.disabled) return false;
  if (owner && repo.name.toLowerCase() === String(owner).toLowerCase()) return false;
  if (SCRATCH_NAME_PATTERNS.some((pattern) => pattern.test(repo.name))) return false;
  return true;
}

export function sortReposForSnapshot(repos) {
  return [...repos].sort((a, b) => {
    const starDiff = (b.stargazers_count || 0) - (a.stargazers_count || 0);
    if (starDiff !== 0) return starDiff;
    const pushedA = a.pushed_at || '';
    const pushedB = b.pushed_at || '';
    if (pushedB !== pushedA) return pushedB.localeCompare(pushedA);
    return String(a.name || '').localeCompare(String(b.name || ''));
  });
}

export function pickProfile(raw, fallbackOwner) {
  return {
    login: raw?.login || fallbackOwner,
    name: raw?.name ?? null,
    avatar_url: raw?.avatar_url || '',
    html_url: raw?.html_url || `https://github.com/${encodeURIComponent(fallbackOwner)}`,
    bio: raw?.bio ?? null,
    location: raw?.location ?? null,
    blog: raw?.blog ?? null,
    email: raw?.email ?? null,
    public_repos: Number.isFinite(raw?.public_repos) ? raw.public_repos : 0,
    followers: Number.isFinite(raw?.followers) ? raw.followers : 0,
    following: Number.isFinite(raw?.following) ? raw.following : 0,
  };
}

export function pickRepo(raw) {
  return {
    id: raw.id,
    name: raw.name,
    full_name: raw.full_name,
    html_url: raw.html_url,
    description: raw.description ?? null,
    homepage: raw.homepage ?? null,
    language: raw.language ?? null,
    topics: Array.isArray(raw.topics) ? raw.topics : [],
    stargazers_count: Number.isFinite(raw.stargazers_count) ? raw.stargazers_count : 0,
    forks_count: Number.isFinite(raw.forks_count) ? raw.forks_count : 0,
    open_issues_count: Number.isFinite(raw.open_issues_count) ? raw.open_issues_count : 0,
    fork: Boolean(raw.fork),
    archived: Boolean(raw.archived),
    disabled: Boolean(raw.disabled),
    default_branch: raw.default_branch || 'main',
    pushed_at: raw.pushed_at || '',
    created_at: raw.created_at || '',
    license: raw.license
      ? { spdx_id: raw.license.spdx_id ?? null, name: raw.license.name ?? null }
      : null,
  };
}

export function pickEvent(raw) {
  const payload = {};
  if (raw?.payload?.action) payload.action = raw.payload.action;
  if (raw?.payload?.ref_type) payload.ref_type = raw.payload.ref_type;
  if (raw?.payload?.release) {
    payload.release = {
      tag_name: raw.payload.release.tag_name,
      html_url: raw.payload.release.html_url,
    };
  }
  return {
    id: String(raw?.id || ''),
    type: String(raw?.type || ''),
    repo: { name: String(raw?.repo?.name || '') },
    created_at: String(raw?.created_at || ''),
    payload,
  };
}

export function pickRelease(raw) {
  const assets = Array.isArray(raw?.assets)
    ? raw.assets.map((asset) => ({
        id: asset.id,
        name: asset.name,
        size: Number.isFinite(asset.size) ? asset.size : 0,
        download_count: Number.isFinite(asset.download_count) ? asset.download_count : 0,
        browser_download_url: asset.browser_download_url || '',
      }))
    : [];
  return {
    id: raw.id,
    tag_name: raw.tag_name || '',
    name: raw.name ?? null,
    html_url: raw.html_url || '',
    published_at: raw.published_at || raw.created_at || '',
    prerelease: Boolean(raw.prerelease),
    body: null,
    assets,
  };
}

export function pickCommit(raw) {
  const fullMessage = String(raw?.commit?.message || '');
  const firstLine = fullMessage.split('\n')[0] || '';
  return {
    sha: String(raw?.sha || ''),
    html_url: String(raw?.html_url || ''),
    commit: {
      message: firstLine,
      author: {
        name: String(raw?.commit?.author?.name || 'Unknown'),
        date: String(raw?.commit?.author?.date || ''),
      },
    },
  };
}

export function sanitizeLanguageMap(rawMap) {
  if (!rawMap || typeof rawMap !== 'object' || Array.isArray(rawMap)) return {};
  const cleaned = {};
  for (const [lang, bytes] of Object.entries(rawMap)) {
    if (typeof bytes === 'number' && Number.isFinite(bytes) && bytes > 0) {
      cleaned[lang] = bytes;
    }
  }
  return cleaned;
}

export function buildStaticSnapshot({
  owner,
  profile,
  repos,
  events,
  repoLanguages,
  repoDetails,
  generatedAt = Date.now(),
}) {
  const cleanRepos = Array.isArray(repos)
    ? repos.filter((repo) => repo && typeof repo.name === 'string' && !repo.private).map(pickRepo)
    : [];
  const cleanEvents = Array.isArray(events)
    ? events.filter((event) => event && event.repo?.name).map(pickEvent)
    : [];

  return {
    owner,
    generatedAt,
    profile: pickProfile(profile, owner),
    repos: cleanRepos,
    events: cleanEvents,
    repoLanguages: repoLanguages && typeof repoLanguages === 'object' ? repoLanguages : {},
    repoDetails: repoDetails && typeof repoDetails === 'object' ? repoDetails : {},
  };
}

export async function runWithConcurrency(items, limit, worker) {
  const results = new Array(items.length);
  let nextIndex = 0;
  const workerCount = Math.max(1, Math.min(limit, items.length));

  async function runWorker() {
    while (nextIndex < items.length) {
      const current = nextIndex;
      nextIndex += 1;
      results[current] = await worker(items[current], current);
    }
  }

  await Promise.all(Array.from({ length: workerCount }, () => runWorker()));
  return results;
}
