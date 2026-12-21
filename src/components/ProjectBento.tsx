import React, { useMemo } from 'react';
import {
  ArrowUpRight,
  FileText,
  GitFork,
  Globe,
  LayoutGrid,
  Monitor,
  Moon,
  RefreshCw,
  Search,
  Star,
  Sun,
  X,
} from 'lucide-react';
import type {
  GitHubRepo,
  RepoLanguageMaps,
  SnapshotSource,
  SortMode,
  ThemeMode,
  ThemePreference,
  ViewMode,
} from '../types/github';
import {
  filterReposByQueryAndLanguage,
  formatShortDate,
  getAvailableLanguages,
  getLanguageColor,
  prettifyRepoTitle,
  safeExternalUrl,
  sortRepos,
} from '../utils/githubLogic';
import { ProfileReadmeView } from './ProfileReadmeView';

interface ProjectBentoProps {
  repos: GitHubRepo[];
  repoLanguageMaps: RepoLanguageMaps;
  loading: boolean;
  error: string | null;
  stale: boolean;
  source: SnapshotSource;
  rateLimited: boolean;
  resetAt: number | null;
  refreshing: boolean;
  fetchedAt: number | null;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedLanguage: string;
  onLanguageChange: (language: string) => void;
  sortMode: SortMode;
  onSortChange: (mode: SortMode) => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  theme: ThemeMode;
  themePreference: ThemePreference;
  onToggleTheme: () => void;
  onRefresh: () => void;
  onSelectRepo: (repo: GitHubRepo) => void;
}

