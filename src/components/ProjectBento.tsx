import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  GitFork,
  Globe,
  RefreshCw,
  Search,
  Star,
  X,
} from 'lucide-react';
import caseShopErpImg from '../assets/images/case_shop_erp.webp';
import caseRentLedgerImg from '../assets/images/case_rent_ledger.webp';
import caseExpenseManagerImg from '../assets/images/case_expense_manager.webp';
import caseAttendGateImg from '../assets/images/case_attend_gate.webp';
import type {
  GitHubRepo,
  RepoLanguageMaps,
  SnapshotSource,
  SortMode,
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
import { IS_DEFAULT_OWNER } from '../utils/githubOwner';

interface FlagshipMeta {
  repoName: string;
  title: string;
  category: string;
  image: string;
  imageAlt: string;
  summary: string;
  stack: string;
}

const FLAGSHIP_CASES: FlagshipMeta[] = [
  {
    repoName: 'Shop-Management-Pro',
    title: 'Shop Management Pro',
    category: 'Retail ERP & POS',
    image: caseShopErpImg,
    imageAlt: 'Minimalist retail point-of-sale tablet and receipt printer studio render',
    summary:
      'Complete offline-first store operations platform covering sales billing, inventory control, supplier purchases, customer ledgers, payroll, and business reporting.',
    stack: 'JavaScript · Offline-First · ERP · POS',
  },
  {
    repoName: 'RentLedger',
    title: 'RentLedger',
    category: 'Rental Accounting · Android',
    image: caseRentLedgerImg,
    imageAlt: 'Minimalist architectural apartment building with matte black smartphone',
    summary:
      '100% offline property management and double-entry accounting app with 15 financial reports, PDF/CSV/XLSX exports, AES-256 backups, and English/Bengali UI.',
    stack: 'Kotlin · Jetpack Compose · Room',
  },
  {
    repoName: 'Expense-Manager',
    title: 'Expense Manager',
    category: 'Personal Finance · Android',
    image: caseExpenseManagerImg,
    imageAlt: 'Minimalist flat-lay of obsidian smartphone with financial charts and grid notebook',
    summary:
      'Offline-first double-entry expense tracker featuring multi-currency budgets, splits, debt tracking, EN/BN voice & OCR entry, and AES-256-GCM backups.',
    stack: 'Kotlin · Compose · OCR · Room',
  },
  {
    repoName: 'AttendGate',
    title: 'AttendGate',
    category: 'Biometric Attendance · Android',
    image: caseAttendGateImg,
    imageAlt: 'Minimalist wall-mounted matte graphite biometric facial verification terminal',
    summary:
      'AI-powered offline biometric attendance terminal with FaceNet recognition, anti-spoofing, multi-modal verification, employee management, and encrypted backups.',
    stack: 'Kotlin · FaceNet · TFLite · Biometrics',
  },
];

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
  onRefresh: () => void;
  onSelectRepo: (repo: GitHubRepo) => void;
}

