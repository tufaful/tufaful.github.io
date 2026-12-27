import React, { useEffect, useState } from 'react';
import { ExternalLink, RefreshCw } from 'lucide-react';
import { fetchRepoReadmeWithMeta, GITHUB_OWNER } from '../utils/githubApi';
import { renderSafeReadmeHtml } from '../utils/markdown';

interface ProfileReadmeViewProps {
  embedded?: boolean;
}

export const ProfileReadmeView: React.FC<ProfileReadmeViewProps> = ({ embedded = false }) => {
  const [markdown, setMarkdown] = useState<string | null>(null);
  const [readmeBranch, setReadmeBranch] = useState<string>('main');
  const [readmeFilename, setReadmeFilename] = useState<string>('README.md');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    fetchRepoReadmeWithMeta(GITHUB_OWNER, 'main')
      .then(({ content, branch, filename }) => {
        if (!active) return;
        if (!content) {
          setError('Could not load the live GitHub profile README.');
        } else {
          setMarkdown(content);
          setReadmeBranch(branch);
          setReadmeFilename(filename);
        }
      })
      .catch(() => {
        if (!active) return;
        setError('Unable to reach GitHub right now.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [attempt]);

  const renderedHtml = markdown
    ? renderSafeReadmeHtml(markdown, GITHUB_OWNER, GITHUB_OWNER, readmeBranch)
    : '';

  return (
    <div
      className={
        embedded
          ? ''
          : 'rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/50'
      }
    >
      {!embedded && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 px-5 py-3.5 sm:px-7 dark:border-zinc-800">
          <p className="font-mono text-xs text-zinc-600 dark:text-zinc-400">
            {GITHUB_OWNER}/{GITHUB_OWNER} · {readmeFilename}
          </p>
          <a
            href={`https://github.com/${encodeURIComponent(GITHUB_OWNER)}/${encodeURIComponent(GITHUB_OWNER)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 transition-colors hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
          >
            <span>View source on GitHub</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      )}

      <div className={embedded ? '' : 'p-5 sm:p-8 lg:p-10'}>
        {loading && (
          <div className="space-y-4" aria-busy="true" aria-label="Loading profile README">
            <div className="h-8 w-2/3 animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-800" />
            <div className="h-4 w-full animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
            <div className="h-4 w-5/6 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
            <div className="h-4 w-4/5 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
            <div className="mt-6 h-32 w-full animate-pulse rounded-xl bg-zinc-200 dark:bg-zinc-800" />
          </div>
        )}

        {!loading && error && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">{error}</p>
            <button
              type="button"
              onClick={() => setAttempt((prev) => prev + 1)}
              className="mt-4 inline-flex items-center gap-2 rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {!loading && !error && renderedHtml && (
          <article
            className="readme-prose text-zinc-700 dark:text-zinc-300"
            dangerouslySetInnerHTML={{ __html: renderedHtml }}
          />
        )}
      </div>
    </div>
  );
};