export const ProjectBento: React.FC<ProjectBentoProps> = ({
  repos,
  repoLanguageMaps,
  loading,
  error,
  stale,
  source,
  rateLimited,
  resetAt,
  refreshing,
  fetchedAt,
  searchQuery,
  onSearchChange,
  selectedLanguage,
  onLanguageChange,
  sortMode,
  onSortChange,
  viewMode,
  onViewModeChange,
  theme,
  themePreference,
  onToggleTheme,
  onRefresh,
  onSelectRepo,
}) => {
  const languages = useMemo(
    () => getAvailableLanguages(repos, repoLanguageMaps),
    [repos, repoLanguageMaps]
  );

  const visibleRepos = useMemo(() => {
    const filtered = filterReposByQueryAndLanguage(
      repos,
      searchQuery,
      selectedLanguage,
      repoLanguageMaps
    );
    return sortRepos(filtered, sortMode);
  }, [repos, searchQuery, selectedLanguage, repoLanguageMaps, sortMode]);

  const lastSyncedLabel = fetchedAt
    ? (() => {
        const d = new Date(fetchedAt);
        const now = new Date();
        const sameDay =
          d.getFullYear() === now.getFullYear() &&
          d.getMonth() === now.getMonth() &&
          d.getDate() === now.getDate();
        if (sameDay) {
          return d.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
          });
        }
        return d.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        });
      })()
    : null;

  const resetMins =
    rateLimited && resetAt && resetAt > Date.now()
      ? Math.max(1, Math.ceil((resetAt - Date.now()) / 60000))
      : null;

  const statusText = (() => {
    if (rateLimited && (stale || (source !== 'live' && source !== 'static'))) {
      return resetMins
        ? `Snapshot · API limit resets in ~${resetMins}m`
        : 'Snapshot · GitHub API rate-limited';
    }
    if (source === 'static') {
      return lastSyncedLabel ? `Synced · ${lastSyncedLabel}` : 'Synced';
    }
    if (source === 'snapshot') {
      return lastSyncedLabel ? `Snapshot · ${lastSyncedLabel}` : 'Snapshot';
    }
    if (stale && lastSyncedLabel) {
      return `Cached snapshot · ${lastSyncedLabel}`;
    }
    if (source === 'cache' && lastSyncedLabel) {
      return `Cached · ${lastSyncedLabel}`;
    }
    return lastSyncedLabel ? `Synced · ${lastSyncedLabel}` : null;
  })();

  const hasActiveFilter = searchQuery.trim().length > 0 || selectedLanguage !== 'All';

  return (
    <section id="projects" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-14 sm:px-6 sm:py-16 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50">
            Selected Projects
          </h2>
          <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">
            Production software and open-source systems synced from GitHub. Select any project for docs, releases, and commits.
          </p>
        </div>

        {statusText && (
          <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
            {statusText}
          </p>
        )}
      </div>

      {/* Workspace toolbar: Search, Sort, View Switch, Theme Toggle, Refresh */}
      <div className="mt-7 flex flex-col gap-3 rounded-2xl border border-zinc-200 bg-white p-3 sm:p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400"
              aria-hidden="true"
            />
            <input
              id="repo-search"
              type="search"
              value={searchQuery}
              onChange={(event) => {
                if (viewMode !== 'bento') onViewModeChange('bento');
                onSearchChange(event.target.value);
              }}
              placeholder="Search projects…"
              aria-label="Search repositories"
              className="h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 pr-16 pl-10 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none dark:border-zinc-700/80 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search query"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : (
              <kbd className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 font-mono text-[11px] font-medium text-zinc-400 sm:block dark:text-zinc-500">
                ⌘K
              </kbd>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
            <label className="sr-only" htmlFor="repo-sort">
              Sort repositories
            </label>
            <select
              id="repo-sort"
              value={sortMode}
              onChange={(event) => onSortChange(event.target.value as SortMode)}
              className="h-10 min-w-[140px] flex-1 rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-sm font-medium text-zinc-700 focus:border-blue-500 focus:outline-none sm:flex-none dark:border-zinc-700/80 dark:bg-zinc-950 dark:text-zinc-200"
            >
              <option value="stars">Most starred</option>
              <option value="updated">Recently updated</option>
              <option value="name">Alphabetical</option>
            </select>

            <div className="flex shrink-0 items-center gap-2 sm:order-3">
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={
                  themePreference === 'system'
                    ? `Theme: Auto (${theme === 'dark' ? 'Dark' : 'Light'}). Switch theme`
                    : themePreference === 'light'
                      ? 'Theme: Light. Switch theme'
                      : 'Theme: Dark. Switch theme'
                }
                title={
                  themePreference === 'system'
                    ? `Auto (${theme === 'dark' ? 'Dark' : 'Light'}) — click to switch`
                    : themePreference === 'light'
                      ? 'Light theme — click to switch'
                      : 'Dark theme — click for Auto'
                }
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-700 transition-colors duration-150 hover:bg-zinc-100 dark:border-zinc-700/80 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                {themePreference === 'system' ? (
                  <Monitor className="h-4 w-4" aria-hidden="true" />
                ) : themePreference === 'light' ? (
                  <Sun className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Moon className="h-4 w-4" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={onRefresh}
                disabled={refreshing}
                aria-label="Refresh repositories from GitHub"
                title="Refresh from GitHub"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-700 transition-colors duration-150 hover:bg-zinc-100 disabled:opacity-60 dark:border-zinc-700/80 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              </button>
            </div>

            <div
              role="group"
              aria-label="Workspace view mode"
              className="inline-flex h-10 w-full shrink-0 rounded-lg border border-zinc-200 bg-zinc-100 p-0.5 sm:order-2 sm:w-auto dark:border-zinc-700/80 dark:bg-zinc-950"
            >
              <button
                type="button"
                onClick={() => onViewModeChange('bento')}
                aria-pressed={viewMode === 'bento'}
                className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 text-xs font-medium whitespace-nowrap transition-colors duration-150 sm:flex-none ${
                  viewMode === 'bento'
                    ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                    : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Bento Grid</span>
              </button>
              <button
                type="button"
                onClick={() => onViewModeChange('readme')}
                aria-pressed={viewMode === 'readme'}
                className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 text-xs font-medium whitespace-nowrap transition-colors duration-150 sm:flex-none ${
                  viewMode === 'readme'
                    ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                    : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Profile README</span>
              </button>
            </div>
          </div>
        </div>

        {viewMode === 'bento' && languages.length > 0 && (
          <div
            role="tablist"
            aria-label="Filter by programming language"
            className="flex flex-wrap items-center gap-1.5 border-t border-zinc-100 pt-3 dark:border-zinc-800/80"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedLanguage === 'All'}
              onClick={() => onLanguageChange('All')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 ${
                selectedLanguage === 'All'
                  ? 'bg-zinc-950 text-zinc-50 dark:bg-zinc-50 dark:text-zinc-950'
                  : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'
              }`}
            >
              All <span className="tabular-nums opacity-70">({repos.length})</span>
            </button>
            {languages.map((lang) => {
              const active = selectedLanguage === lang.name;
              return (
                <button
                  key={lang.name}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onLanguageChange(lang.name)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 ${
                    active
                      ? 'bg-blue-600 text-white'
                      : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'
                  }`}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: active ? '#ffffff' : getLanguageColor(lang.name) }}
                    aria-hidden="true"
                  />
                  <span>{lang.name}</span>
                  <span className="tabular-nums opacity-75">({lang.count})</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Main Content Area */}
      <div className="mt-6">
        {viewMode === 'readme' ? (
          <ProfileReadmeView />
        ) : (
          <>
            {error && !repos.length && (
              <div className="rounded-2xl border border-zinc-200 bg-white px-6 py-12 text-center dark:border-zinc-800 dark:bg-zinc-900/50">
                <p className="text-sm text-zinc-700 dark:text-zinc-300">{error}</p>
                <button
                  type="button"
                  onClick={onRefresh}
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500"
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  <span>Retry</span>
                </button>
              </div>
            )}

            {loading && !repos.length && (
              <div
                className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
                aria-busy="true"
                aria-label="Loading repositories"
              >
                {Array.from({ length: 6 }).map((_, index) => (
                  <div
                    key={index}
                    className={`rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/40 ${
                      index === 0 ? 'md:col-span-2' : ''
                    }`}
                  >
                    <div className="h-5 w-1/2 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
                    <div className="mt-4 h-4 w-full animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
                    <div className="mt-2 h-4 w-4/5 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
                    <div className="mt-8 h-3 w-2/3 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
                  </div>
                ))}
              </div>
            )}

            {!loading && !error && repos.length === 0 && (
              <div className="rounded-2xl border border-zinc-200 bg-white px-6 py-14 text-center dark:border-zinc-800 dark:bg-zinc-900/50">
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  {rateLimited
                    ? 'GitHub API rate limit reached. Try refreshing in a moment or switch to the Profile README tab.'
                    : 'No eligible public repositories found yet.'}
                </p>
                <button
                  type="button"
                  onClick={onRefresh}
                  className="mt-4 inline-flex items-center gap-2 rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  <span>Retry</span>
                </button>
              </div>
            )}

            {!loading && repos.length > 0 && visibleRepos.length === 0 && (
              <div className="rounded-2xl border border-zinc-200 bg-white px-6 py-14 text-center dark:border-zinc-800 dark:bg-zinc-900/50">
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  No repositories match your current search or language filter.
                </p>
                {hasActiveFilter && (
                  <button
                    type="button"
                    onClick={() => {
                      onSearchChange('');
                      onLanguageChange('All');
                    }}
                    className="mt-4 inline-flex items-center rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            )}

            {visibleRepos.length > 0 && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12">
                {visibleRepos.map((repo, index) => {
                  const bentoSpanClass =
                    visibleRepos.length === 1
                      ? 'md:col-span-2 lg:col-span-12'
                      : !hasActiveFilter && visibleRepos.length === 6
                        ? [
                            'lg:col-span-7',
                            'lg:col-span-5',
                            'lg:col-span-5',
                            'lg:col-span-7',
                            'lg:col-span-6',
                            'lg:col-span-6',
                          ][index] || 'lg:col-span-6'
                        : !hasActiveFilter && index === 0 && visibleRepos.length === 5
                          ? 'lg:col-span-8'
                          : !hasActiveFilter && visibleRepos.length === 5 && index === 1
                            ? 'lg:col-span-4'
                            : !hasActiveFilter && visibleRepos.length === 5
                              ? 'lg:col-span-4'
                              : visibleRepos.length % 2 === 1 && index === 0
                                ? 'md:col-span-2 lg:col-span-12'
                                : 'lg:col-span-6';
                  const isLead = index === 0 && !hasActiveFilter && visibleRepos.length >= 3;
                  const demoUrl = safeExternalUrl(repo.homepage);
                  const repoUrl = safeExternalUrl(repo.html_url);

                  return (
                    <article
                      key={repo.id}
                      onClick={() => onSelectRepo(repo)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          onSelectRepo(repo);
                        }
                      }}
                      role="button"
                      tabIndex={0}
                      aria-label={`Inspect ${prettifyRepoTitle(repo.name)}`}
                      className={`group flex cursor-pointer flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-6 transition-[border-color,background-color,transform] duration-150 ease-out hover:-translate-y-0.5 hover:border-blue-500/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-blue-500/60 dark:hover:bg-zinc-900/80 ${bentoSpanClass}`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0">
                            <h3
                              className={`font-display font-bold tracking-tight text-zinc-950 transition-colors group-hover:text-blue-600 dark:text-zinc-50 dark:group-hover:text-blue-400 ${
                                isLead ? 'text-xl sm:text-[1.75rem]' : 'text-lg sm:text-xl'
                              }`}
                            >
                              {prettifyRepoTitle(repo.name)}
                            </h3>
                            <p className="font-mono mt-0.5 truncate text-xs text-zinc-500 dark:text-zinc-400">
                              {repo.full_name}
                            </p>
                          </div>

                          <div
                            className="flex shrink-0 items-center gap-1"
                            onClick={(event) => event.stopPropagation()}
                          >
                            {demoUrl && (
                              <a
                                href={demoUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`Open live site for ${repo.name}`}
                                title="Live site"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-blue-600 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-blue-400"
                              >
                                <Globe className="h-4 w-4" />
                              </a>
                            )}
                            {repoUrl && (
                              <a
                                href={repoUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`Open ${repo.name} on GitHub`}
                                title="GitHub repository"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                              >
                                <ArrowUpRight className="h-4 w-4" />
                              </a>
                            )}
                          </div>
                        </div>

                        <p
                          className={`mt-4 leading-relaxed ${
                            repo.description?.trim()
                              ? 'text-zinc-600 dark:text-zinc-400'
                              : 'italic text-zinc-400 dark:text-zinc-500'
                          } ${isLead ? 'max-w-2xl text-[0.95rem]' : 'line-clamp-4 text-sm'}`}
                        >
                          {repo.description?.trim() || 'No description provided on GitHub yet.'}
                        </p>
                      </div>

                      <div className="mt-6 flex items-center justify-between gap-3 border-t border-zinc-100 pt-4 text-[11px] text-zinc-500 sm:text-xs dark:border-zinc-800/80 dark:text-zinc-400">
                        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                          {repo.language && (
                            <span className="inline-flex shrink-0 items-center gap-1.5 font-medium text-zinc-700 dark:text-zinc-300">
                              <span
                                className="h-2 w-2 rounded-full"
                                style={{ backgroundColor: getLanguageColor(repo.language) }}
                                aria-hidden="true"
                              />
                              {repo.language}
                            </span>
                          )}
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums inline-flex shrink-0 items-center gap-1">
                            <Star className="h-3.5 w-3.5" aria-hidden="true" />
                            {repo.stargazers_count}
                          </span>
                          {repo.forks_count > 0 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums inline-flex shrink-0 items-center gap-1">
                                <GitFork className="h-3.5 w-3.5" aria-hidden="true" />
                                {repo.forks_count}
                              </span>
                            </>
                          )}
                          <span className="hidden sm:inline" aria-hidden="true">·</span>
                          <span className="font-mono hidden shrink-0 sm:inline">
                            {formatShortDate(repo.pushed_at)}
                          </span>
                        </div>

                        <span className="shrink-0 whitespace-nowrap font-medium text-blue-600 transition-colors group-hover:text-blue-500 dark:text-blue-400">
                          Inspect
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};
