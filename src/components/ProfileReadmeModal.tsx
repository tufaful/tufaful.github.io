import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { ExternalLink, X } from 'lucide-react';
import { GITHUB_OWNER } from '../utils/githubApi';
import { ProfileReadmeView } from './ProfileReadmeView';

interface ProfileReadmeModalProps {
  open: boolean;
  onClose: () => void;
}

export const ProfileReadmeModal: React.FC<ProfileReadmeModalProps> = ({ open, onClose }) => {
  useEffect(() => {
    if (!open) return;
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
  }, [open, onClose]);

  if (!open) return null;

  const repoUrl = `https://github.com/${encodeURIComponent(GITHUB_OWNER)}/${encodeURIComponent(GITHUB_OWNER)}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-zinc-950/70 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-readme-modal-title"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="flex max-h-[94dvh] w-full max-w-4xl flex-col overflow-hidden rounded-t-2xl border border-zinc-200 bg-white shadow-2xl sm:max-h-[88dvh] sm:rounded-2xl dark:border-zinc-800 dark:bg-zinc-950"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-zinc-200 px-5 py-4 sm:px-7 sm:py-5 dark:border-zinc-800">
          <div className="min-w-0">
            <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
              {GITHUB_OWNER}/{GITHUB_OWNER} · README.md
            </p>
            <h2
              id="profile-readme-modal-title"
              className="font-display mt-1 text-xl font-bold tracking-tight text-zinc-950 sm:text-2xl dark:text-zinc-50"
            >
              Profile README
            </h2>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <a
              href={repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open profile README on GitHub"
              title="Open on GitHub"
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium whitespace-nowrap text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 sm:px-3 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
            >
              <span className="hidden sm:inline">Open on GitHub</span>
              <ExternalLink className="h-4 w-4 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close profile README modal"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-50"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Scrollable README Content */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:px-8 sm:py-8">
          <ProfileReadmeView embedded />
        </div>
      </motion.div>
    </div>
  );
};
