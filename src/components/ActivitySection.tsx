import React from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import type { ActivityItem } from '../types/github';
import { formatShortDate, prettifyRepoTitle } from '../utils/githubLogic';

interface ActivitySectionProps {
  items: ActivityItem[];
  loading: boolean;
}

export const ActivitySection: React.FC<ActivitySectionProps> = ({ items, loading }) => {
  return (
    <section
      id="activity"
      className="scroll-mt-20 border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950"
    >
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="max-w-xl">
          <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50">
            Recent Activity
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600 sm:text-[0.95rem] dark:text-zinc-400">
            Latest public releases, new repositories, and code updates.
          </p>
        </div>

        <div className="mt-8">
          {loading && !items.length && (
            <div className="divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="flex items-center justify-between py-4">
                  <div className="h-4 w-2/3 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
                  <div className="h-4 w-20 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
                </div>
              ))}
            </div>
          )}

          {!loading && items.length === 0 && (
            <p className="border-y border-zinc-200 py-8 text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
              No recent public updates right now.
            </p>
          )}

          {items.length > 0 && (
            <ol className="divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
              {items.map((item, idx) => {
                const kindLabel =
                  item.kind === 'release'
                    ? 'Release'
                    : item.kind === 'create'
                      ? 'Repository'
                      : 'Update';

                return (
                  <motion.li
                    key={item.id}
                    initial={{ opacity: 0, y: 8 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.35,
                      delay: idx * 0.03,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  >
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group grid grid-cols-1 items-center gap-1.5 py-4 transition-colors duration-150 hover:bg-zinc-100/70 sm:grid-cols-12 sm:gap-4 sm:px-3 dark:hover:bg-zinc-900/50"
                    >
                      <span className="font-mono text-xs text-zinc-500 sm:col-span-2 dark:text-zinc-400">
                        {kindLabel}
                      </span>

                      <span className="flex min-w-0 items-center gap-2 text-sm text-zinc-600 sm:col-span-8 dark:text-zinc-400">
                        <span className="truncate font-semibold text-zinc-950 transition-colors group-hover:text-blue-600 dark:text-zinc-50 dark:group-hover:text-blue-400">
                          {prettifyRepoTitle(item.repoName)}
                        </span>
                        <span className="shrink-0 text-zinc-400" aria-hidden="true">
                          ·
                        </span>
                        <span className="truncate">{item.label}</span>
                        <ArrowUpRight
                          className="h-3.5 w-3.5 shrink-0 opacity-0 transition-opacity duration-150 group-hover:opacity-100"
                          aria-hidden="true"
                        />
                      </span>

                      <time
                        dateTime={item.isoDate}
                        className="font-mono tabular-nums text-xs text-zinc-500 sm:col-span-2 sm:text-right dark:text-zinc-400"
                      >
                        {formatShortDate(item.isoDate)}
                      </time>
                    </a>
                  </motion.li>
                );
              })}
            </ol>
          )}
        </div>
      </div>
    </section>
  );
};
