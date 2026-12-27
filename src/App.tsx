import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { TopBar } from './components/TopBar';
import { HeroSection } from './components/HeroSection';
import { CapabilitiesSection } from './components/CapabilitiesSection';
import { ProjectBento } from './components/ProjectBento';
import { ActivitySection } from './components/ActivitySection';
import { FooterSection } from './components/FooterSection';
import { RepoInspectorModal } from './components/RepoInspectorModal';
import { ProfileReadmeModal } from './components/ProfileReadmeModal';
import type {
  GitHubRepo,
  PortfolioSnapshot,
  RepoLanguageMaps,
  SnapshotSource,
  SortMode,
  ThemeMode,
  ThemePreference,
} from './types/github';
import { fetchAllRepoLanguages, fetchPortfolioSnapshot, GITHUB_OWNER } from './utils/githubApi';
import { filterEligibleRepos, formatActivityFeed, safeExternalUrl } from './utils/githubLogic';
import { DEFAULT_SITE_URL, IS_DEFAULT_OWNER } from './utils/githubOwner';

const THEME_STORAGE_KEY = 'portfolio_theme_v1';
const LEGACY_THEME_STORAGE_KEY = 'tufaful_portfolio_theme_v1';

function getInitialThemePreference(): ThemePreference {
  try {
    const saved =
      localStorage.getItem(THEME_STORAGE_KEY) || localStorage.getItem(LEGACY_THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark' || saved === 'system') {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'system';
}

function getSystemPrefersDark(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return true;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function getRepoSlugFromHash(): string | null {
  const hash = window.location.hash || '';
  const match = hash.match(/^#\/repo\/([^/?#]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

function getIsProfileHash(): boolean {
  return (window.location.hash || '') === '#/profile';
}

export function App() {
  const [themePreference, setThemePreference] = useState<ThemePreference>(getInitialThemePreference);
  const [systemDark, setSystemDark] = useState<boolean>(getSystemPrefersDark);
  const [snapshot, setSnapshot] = useState<PortfolioSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stale, setStale] = useState(false);
  const [source, setSource] = useState<SnapshotSource>('live');
  const [rateLimited, setRateLimited] = useState(false);
  const [resetAt, setResetAt] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [repoLanguageMaps, setRepoLanguageMaps] = useState<RepoLanguageMaps>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('All');
  const [sortMode, setSortMode] = useState<SortMode>('stars');
  const [profileModalOpen, setProfileModalOpen] = useState<boolean>(getIsProfileHash);
  const [inspectedRepoName, setInspectedRepoName] = useState<string | null>(getRepoSlugFromHash);

  const theme: ThemeMode =
    themePreference === 'system' ? (systemDark ? 'dark' : 'light') : themePreference;

  // Listen for live OS/browser Light <-> Dark changes
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (event: MediaQueryListEvent) => {
      setSystemDark(event.matches);
    };
    setSystemDark(mediaQuery.matches);
    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
    mediaQuery.addListener(handleChange);
    return () => mediaQuery.removeListener(handleChange);
  }, []);

  // Sync Tailwind v4 .dark class & colorScheme on <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.style.colorScheme = theme;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, themePreference);
    } catch {
      // Ignore storage errors
    }
  }, [theme, themePreference]);

  const handleToggleTheme = useCallback(() => {
    setThemePreference((prev) => {
      const firstOverride: ThemeMode = systemDark ? 'light' : 'dark';
      const secondOverride: ThemeMode = systemDark ? 'dark' : 'light';
      if (prev === 'system') return firstOverride;
      if (prev === firstOverride) return secondOverride;
      return 'system';
    });
  }, [systemDark]);

  const loadRepoLanguages = useCallback(
    async (repos: GitHubRepo[], force = false, skipNetwork = false) => {
      if (repos.length === 0) return;
      try {
        const langResult = await fetchAllRepoLanguages(repos, { force, skipNetwork });
        if (Object.keys(langResult.repoLanguageMaps).length > 0) {
          setRepoLanguageMaps(langResult.repoLanguageMaps);
        }
      } catch {
        // Fallback gracefully to primary repo language in ProjectBento
      }
    },
    []
  );

  const loadPortfolio = useCallback(
    async (force = false) => {
      if (force) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      try {
        const result = await fetchPortfolioSnapshot({ force });
        setSnapshot(result.data);
        setStale(result.stale);
        setSource(result.source);
        setRateLimited(result.rateLimited);
        setResetAt(result.resetAt);

        const nextEligible = filterEligibleRepos(result.data.repos, GITHUB_OWNER);
        void loadRepoLanguages(nextEligible, force, result.rateLimited);
      } catch {
        setError('Unable to load live GitHub data right now. Please try again in a moment.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [loadRepoLanguages]
  );

  useEffect(() => {
    loadPortfolio(false);
  }, [loadPortfolio]);

  // Sync modals with URL hash for shareable links & back button
  useEffect(() => {
    const handleHashChange = () => {
      setInspectedRepoName(getRepoSlugFromHash());
      setProfileModalOpen(getIsProfileHash());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Keyboard shortcut: Ctrl/Cmd + K focuses repository search
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setProfileModalOpen(false);
        requestAnimationFrame(() => {
          const input = document.getElementById('repo-search') as HTMLInputElement | null;
          input?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          input?.focus({ preventScroll: true });
          input?.select();
        });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const eligibleRepos = useMemo(
    () => filterEligibleRepos(snapshot?.repos ?? [], GITHUB_OWNER),
    [snapshot]
  );

  const activityItems = useMemo(() => {
    const allowed = new Set(eligibleRepos.map((repo) => repo.name));
    return formatActivityFeed(snapshot?.events ?? [], allowed, GITHUB_OWNER, 6);
  }, [snapshot, eligibleRepos]);

  const inspectedRepo = useMemo(() => {
    if (!inspectedRepoName) return null;
    return (
      eligibleRepos.find((repo) => repo.name.toLowerCase() === inspectedRepoName.toLowerCase()) ||
      null
    );
  }, [eligibleRepos, inspectedRepoName]);

  const handleSelectRepo = useCallback((repo: GitHubRepo) => {
    window.location.hash = `#/repo/${encodeURIComponent(repo.name)}`;
    setInspectedRepoName(repo.name);
  }, []);

  const handleCloseInspector = useCallback(() => {
    setInspectedRepoName(null);
    if (window.location.hash.startsWith('#/repo/')) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }, []);

  const handleNavigateProjects = useCallback(() => {
    setProfileModalOpen(false);
    if (window.location.hash === '#/profile') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    const target = document.getElementById('projects');
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleNavigateProfile = useCallback(() => {
    setInspectedRepoName(null);
    window.location.hash = '#/profile';
    setProfileModalOpen(true);
  }, []);

  const handleCloseProfileModal = useCallback(() => {
    setProfileModalOpen(false);
    if (window.location.hash === '#/profile') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }, []);

  const displayName = snapshot?.profile?.name?.trim() || snapshot?.profile?.login || GITHUB_OWNER;

  // Keep document title, canonical URL, SEO tags, OpenGraph, Twitter & JSON-LD aligned with the active GitHub owner & repos
  useEffect(() => {
    const title = IS_DEFAULT_OWNER
      ? `${displayName} — Full-Stack & Android Developer`
      : `${displayName} — Developer Portfolio`;
    document.title = title;
    const desc =
      snapshot?.profile?.bio?.trim() ||
      `Engineering portfolio of ${displayName} synced dynamically from GitHub (${GITHUB_OWNER}).`;
    const canonicalUrl = safeExternalUrl(snapshot?.profile?.blog) || DEFAULT_SITE_URL;
    const githubUrl =
      safeExternalUrl(snapshot?.profile?.html_url) ||
      `https://github.com/${encodeURIComponent(GITHUB_OWNER)}`;

    const skillSet = new Set<string>();
    const repoNames: string[] = [];
    for (const repo of eligibleRepos) {
      if (repo.name && repoNames.length < 10) {
        repoNames.push(repo.name);
      }
      if (repo.language) {
        skillSet.add(repo.language.trim());
      }
      if (Array.isArray(repo.topics)) {
        for (const topic of repo.topics) {
          const cleanTopic = topic.trim();
          if (cleanTopic) {
            skillSet.add(cleanTopic);
          }
        }
      }
    }

    const defaultSkills = IS_DEFAULT_OWNER
      ? [
          'Full-Stack Web Development',
          'Android App Development',
          'Kotlin',
          'React',
          'TypeScript',
          'Offline-First Software',
          'Retail ERP',
          'Point of Sale Systems',
        ]
      : ['Software Engineering', 'Open Source', 'Web Development', 'GitHub Projects'];

    const knowsAbout = Array.from(
      new Set([...skillSet, ...(skillSet.size > 0 ? [] : defaultSkills)])
    ).slice(0, 20);

    const keywordEntries = Array.from(
      new Set([displayName, GITHUB_OWNER, ...knowsAbout.slice(0, 12), ...repoNames.slice(0, 6)])
    );

    const setMeta = (selector: string, attr: 'content' | 'href', value: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute(attr, value);
    };
    setMeta('meta[name="description"]', 'content', desc);
    setMeta('meta[name="author"]', 'content', displayName);
    setMeta('meta[name="keywords"]', 'content', keywordEntries.join(', '));
    setMeta('link[rel="canonical"]', 'href', canonicalUrl);
    setMeta('link[rel="me"]', 'href', githubUrl);
    setMeta('meta[property="og:site_name"]', 'content', displayName);
    setMeta('meta[property="og:title"]', 'content', title);
    setMeta('meta[property="og:description"]', 'content', desc);
    setMeta('meta[property="og:url"]', 'content', canonicalUrl);
    setMeta('meta[property="og:image:alt"]', 'content', title);
    setMeta('meta[name="twitter:title"]', 'content', title);
    setMeta('meta[name="twitter:description"]', 'content', desc);

    const jsonLdEl = document.getElementById('ld-json-profile');
    if (jsonLdEl) {
      const sameAs = Array.from(
        new Set(
          [
            githubUrl,
            IS_DEFAULT_OWNER ? 'https://www.linkedin.com/in/tufaful/' : null,
            safeExternalUrl(snapshot?.profile?.blog),
          ].filter((u): u is string => Boolean(u))
        )
      );
      const hasPart = eligibleRepos.slice(0, 10).map((repo) => ({
        '@type': 'SoftwareSourceCode',
        name: repo.name,
        description: repo.description || `${repo.name} open-source repository by ${displayName}`,
        codeRepository: repo.html_url,
        ...(repo.language ? { programmingLanguage: repo.language } : {}),
        ...(Array.isArray(repo.topics) && repo.topics.length > 0
          ? { keywords: repo.topics.slice(0, 8).join(', ') }
          : {}),
      }));

      jsonLdEl.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'ProfilePage',
        name: title,
        url: canonicalUrl,
        mainEntity: {
          '@type': 'Person',
          name: displayName,
          alternateName: GITHUB_OWNER,
          jobTitle: IS_DEFAULT_OWNER ? 'Full-Stack & Android Developer' : 'Software Developer',
          url: canonicalUrl,
          sameAs,
          knowsAbout,
        },
        ...(hasPart.length > 0 ? { hasPart } : {}),
      });
    }
  }, [
    displayName,
    eligibleRepos,
    snapshot?.profile?.bio,
    snapshot?.profile?.blog,
    snapshot?.profile?.html_url,
  ]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-white text-zinc-900 transition-colors duration-200 dark:bg-zinc-950 dark:text-zinc-100">
        <TopBar
          displayName={displayName}
          theme={theme}
          themePreference={themePreference}
          onToggleTheme={handleToggleTheme}
          onNavigateProjects={handleNavigateProjects}
          onNavigateProfile={handleNavigateProfile}
        />

        <main>
          <HeroSection
            profile={snapshot?.profile ?? null}
            repoCount={eligibleRepos.length}
            onExploreProjects={handleNavigateProjects}
          />

          <CapabilitiesSection />

          <ProjectBento
          repos={eligibleRepos}
          repoLanguageMaps={repoLanguageMaps}
          loading={loading && !snapshot}
          error={error}
          stale={stale}
          source={source}
          rateLimited={rateLimited}
          resetAt={resetAt}
          refreshing={refreshing}
          fetchedAt={snapshot?.fetchedAt ?? null}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedLanguage={selectedLanguage}
          onLanguageChange={setSelectedLanguage}
          sortMode={sortMode}
          onSortChange={setSortMode}
          onRefresh={() => loadPortfolio(true)}
          onSelectRepo={handleSelectRepo}
        />

        <ActivitySection items={activityItems} loading={loading && !snapshot} />
      </main>

      <FooterSection profile={snapshot?.profile ?? null} />

        <RepoInspectorModal
          repo={inspectedRepo}
          prefetchedLanguageMap={inspectedRepo ? repoLanguageMaps[inspectedRepo.name] : undefined}
          onClose={handleCloseInspector}
        />

        <ProfileReadmeModal open={profileModalOpen} onClose={handleCloseProfileModal} />
      </div>
    </MotionConfig>
  );
}

export default App;
