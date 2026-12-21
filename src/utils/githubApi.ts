import type {
  GitHubCommit,
  GitHubEvent,
  GitHubProfile,
  GitHubRelease,
  GitHubRepo,
  LanguageAggregationResult,
  PortfolioSnapshot,
  RepoDetailData,
  RepoLanguageMaps,
  SnapshotResult,
  StaticPortfolioData,
  StaticRepoDetail,
} from '../types/github';
import { FALLBACK_SNAPSHOT } from '../data/fallbackSnapshot';
import { computeLanguageBreakdown } from './githubLogic';
import { GITHUB_OWNER, IS_DEFAULT_OWNER } from './githubOwner';

export { GITHUB_OWNER };
const CACHE_KEY = `gh_dynamic_portfolio_${GITHUB_OWNER}_v2`;
const ALL_LANGS_CACHE_KEY = `gh_all_repo_languages_${GITHUB_OWNER}_v1`;
const DETAIL_CACHE_PREFIX = `gh_repo_detail_${GITHUB_OWNER}_v1_`;
const CACHE_TTL_MS = 30 * 60 * 1000;
const DETAIL_CACHE_TTL_MS = 30 * 60 * 1000;

const API_HEADERS: HeadersInit = {
  Accept: 'application/vnd.github+json',
};

const memoryDetailCache = new Map<string, { data: RepoDetailData; cachedAt: number }>();
let memoryAllLangsCache: { repoLanguageMaps: RepoLanguageMaps; fetchedAt: number } | null = null;
let staticDataPromise: Promise<StaticPortfolioData | null> | null = null;
let staticDataResolved: StaticPortfolioData | null = null;
let preferLiveUntil = 0;

function findRecordEntry<T>(record: Record<string, T> | undefined, repoName: string): T | undefined {
  if (!record) return undefined;
  if (Object.prototype.hasOwnProperty.call(record, repoName)) {
    return record[repoName];
  }
  const lower = repoName.toLowerCase();
  const matchedKey = Object.keys(record).find((key) => key.toLowerCase() === lower);
  return matchedKey ? record[matchedKey] : undefined;
}

function isValidStaticData(payload: unknown): payload is StaticPortfolioData {
  if (!payload || typeof payload !== 'object') return false;
  const candidate = payload as Partial<StaticPortfolioData>;
  if (typeof candidate.owner !== 'string') return false;
  if (candidate.owner.toLowerCase() !== GITHUB_OWNER.toLowerCase()) return false;
  if (typeof candidate.generatedAt !== 'number' || !Number.isFinite(candidate.generatedAt)) {
    return false;
  }
  if (!candidate.profile || typeof candidate.profile !== 'object') return false;
  if (!Array.isArray(candidate.repos)) return false;
  if (!Array.isArray(candidate.events)) return false;
  return true;
}

export async function loadStaticPortfolioData(): Promise<StaticPortfolioData | null> {
  if (staticDataPromise) return staticDataPromise;

  staticDataPromise = (async () => {
    try {
      const response = await fetch('./data.json', { cache: 'no-cache' });
      if (!response.ok) return null;
      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('json')) return null;
      const payload = (await response.json().catch(() => null)) as unknown;
      if (!isValidStaticData(payload)) return null;
      staticDataResolved = payload;
      return payload;
    } catch {
      return null;
    }
  })();

  return staticDataPromise;
}

function readCache(): PortfolioSnapshot | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PortfolioSnapshot;
    if (!parsed?.profile || !Array.isArray(parsed?.repos) || parsed.repos.length === 0) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeCache(snapshot: PortfolioSnapshot): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore storage quota errors
  }
}

