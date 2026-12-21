import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Download,
  GitCommit,
  GitFork,
  Globe,
  Star,
  Tag,
  X,
} from 'lucide-react';
import type { GitHubRepo, RepoDetailData } from '../types/github';
import { fetchRepoDetails, GITHUB_OWNER } from '../utils/githubApi';
import {
  formatBytes,
  formatShortDate,
  prettifyRepoTitle,
  safeExternalUrl,
} from '../utils/githubLogic';
import { renderSafeReadmeHtml } from '../utils/markdown';

interface RepoInspectorModalProps {
  repo: GitHubRepo | null;
  prefetchedLanguageMap?: Record<string, number>;
  onClose: () => void;
}

type InspectorTab = 'readme' | 'releases' | 'commits';

export const RepoInspectorModal: React.FC<RepoInspectorModalProps> = ({
  repo,
  prefetchedLanguageMap,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<InspectorTab>('readme');
  const [details, setDetails] = useState<RepoDetailData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!repo) return;
    setActiveTab('readme');
    setDetails(null);
    setLoading(true);

    let active = true;
    fetchRepoDetails(repo, prefetchedLanguageMap)
      .then((data) => {
        if (active) setDetails(data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [repo, prefetchedLanguageMap]);

  useEffect(() => {
    if (!repo) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [repo, onClose]);

  if (!repo) return null;

  const demoUrl = safeExternalUrl(repo.homepage);
  const repoUrl = safeExternalUrl(repo.html_url);
  const readmeHtml = details?.readmeMarkdown
    ? renderSafeReadmeHtml(
        details.readmeMarkdown,
        GITHUB_OWNER,
        repo.name,
        details.readmeBranch || repo.default_branch || 'main'
      )
    : '';
  const resetMins =
    details?.rateLimited && details.resetAt && details.resetAt > Date.now()
      ? Math.max(1, Math.ceil((details.resetAt - Date.now()) / 60000))
      : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-zinc-950/70 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="repo-inspector-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-t-2xl border border-zinc-200 bg-white shadow-2xl sm:max-h-[88vh] sm:rounded-2xl dark:border-zinc-800 dark:bg-zinc-950"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="border-b border-zinc-200 px-5 py-5 sm:px-7 dark:border-zinc-800">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                {repo.full_name}
              </p>
              <h2
                id="repo-inspector-title"
                className="font-display mt-1 text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50"
              >
                {prettifyRepoTitle(repo.name)}
              </h2>
              {repo.description && (
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {repo.description}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close inspector"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-50"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-600 dark:text-zinc-400">
              {repo.language && <span className="font-medium text-zinc-900 dark:text-zinc-200">{repo.language}</span>}
              <span aria-hidden="true">·</span>
              <span className="tabular-nums inline-flex items-center gap-1">
                <Star className="h-3.5 w-3.5" aria-hidden="true" />
                {repo.stargazers_count}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums inline-flex items-center gap-1">
                <GitFork className="h-3.5 w-3.5" aria-hidden="true" />
                {repo.forks_count}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">Updated {formatShortDate(repo.pushed_at)}</span>
            </div>

            {Array.isArray(repo.topics) && repo.topics.length > 0 && (
              <p className="w-full text-xs font-mono text-zinc-500 dark:text-zinc-400">
                Topics: {repo.topics.slice(0, 6).join(' · ')}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2.5">
              {demoUrl && (
                <a
                  href={demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 px-3.5 py-2 text-xs font-medium text-zinc-800 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-900"
                >
                  <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Live Demo</span>
                </a>
              )}
              {repoUrl && (
                <a
                  href={repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-500"
                >
                  <span>Open on GitHub</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>

          {/* Language Breakdown Bar */}
          {details && details.languages.length > 0 && (
            <div className="mt-5">
              <div className="flex h-2 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                {details.languages.map((slice) => (
                  <div
                    key={slice.name}
                    style={{
                      width: `${Math.max(slice.percent, 1)}%`,
                      backgroundColor: slice.color,
                    }}
                    title={`${slice.name}: ${slice.percent}%`}
                  />
                ))}
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-600 dark:text-zinc-400">
                {details.languages.map((slice) => (
                  <span key={slice.name} className="inline-flex items-center gap-1.5">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: slice.color }}
                      aria-hidden="true"
                    />
                    <span className="font-medium text-zinc-800 dark:text-zinc-200">{slice.name}</span>
                    <span className="tabular-nums font-mono">{slice.percent}%</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Inspector Tabs */}
          <div
            role="tablist"
            aria-label="Repository inspector sections"
            className="mt-5 flex items-center gap-6 border-t border-zinc-100 pt-3 dark:border-zinc-800/80"
          >
            {(
              [
                { id: 'readme', label: 'README' },
                {
                  id: 'releases',
                  label:
                    details && (!details.rateLimited || details.releases.length > 0)
                      ? `Releases (${details.releases.length})`
                      : 'Releases',
                },
                {
                  id: 'commits',
                  label:
                    details && (!details.rateLimited || details.commits.length > 0)
                      ? `Recent Commits (${details.commits.length})`
                      : 'Recent Commits',
                },
              ] as { id: InspectorTab; label: string }[]
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`border-b-2 pb-1 text-xs font-semibold transition-colors sm:text-sm ${
                    active
                      ? 'border-blue-600 text-zinc-950 dark:border-blue-400 dark:text-zinc-50'
                      : 'border-transparent text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-7">
          {loading && (
            <div className="space-y-3" aria-busy="true">
              <div className="h-6 w-1/2 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-4 w-full animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-4 w-5/6 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-24 w-full animate-pulse rounded-xl bg-zinc-200 dark:bg-zinc-800" />
            </div>
          )}

          {!loading && activeTab === 'readme' && (
            <>
              {readmeHtml ? (
                <article
                  className="readme-prose text-zinc-700 dark:text-zinc-300"
                  dangerouslySetInnerHTML={{ __html: readmeHtml }}
                />
              ) : (
                <p className="py-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
                  No README.md found for this repository yet.
                </p>
              )}
            </>
          )}

          {!loading && activeTab === 'releases' && (
            <div className="space-y-4">
              {!details?.releases.length ? (
                <div className="py-10 text-center">
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    {details?.rateLimited
                      ? `GitHub API rate limit reached${resetMins ? ` (resets in ~${resetMins} min)` : ''}. Live README is available in the README tab.`
                      : 'No published releases yet for this repository.'}
                  </p>
                  {details?.rateLimited && repoUrl && (
                    <a
                      href={`${repoUrl}/releases`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400"
                    >
                      <span>View releases directly on GitHub</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  )}
                </div>
              ) : (
                details.releases.map((release) => {
                  const releaseUrl = safeExternalUrl(release.html_url);
                  return (
                    <div
                      key={release.id}
                      className="rounded-xl border border-zinc-200 p-4 sm:p-5 dark:border-zinc-800"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Tag className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                          <h3 className="font-display text-base font-bold text-zinc-950 dark:text-zinc-50">
                            {release.name || release.tag_name}
                          </h3>
                          <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                            {release.tag_name}
                          </span>
                        </div>
                        <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                          {formatShortDate(release.published_at)}
                        </span>
                      </div>

                      {release.assets.length > 0 && (
                        <ul className="mt-4 divide-y divide-zinc-100 rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
                          {release.assets.map((asset) => {
                            const assetUrl = safeExternalUrl(asset.browser_download_url);
                            return (
                              <li
                                key={asset.id}
                                className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 text-sm"
                              >
                                <div className="min-w-0">
                                  <p className="truncate font-mono text-xs font-medium text-zinc-800 dark:text-zinc-200">
                                    {asset.name}
                                  </p>
                                  <p className="tabular-nums text-xs text-zinc-500 dark:text-zinc-400">
                                    {formatBytes(asset.size)} · {asset.download_count} downloads
                                  </p>
                                </div>
                                {assetUrl && (
                                  <a
                                    href={assetUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-zinc-950 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-600 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-blue-500 dark:hover:text-white"
                                  >
                                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Download</span>
                                  </a>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      )}

                      {releaseUrl && (
                        <div className="mt-3">
                          <a
                            href={releaseUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400"
                          >
                            <span>View release notes on GitHub</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {!loading && activeTab === 'commits' && (
            <div>
              {!details?.commits.length ? (
                <div className="py-10 text-center">
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    {details?.rateLimited
                      ? `GitHub API rate limit reached${resetMins ? ` (resets in ~${resetMins} min)` : ''}. Live README is available in the README tab.`
                      : 'No recent commits available.'}
                  </p>
                  {details?.rateLimited && repoUrl && (
                    <a
                      href={`${repoUrl}/commits`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400"
                    >
                      <span>View commits directly on GitHub</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  )}
                </div>
              ) : (
                <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {details.commits.map((commit) => {
                    const firstLine = (commit.commit.message || '').split('\n')[0];
                    const commitUrl = safeExternalUrl(commit.html_url);
                    return (
                      <li key={commit.sha} className="flex items-start justify-between gap-4 py-3.5">
                        <div className="flex min-w-0 items-start gap-3">
                          <GitCommit
                            className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400"
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            {commitUrl ? (
                              <a
                                href={commitUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block truncate text-sm font-medium text-zinc-900 hover:text-blue-600 dark:text-zinc-100 dark:hover:text-blue-400"
                              >
                                {firstLine}
                              </a>
                            ) : (
                              <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                                {firstLine}
                              </p>
                            )}
                            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                              {commit.commit.author.name} ·{' '}
                              <span className="font-mono">{commit.sha.slice(0, 7)}</span>
                            </p>
                          </div>
                        </div>
                        <span className="font-mono shrink-0 text-xs text-zinc-500 dark:text-zinc-400">
                          {formatShortDate(commit.commit.author.date)}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