export const ProjectBento: React.FC<ProjectBentoProps> = ({
  repos,
  repoLanguageMaps,
  loading,
  error,
  rateLimited,
  refreshing,
  searchQuery,
  onSearchChange,
  selectedLanguage,
  onLanguageChange,
  sortMode,
  onSortChange,
  onRefresh,
  onSelectRepo,
}) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const languages = useMemo(
    () => getAvailableLanguages(repos, repoLanguageMaps),
    [repos, repoLanguageMaps]
  );

  const hasActiveFilter = searchQuery.trim().length > 0 || selectedLanguage !== 'All';

  const flagshipItems = useMemo(() => {
    if (!IS_DEFAULT_OWNER) return [];
    return FLAGSHIP_CASES.map((meta) => {
      const repo = repos.find((r) => r.name.toLowerCase() === meta.repoName.toLowerCase());
      return repo ? { meta, repo } : null;
    }).filter((item): item is { meta: FlagshipMeta; repo: GitHubRepo } => item !== null);
  }, [repos]);

  const flagshipNames = useMemo(
    () => new Set(flagshipItems.map((item) => item.repo.name.toLowerCase())),
    [flagshipItems]
  );

  const showFlagship = !hasActiveFilter && flagshipItems.length > 0;

  const visibleRepos = useMemo(() => {
    const filtered = filterReposByQueryAndLanguage(
      repos,
      searchQuery,
      selectedLanguage,
      repoLanguageMaps
    );
    const sorted = sortRepos(filtered, sortMode);
    if (showFlagship) {
      return sorted.filter((repo) => !flagshipNames.has(repo.name.toLowerCase()));
    }
    return sorted;
  }, [repos, searchQuery, selectedLanguage, repoLanguageMaps, sortMode, showFlagship, flagshipNames]);

  return (
    <section
      id="projects"
      className="scroll-mt-20 border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950"
    >
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50">
              Selected Work
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600 sm:text-[0.95rem] dark:text-zinc-400">
              Shipped business systems and open-source repositories synced with GitHub. Open any project for live documentation, releases, and commits.
            </p>
          </div>
        </div>

        {/* Flagship Case Studies (2x2 Swiss Editorial Grid) */}
        {showFlagship && (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            {flagshipItems.map(({ meta, repo }, idx) => {
              const demoUrl = safeExternalUrl(repo.homepage);
              const repoUrl = safeExternalUrl(repo.html_url);
              const hasFailed = failedImages[meta.repoName];

              return (
                <motion.article
                  key={repo.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.42,
                    delay: idx * 0.05,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  onClick={() => onSelectRepo(repo)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      onSelectRepo(repo);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`Inspect case study: ${meta.title}`}
                  className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white transition-[border-color,transform] duration-200 ease-out hover:-translate-y-0.5 hover:border-blue-500/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:border-zinc-800 dark:bg-zinc-900/40 dark:hover:border-blue-500/60"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900">
                    {!hasFailed ? (
                      <img
                        src={meta.image}
                        alt={meta.imageAlt}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [meta.repoName]: true }))
                        }
                        className="h-full w-full object-cover object-center transition-transform duration-300 ease-out group-hover:scale-[1.025]"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-zinc-100 p-6 dark:bg-zinc-900">
                        <span className="font-display text-lg font-bold text-zinc-400 dark:text-zinc-600">
                          {meta.title}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                            {meta.category}
                          </p>
                          <h3 className="font-display mt-1 text-xl font-bold tracking-tight text-zinc-950 transition-colors group-hover:text-blue-600 sm:text-[1.35rem] dark:text-zinc-50 dark:group-hover:text-blue-400">
                            {meta.title}
                          </h3>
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
                              aria-label={`Open live site for ${meta.title}`}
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
                              aria-label={`Open ${meta.title} on GitHub`}
                              title="GitHub repository"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                            >
                              <ArrowUpRight className="h-4 w-4" />
                            </a>
                          )}
                        </div>
                      </div>

                      <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                        {meta.summary}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between gap-3 border-t border-zinc-100 pt-4 text-xs text-zinc-500 dark:border-zinc-800/80 dark:text-zinc-400">
                      <span className="truncate font-mono text-[11px]">{meta.stack}</span>
                      <span className="shrink-0 whitespace-nowrap font-medium text-blue-600 transition-colors group-hover:text-blue-500 dark:text-blue-400">
                        Inspect
                      </span>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}

        {/* Minimal Linear-Style Workspace Toolbar */}
        <div
          className={`${showFlagship ? 'mt-14' : 'mt-8'} flex flex-col gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 sm:p-3.5 dark:border-zinc-800 dark:bg-zinc-900/40`}
        >
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative min-w-0 flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400"
                aria-hidden="true"
              />
              <input
                id="repo-search"
                type="search"
                value={searchQuery}
                onChange={(event) => onSearchChange(event.target.value)}
                placeholder="Search projects…"
                aria-label="Search repositories"
                className="h-10 w-full rounded-lg border border-zinc-200 bg-white pr-14 pl-10 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500"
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

            <div className="flex items-center gap-2">
              <label className="sr-only" htmlFor="repo-sort">
                Sort repositories
              </label>
              <select
                id="repo-sort"
                value={sortMode}
                onChange={(event) => onSortChange(event.target.value as SortMode)}
                className="h-10 min-w-[148px] flex-1 rounded-lg border border-zinc-200 bg-white px-3 text-sm font-medium text-zinc-700 focus:border-blue-500 focus:outline-none sm:flex-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200"
              >
                <option value="stars">Most starred</option>
                <option value="updated">Recently updated</option>
                <option value="name">Alphabetical</option>
              </select>

              <button
                type="button"
                onClick={onRefresh}
                disabled={refreshing}
                aria-label="Refresh repositories from GitHub"
                title="Refresh from GitHub"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 transition-colors duration-150 hover:bg-zinc-100 disabled:opacity-60 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {languages.length > 0 && (
            <div
              role="tablist"
              aria-label="Filter by programming language"
              className="flex flex-wrap items-center gap-1.5 border-t border-zinc-200/80 pt-3 dark:border-zinc-800/80"
            >
              <button
                type="button"
                role="tab"
                aria-selected={selectedLanguage === 'All'}
                onClick={() => onLanguageChange('All')}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 ${
                  selectedLanguage === 'All'
                    ? 'bg-zinc-950 text-white dark:bg-zinc-50 dark:text-zinc-950'
                    : 'text-zinc-600 hover:bg-zinc-200/60 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'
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
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 ${
                      active
                        ? 'bg-blue-600 text-white'
                        : 'text-zinc-600 hover:bg-zinc-200/60 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'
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

        {/* Repository Directory & States */}
        <div className="mt-6">
          <>
              {error && !repos.length && (
                <div className="rounded-2xl border border-zinc-200 bg-zinc-50 px-6 py-12 text-center dark:border-zinc-800 dark:bg-zinc-900/40">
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
                  className="grid grid-cols-1 gap-6 md:grid-cols-2"
                  aria-busy="true"
                  aria-label="Loading repositories"
                >
                  {Array.from({ length: 4 }).map((_, index) => (
                    <div
                      key={index}
                      className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/40"
                    >
                      <div className="aspect-[16/10] animate-pulse bg-zinc-100 dark:bg-zinc-800" />
                      <div className="p-6">
                        <div className="h-5 w-1/2 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
                        <div className="mt-3 h-4 w-full animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
                        <div className="mt-2 h-4 w-4/5 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {!loading && !error && repos.length === 0 && (
                <div className="rounded-2xl border border-zinc-200 bg-zinc-50 px-6 py-14 text-center dark:border-zinc-800 dark:bg-zinc-900/40">
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">
                    {rateLimited
                      ? 'Unable to reach GitHub right now. Try refreshing in a moment or open Profile README from the menu.'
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

              {!loading && repos.length > 0 && !showFlagship && visibleRepos.length === 0 && (
                <div className="rounded-2xl border border-zinc-200 bg-zinc-50 px-6 py-14 text-center dark:border-zinc-800 dark:bg-zinc-900/40">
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

              {/* Additional / Filtered Repositories */}
              {visibleRepos.length > 0 && (
                <div>
                  {showFlagship && (
                    <div className="mb-5 flex items-baseline justify-between gap-4 border-b border-zinc-200 pb-3 dark:border-zinc-800">
                      <h3 className="font-display text-lg font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                        More Open-Source Projects
                      </h3>
                      <span className="tabular-nums font-mono text-xs text-zinc-500 dark:text-zinc-400">
                        {visibleRepos.length} repositories
                      </span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {visibleRepos.map((repo) => {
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
                          className="group flex cursor-pointer flex-col justify-between rounded-xl border border-zinc-200 bg-white p-5 transition-[border-color,background-color,transform] duration-150 ease-out hover:-translate-y-0.5 hover:border-blue-500/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:border-zinc-800 dark:bg-zinc-900/40 dark:hover:border-blue-500/60 dark:hover:bg-zinc-900/70"
                        >
                          <div>
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <h4 className="font-display truncate text-base font-bold tracking-tight text-zinc-950 transition-colors group-hover:text-blue-600 dark:text-zinc-50 dark:group-hover:text-blue-400">
                                  {prettifyRepoTitle(repo.name)}
                                </h4>
                                <p className="font-mono mt-0.5 truncate text-[11px] text-zinc-500 dark:text-zinc-400">
                                  {repo.full_name}
                                </p>
                              </div>

                              <div
                                className="flex shrink-0 items-center gap-0.5"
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
                                    <Globe className="h-3.5 w-3.5" />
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
                                    <ArrowUpRight className="h-3.5 w-3.5" />
                                  </a>
                                )}
                              </div>
                            </div>

                            <p
                              className={`mt-3 line-clamp-3 text-sm leading-relaxed ${
                                repo.description?.trim()
                                  ? 'text-zinc-600 dark:text-zinc-400'
                                  : 'italic text-zinc-400 dark:text-zinc-500'
                              }`}
                            >
                              {repo.description?.trim() || 'No description provided on GitHub yet.'}
                            </p>
                          </div>

                          <div className="mt-5 flex items-center justify-between gap-2 border-t border-zinc-100 pt-3.5 text-[11px] text-zinc-500 dark:border-zinc-800/80 dark:text-zinc-400">
                            <div className="flex min-w-0 items-center gap-2">
                              {repo.language && (
                                <span className="inline-flex shrink-0 items-center gap-1.5 font-medium text-zinc-700 dark:text-zinc-300">
                                  <span
                                    className="h-1.5 w-1.5 rounded-full"
                                    style={{ backgroundColor: getLanguageColor(repo.language) }}
                                    aria-hidden="true"
                                  />
                                  {repo.language}
                                </span>
                              )}
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums inline-flex shrink-0 items-center gap-1">
                                <Star className="h-3 w-3" aria-hidden="true" />
                                {repo.stargazers_count}
                              </span>
                              {repo.forks_count > 0 && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="tabular-nums inline-flex shrink-0 items-center gap-1">
                                    <GitFork className="h-3 w-3" aria-hidden="true" />
                                    {repo.forks_count}
                                  </span>
                                </>
                              )}
                            </div>

                            <span className="font-mono shrink-0 text-zinc-500 dark:text-zinc-400">
                              {formatShortDate(repo.pushed_at)}
                            </span>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              )}
          </>
        </div>
      </div>
    </section>
  );
};