function readDetailCache(repoName: string): { data: RepoDetailData; cachedAt: number } | null {
  const key = repoName.toLowerCase();
  const mem = memoryDetailCache.get(key);
  if (mem) return mem;

  try {
    const raw = localStorage.getItem(`${DETAIL_CACHE_PREFIX}${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { data: RepoDetailData; cachedAt: number };
    if (!parsed?.data || !parsed.cachedAt) return null;
    memoryDetailCache.set(key, parsed);
    return parsed;
  } catch {
    return null;
  }
}

function writeDetailCache(repoName: string, data: RepoDetailData): void {
  const entry = { data, cachedAt: Date.now() };
  const key = repoName.toLowerCase();
  memoryDetailCache.set(key, entry);
  try {
    localStorage.setItem(`${DETAIL_CACHE_PREFIX}${key}`, JSON.stringify(entry));
  } catch {
    // Ignore storage quota errors
  }
}

function parseRateLimitInfo(response: Response | null): { limited: boolean; resetAt: number | null } {
  if (!response) return { limited: false, resetAt: null };
  const remaining = response.headers.get('x-ratelimit-remaining');
  const resetHeader = response.headers.get('x-ratelimit-reset');
  const resetAt = resetHeader ? Number(resetHeader) * 1000 : null;
  const limited =
    response.status === 429 ||
    (response.status === 403 && (remaining === '0' || resetHeader !== null));
  return {
    limited,
    resetAt: resetAt && Number.isFinite(resetAt) ? resetAt : null,
  };
}

function buildStaticSnapshot(data: StaticPortfolioData): PortfolioSnapshot {
  return {
    profile: data.profile,
    repos: data.repos,
    events: data.events,
    fetchedAt: data.generatedAt,
  };
}

export async function fetchPortfolioSnapshot(
  options: { force?: boolean } = {}
): Promise<SnapshotResult> {
  const cached = readCache();
  const staticData = await loadStaticPortfolioData();

  if (!options.force) {
    if (staticData) {
      if (
        cached &&
        cached.fetchedAt > staticData.generatedAt &&
        Date.now() - cached.fetchedAt < CACHE_TTL_MS
      ) {
        preferLiveUntil = cached.fetchedAt + CACHE_TTL_MS;
        return {
          data: cached,
          fromCache: true,
          stale: false,
          source: 'cache',
          rateLimited: false,
          resetAt: null,
        };
      }
      return {
        data: buildStaticSnapshot(staticData),
        fromCache: false,
        stale: false,
        source: 'static',
        rateLimited: false,
        resetAt: null,
      };
    }

    if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
      return {
        data: cached,
        fromCache: true,
        stale: false,
        source: 'cache',
        rateLimited: false,
        resetAt: null,
      };
    }
  }

  let profileRes: Response | null = null;
  let reposRes: Response | null = null;
  let eventsRes: Response | null = null;

  try {
    [profileRes, reposRes, eventsRes] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(GITHUB_OWNER)}`, {
        headers: API_HEADERS,
      }).catch(() => null),
      fetch(
        `https://api.github.com/users/${encodeURIComponent(GITHUB_OWNER)}/repos?per_page=100&sort=pushed`,
        { headers: API_HEADERS }
      ).catch(() => null),
      fetch(
        `https://api.github.com/users/${encodeURIComponent(GITHUB_OWNER)}/events/public?per_page=30`,
        { headers: API_HEADERS }
      ).catch(() => null),
    ]);
  } catch {
    // Handled by fallback below
  }

  const profileLimit = parseRateLimitInfo(profileRes);
  const reposLimit = parseRateLimitInfo(reposRes);
  const eventsLimit = parseRateLimitInfo(eventsRes);
  const rateLimited = profileLimit.limited || reposLimit.limited || eventsLimit.limited;
  const resetAt = reposLimit.resetAt || profileLimit.resetAt || eventsLimit.resetAt || null;

  const staticSnapshot = staticData ? buildStaticSnapshot(staticData) : null;
  const baseFallback: PortfolioSnapshot =
    (cached && staticSnapshot
      ? cached.fetchedAt >= staticSnapshot.fetchedAt
        ? cached
        : staticSnapshot
      : cached || staticSnapshot) ||
    (IS_DEFAULT_OWNER
      ? FALLBACK_SNAPSHOT
      : {
          profile: {
            login: GITHUB_OWNER,
            name: GITHUB_OWNER,
            avatar_url: '',
            html_url: `https://github.com/${encodeURIComponent(GITHUB_OWNER)}`,
            bio: null,
            location: null,
            blog: `https://${GITHUB_OWNER}.github.io/`,
            email: null,
            public_repos: 0,
            followers: 0,
            following: 0,
          },
          repos: [],
          events: [],
          fetchedAt: Date.now(),
        });

  let profile: GitHubProfile | null = null;
  if (profileRes && profileRes.ok) {
    profile = (await profileRes.json().catch(() => null)) as GitHubProfile | null;
  }

  let repos: GitHubRepo[] | null = null;
  if (reposRes && reposRes.ok) {
    const parsed = (await reposRes.json().catch(() => null)) as GitHubRepo[] | null;
    repos = Array.isArray(parsed) ? parsed : null;
  }

  let events: GitHubEvent[] | null = null;
  if (eventsRes && eventsRes.ok) {
    const parsed = (await eventsRes.json().catch(() => null)) as GitHubEvent[] | null;
    events = Array.isArray(parsed) ? parsed : null;
  }

  // Full live success
  if (profile && repos) {
    const snapshot: PortfolioSnapshot = {
      profile,
      repos,
      events: events ?? baseFallback.events,
      fetchedAt: Date.now(),
    };
    writeCache(snapshot);
    preferLiveUntil = snapshot.fetchedAt + CACHE_TTL_MS;
    return {
      data: snapshot,
      fromCache: false,
      stale: false,
      source: 'live',
      rateLimited: eventsLimit.limited,
      resetAt: eventsLimit.resetAt,
    };
  }

  // Partial live success (e.g., profile returned 200 while repos hit 403)
  if (profile || repos) {
    const snapshot: PortfolioSnapshot = {
      profile: profile || baseFallback.profile,
      repos: repos || baseFallback.repos,
      events: events || baseFallback.events,
      fetchedAt: repos ? Date.now() : baseFallback.fetchedAt,
    };
    if (repos) writeCache(snapshot);
    return {
      data: snapshot,
      fromCache: !repos,
      stale: !repos,
      source: cached ? 'cache' : staticData ? 'static' : 'snapshot',
      rateLimited,
      resetAt,
    };
  }

  // Zero live responses (e.g., HTTP 403 rate limit or offline) — seamless static/cache fallback
  const fallbackSource =
    cached && (!staticSnapshot || cached.fetchedAt >= staticSnapshot.fetchedAt)
      ? 'cache'
      : staticSnapshot
        ? 'static'
        : 'snapshot';
  return {
    data: baseFallback,
    fromCache: fallbackSource === 'cache',
    stale: fallbackSource !== 'static',
    source: fallbackSource,
    rateLimited,
    resetAt,
  };
}

const README_FILENAME_CANDIDATES = ['README.md', 'readme.md', 'Readme.md', 'README.MD'];

export async function fetchRepoReadmeWithMeta(
  repoName: string,
  branch = 'main'
): Promise<{ content: string | null; branch: string; filename: string }> {
  const encodedOwner = encodeURIComponent(GITHUB_OWNER);
  const encodedRepo = encodeURIComponent(repoName);
  const candidates = branch === 'master' ? ['master', 'main'] : [branch, 'master'];
  const uniqueCandidates = [...new Set(candidates)];

  for (const ref of uniqueCandidates) {
    const encodedRef = encodeURIComponent(ref);
    for (const filename of README_FILENAME_CANDIDATES) {
      const url = `https://raw.githubusercontent.com/${encodedOwner}/${encodedRepo}/${encodedRef}/${filename}`;
      try {
        const res = await fetch(url);
        if (res.ok) {
          return { content: await res.text(), branch: ref, filename };
        }
      } catch {
        // Try next candidate
      }
    }
  }

  // Final fallback: GitHub API resolves any README casing, extension, or default branch name
  try {
    const apiRes = await fetch(
      `https://api.github.com/repos/${encodedOwner}/${encodedRepo}/readme`,
      { headers: API_HEADERS }
    );
    if (apiRes.ok) {
      const meta = (await apiRes.json().catch(() => null)) as {
        name?: string;
        download_url?: string;
        content?: string;
        encoding?: string;
      } | null;
      const filename = meta?.name || 'README.md';
      if (meta?.download_url) {
        const rawRes = await fetch(meta.download_url).catch(() => null);
        if (rawRes && rawRes.ok) {
          const branchMatch = meta.download_url.match(
            /raw\.githubusercontent\.com\/[^/]+\/[^/]+\/([^/]+)\//
          );
          return {
            content: await rawRes.text(),
            branch: branchMatch ? decodeURIComponent(branchMatch[1]) : branch,
            filename,
          };
        }
      }
      if (meta?.content && meta.encoding === 'base64') {
        const binary = atob(meta.content.replace(/\s+/g, ''));
        const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
        const decoded = new TextDecoder('utf-8').decode(bytes);
        return { content: decoded, branch, filename };
      }
    }
  } catch {
    // Gracefully report missing README below
  }

  return { content: null, branch, filename: 'README.md' };
}

export async function fetchRepoReadme(
  repoName: string,
  branch = 'main'
): Promise<string | null> {
  const { content } = await fetchRepoReadmeWithMeta(repoName, branch);
  return content;
}

function readAllLanguagesCache(): { repoLanguageMaps: RepoLanguageMaps; fetchedAt: number } | null {
  if (memoryAllLangsCache) return memoryAllLangsCache;
  try {
    const raw = localStorage.getItem(ALL_LANGS_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { repoLanguageMaps: RepoLanguageMaps; fetchedAt: number };
    if (!parsed?.repoLanguageMaps || !parsed.fetchedAt) return null;
    memoryAllLangsCache = parsed;
    return parsed;
  } catch {
    return null;
  }
}

function writeAllLanguagesCache(repoLanguageMaps: RepoLanguageMaps): void {
  const entry = { repoLanguageMaps, fetchedAt: Date.now() };
  memoryAllLangsCache = entry;
  try {
    localStorage.setItem(ALL_LANGS_CACHE_KEY, JSON.stringify(entry));
  } catch {
    // Ignore storage quota errors
  }
}

function extractSeedMapsFromDetailCache(repos: GitHubRepo[]): RepoLanguageMaps {
  const seeded: RepoLanguageMaps = {};
  for (const repo of repos) {
    const detail = readDetailCache(repo.name);
    if (detail?.data.languages && detail.data.languages.length > 0) {
      const map: Record<string, number> = {};
      for (const slice of detail.data.languages) {
        if (slice.bytes > 0) map[slice.name] = slice.bytes;
      }
      if (Object.keys(map).length > 0) {
        seeded[repo.name] = map;
      }
    }
  }
  return seeded;
}

export async function fetchAllRepoLanguages(
  repos: GitHubRepo[],
  options: { force?: boolean; skipNetwork?: boolean } = {}
): Promise<LanguageAggregationResult> {
  if (repos.length === 0) {
    return {
      repoLanguageMaps: {},
      source: 'primary-fallback',
      rateLimited: false,
      resetAt: null,
      fetchedAt: Date.now(),
    };
  }

  const staticData = staticDataResolved || (await loadStaticPortfolioData());
  const staticLangMaps = staticData?.repoLanguages || {};
  const staticDetails = staticData?.repoDetails || {};

  // Use build-time data.json language maps directly with zero GitHub API calls
  if (!options.force && staticData && Object.keys(staticLangMaps).length > 0) {
    const allCoveredByStatic = repos.every(
      (repo) =>
        Boolean(findRecordEntry(staticLangMaps, repo.name)) ||
        Boolean(findRecordEntry(staticDetails, repo.name))
    );
    if (allCoveredByStatic || options.skipNetwork) {
      const mergedStatic: RepoLanguageMaps = { ...staticLangMaps };
      for (const repo of repos) {
        const match = findRecordEntry(staticLangMaps, repo.name);
        if (match) mergedStatic[repo.name] = match;
      }
      return {
        repoLanguageMaps: mergedStatic,
        source: 'live',
        rateLimited: false,
        resetAt: null,
        fetchedAt: staticData.generatedAt,
      };
    }
  }

  const cached = readAllLanguagesCache();
  const hasEveryRepo = repos.every((repo) => Boolean(cached?.repoLanguageMaps[repo.name]));
  if (!options.force && cached && hasEveryRepo && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    return {
      repoLanguageMaps: cached.repoLanguageMaps,
      source: 'cache',
      rateLimited: false,
      resetAt: null,
      fetchedAt: cached.fetchedAt,
    };
  }

  const merged: RepoLanguageMaps = {
    ...staticLangMaps,
    ...(cached?.repoLanguageMaps || {}),
    ...extractSeedMapsFromDetailCache(repos),
  };

  if (options.skipNetwork) {
    if (Object.keys(merged).length > 0) {
      return {
        repoLanguageMaps: merged,
        source: staticData ? 'live' : 'cache',
        rateLimited: !staticData,
        resetAt: null,
        fetchedAt: cached?.fetchedAt || staticData?.generatedAt || Date.now(),
      };
    }
    return {
      repoLanguageMaps: {},
      source: 'primary-fallback',
      rateLimited: true,
      resetAt: null,
      fetchedAt: Date.now(),
    };
  }

  const reposToFetch = options.force
    ? repos
    : repos.filter(
        (repo) =>
          (!merged[repo.name] || Object.keys(merged[repo.name]).length === 0) &&
          !findRecordEntry(staticDetails, repo.name)
      );

  let rateLimited = false;
  let resetAt: number | null = null;
  let fetchedAny = false;

  if (reposToFetch.length > 0) {
    const encodedOwner = encodeURIComponent(GITHUB_OWNER);
    const results = await Promise.all(
      reposToFetch.map(async (repo) => {
        const res = await fetch(
          `https://api.github.com/repos/${encodedOwner}/${encodeURIComponent(repo.name)}/languages`,
          { headers: API_HEADERS }
        ).catch(() => null);
        return { repoName: repo.name, res };
      })
    );

    for (const { repoName, res } of results) {
      const limit = parseRateLimitInfo(res);
      if (limit.limited) {
        rateLimited = true;
        if (!resetAt && limit.resetAt) resetAt = limit.resetAt;
        continue;
      }
      if (res && res.ok) {
        const rawMap = (await res.json().catch(() => ({}))) as Record<string, number>;
        if (rawMap && typeof rawMap === 'object' && Object.keys(rawMap).length > 0) {
          merged[repoName] = rawMap;
          fetchedAny = true;
        }
      }
    }
  }

  const hasAnyBytes = Object.keys(merged).length > 0;
  if (hasAnyBytes && (fetchedAny || !rateLimited)) {
    writeAllLanguagesCache(merged);
  }

  if (hasAnyBytes) {
    return {
      repoLanguageMaps: merged,
      source: fetchedAny ? 'live' : 'cache',
      rateLimited: staticData ? false : rateLimited,
      resetAt: staticData ? null : resetAt,
      fetchedAt: fetchedAny ? Date.now() : cached?.fetchedAt || staticData?.generatedAt || Date.now(),
    };
  }

  return {
    repoLanguageMaps: {},
    source: 'primary-fallback',
    rateLimited,
    resetAt,
    fetchedAt: Date.now(),
  };
}

export async function fetchRepoDetails(
  repo: GitHubRepo,
  prefetchedLanguageMap?: Record<string, number>
): Promise<RepoDetailData> {
  const staticData = staticDataResolved || (await loadStaticPortfolioData());
  const staticDetail: StaticRepoDetail | undefined = findRecordEntry(
    staticData?.repoDetails,
    repo.name
  );
  const staticLangs = findRecordEntry(staticData?.repoLanguages, repo.name);

  const cached = readDetailCache(repo.name);
  const isLivePreferred = Date.now() < preferLiveUntil;

  // Return cached live details if fresh and non-rate-limited
  if (
    cached &&
    Date.now() - cached.cachedAt < DETAIL_CACHE_TTL_MS &&
    !cached.data.rateLimited &&
    (!staticData || cached.cachedAt >= staticData.generatedAt)
  ) {
    return cached.data;
  }

  const effectivePrefetchedLangs =
    prefetchedLanguageMap && Object.keys(prefetchedLanguageMap).length > 0
      ? prefetchedLanguageMap
      : staticLangs;

  // Zero-API-limit fast path: README loads live via raw.githubusercontent.com;
  // releases, commits, and languages come straight from dist/data.json.
  if (staticDetail && !isLivePreferred) {
    const readmeResult = await fetchRepoReadmeWithMeta(repo.name, repo.default_branch || 'main');
    const computedLanguages =
      effectivePrefetchedLangs && Object.keys(effectivePrefetchedLangs).length > 0
        ? computeLanguageBreakdown(effectivePrefetchedLangs)
        : cached?.data.languages || [];

    return {
      readmeMarkdown: readmeResult.content ?? cached?.data.readmeMarkdown ?? null,
      readmeBranch: readmeResult.branch,
      releases: Array.isArray(staticDetail.releases) ? staticDetail.releases : [],
      commits: Array.isArray(staticDetail.commits) ? staticDetail.commits : [],
      languages: computedLanguages,
      rateLimited: false,
      resetAt: null,
    };
  }

  const encodedOwner = encodeURIComponent(GITHUB_OWNER);
  const encodedRepo = encodeURIComponent(repo.name);
  const hasPrefetchedLangs = Boolean(
    effectivePrefetchedLangs && Object.keys(effectivePrefetchedLangs).length > 0
  );

  // raw.githubusercontent.com has NO 60/hr API rate limit — always try README live!
  const [readmeResult, releasesRes, commitsRes, languagesRes] = await Promise.all([
    fetchRepoReadmeWithMeta(repo.name, repo.default_branch || 'main'),
    fetch(`https://api.github.com/repos/${encodedOwner}/${encodedRepo}/releases?per_page=6`, {
      headers: API_HEADERS,
    }).catch(() => null),
    fetch(`https://api.github.com/repos/${encodedOwner}/${encodedRepo}/commits?per_page=8`, {
      headers: API_HEADERS,
    }).catch(() => null),
    hasPrefetchedLangs
      ? Promise.resolve(null)
      : fetch(`https://api.github.com/repos/${encodedOwner}/${encodedRepo}/languages`, {
          headers: API_HEADERS,
        }).catch(() => null),
  ]);

  const relLimit = parseRateLimitInfo(releasesRes);
  const comLimit = parseRateLimitInfo(commitsRes);
  const langLimit = parseRateLimitInfo(languagesRes);
  const rawRateLimited = relLimit.limited || comLimit.limited || langLimit.limited;
  const resetAt = relLimit.resetAt || comLimit.resetAt || langLimit.resetAt || null;

  const releasesOk = Boolean(releasesRes && releasesRes.ok);
  const commitsOk = Boolean(commitsRes && commitsRes.ok);

  const releases: GitHubRelease[] = releasesOk
    ? ((await releasesRes!.json().catch(() => [])) as GitHubRelease[])
    : cached?.data.releases.length
      ? cached.data.releases
      : staticDetail?.releases || [];
  const commits: GitHubCommit[] = commitsOk
    ? ((await commitsRes!.json().catch(() => [])) as GitHubCommit[])
    : cached?.data.commits.length
      ? cached.data.commits
      : staticDetail?.commits || [];
  const rawLanguages: Record<string, number> = hasPrefetchedLangs
    ? effectivePrefetchedLangs!
    : languagesRes && languagesRes.ok
      ? ((await languagesRes.json().catch(() => ({}))) as Record<string, number>)
      : {};

  const computedLanguages =
    Object.keys(rawLanguages).length > 0
      ? computeLanguageBreakdown(rawLanguages)
      : cached?.data.languages || [];

  // Hide rate-limit error banner when static data.json gracefully supplied releases & commits
  const effectiveRateLimited = staticDetail ? false : rawRateLimited;

  const detailData: RepoDetailData = {
    readmeMarkdown: readmeResult.content ?? cached?.data.readmeMarkdown ?? null,
    readmeBranch: readmeResult.branch,
    releases: Array.isArray(releases) ? releases : [],
    commits: Array.isArray(commits) ? commits : [],
    languages: computedLanguages,
    rateLimited: effectiveRateLimited,
    resetAt: effectiveRateLimited ? resetAt : null,
  };

  if (!rawRateLimited && releasesOk && commitsOk) {
    writeDetailCache(repo.name, detailData);
  }

  return detailData;
}
