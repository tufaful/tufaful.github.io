import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import profileHeroImg from '../assets/images/profile_tufaful_hero.webp';
import swissHeroImg from '../assets/images/swiss_hero_workspace.webp';
import type { GitHubProfile } from '../types/github';
import { DEFAULT_SITE_HOST, GITHUB_OWNER, IS_DEFAULT_OWNER } from '../utils/githubOwner';
import { safeExternalUrl } from '../utils/githubLogic';

interface HeroSectionProps {
  profile: GitHubProfile | null;
  repoCount: number;
  onExploreProjects?: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  profile,
  repoCount,
  onExploreProjects,
}) => {
  const [imageFailed, setImageFailed] = useState(false);

  const displayName = profile?.name?.trim() || profile?.login || GITHUB_OWNER;
  const heroVisualUrl = IS_DEFAULT_OWNER ? profileHeroImg : swissHeroImg;
  const profileUrl =
    safeExternalUrl(profile?.html_url) || `https://github.com/${encodeURIComponent(GITHUB_OWNER)}`;

  const kickerText = IS_DEFAULT_OWNER
    ? 'Independent Software Developer · Bangladesh'
    : profile?.location?.trim()
      ? `Software Developer · ${profile.location.trim()}`
      : 'Software Developer · GitHub Portfolio';

  const leadCopy = IS_DEFAULT_OWNER
    ? 'I design and engineer offline-first Android apps, retail ERP platforms, and full-stack business software built for real daily operations.'
    : profile?.bio?.trim() ||
      `Production software, documentation, releases, and source code synced directly from @${GITHUB_OWNER}.`;

  const metrics = IS_DEFAULT_OWNER
    ? [
        {
          label: 'Public Repositories',
          value: repoCount > 0 ? String(repoCount) : '9',
          detail: 'Synced from GitHub',
        },
        {
          label: 'Core Stack',
          value: 'Kotlin · TypeScript',
          detail: 'Compose · Room · React',
        },
        {
          label: 'Primary Focus',
          value: 'Offline-First',
          detail: 'ERP · POS · Ledgers',
        },
        {
          label: 'Availability',
          value: 'Open for Work',
          detail: 'Remote & Custom Projects',
        },
      ]
    : [
        {
          label: 'Public Repositories',
          value: String(repoCount),
          detail: 'Synced from GitHub',
        },
        {
          label: 'Followers',
          value: String(profile?.followers ?? 0),
          detail: 'GitHub community',
        },
        {
          label: 'Location',
          value: profile?.location?.trim() || 'Remote',
          detail: 'Primary base',
        },
        {
          label: 'Source',
          value: `@${GITHUB_OWNER}`,
          detail: 'Open-source profile',
        },
      ];

  return (
    <section
      id="top"
      className="swiss-grid-bg border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950"
    >
      <div className="mx-auto max-w-7xl px-5 pt-8 pb-0 sm:px-6 sm:pt-10 lg:px-8 lg:pt-12">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-center lg:col-span-7"
          >
            <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
              {kickerText}
            </p>

            <h1 className="font-display mt-5 max-w-2xl text-[clamp(2.35rem,4.4vw,3.9rem)] leading-[1.04] font-bold tracking-[-0.035em] text-zinc-950 dark:text-zinc-50">
              {IS_DEFAULT_OWNER
                ? 'Offline-first Android & business software engineered to last.'
                : `${displayName} — Software built directly in the open.`}
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-600 sm:text-[1.0625rem] dark:text-zinc-400">
              {leadCopy}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <a
                href="#projects"
                onClick={(event) => {
                  if (onExploreProjects) {
                    event.preventDefault();
                    onExploreProjects();
                  }
                }}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium whitespace-nowrap text-white transition-colors duration-150 hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
              >
                <span>Explore Work</span>
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <a
                href={profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium whitespace-nowrap text-zinc-700 underline decoration-zinc-300 underline-offset-4 transition-colors duration-150 hover:text-zinc-950 hover:decoration-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:text-zinc-300 dark:decoration-zinc-700 dark:hover:text-white dark:hover:decoration-white"
              >
                <span>GitHub</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>

              {IS_DEFAULT_OWNER && (
                <a
                  href="https://www.linkedin.com/in/tufaful/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium whitespace-nowrap text-zinc-700 underline decoration-zinc-300 underline-offset-4 transition-colors duration-150 hover:text-zinc-950 hover:decoration-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:text-zinc-300 dark:decoration-zinc-700 dark:hover:text-white dark:hover:decoration-white"
                >
                  <span>LinkedIn</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center lg:col-span-5 lg:items-end"
          >
            <div className="w-full max-w-[360px] overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100 lg:max-w-[350px] xl:max-w-[380px] dark:border-zinc-800 dark:bg-zinc-900">
              <div className="relative aspect-[4/5] w-full overflow-hidden">
                {!imageFailed ? (
                  <img
                    src={heroVisualUrl}
                    alt={
                      IS_DEFAULT_OWNER
                        ? `${displayName} — Full-Stack Web and Android Developer`
                        : 'Minimalist developer workspace'
                    }
                    width={720}
                    height={900}
                    decoding="async"
                    fetchPriority="high"
                    referrerPolicy="no-referrer"
                    onError={() => setImageFailed(true)}
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-zinc-100 p-8 dark:bg-zinc-900">
                    <p className="font-mono text-xs tracking-widest text-zinc-500 dark:text-zinc-400">
                      {DEFAULT_SITE_HOST}
                    </p>
                  </div>
                )}
              </div>

              {IS_DEFAULT_OWNER && (
                <div className="flex items-center justify-between gap-3 border-t border-zinc-200 bg-white px-4 py-3 text-xs dark:border-zinc-800 dark:bg-zinc-950">
                  <span className="font-medium text-zinc-950 dark:text-zinc-100">
                    {displayName}
                  </span>
                  <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                    @{GITHUB_OWNER}
                  </span>
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* Full-width Swiss Hairline Proof Strip */}
        <div className="mt-8 grid grid-cols-2 divide-zinc-200 border-t border-zinc-200 md:grid-cols-4 md:divide-x lg:mt-10 dark:divide-zinc-800 dark:border-zinc-800">
          {metrics.map((metric, index) => (
            <div
              key={metric.label}
              className={`py-5 ${
                index % 2 === 1 ? 'pl-5 md:pl-6' : 'pr-4 md:pr-6'
              } ${index > 0 ? 'md:pl-6' : 'md:pl-0'} ${
                index >= 2 ? 'border-t border-zinc-200 md:border-t-0 dark:border-zinc-800' : ''
              }`}
            >
              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                {metric.label}
              </p>
              <p className="font-display tabular-nums mt-1.5 text-lg font-bold tracking-tight text-zinc-950 sm:text-xl dark:text-zinc-50">
                {metric.value}
              </p>
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-500">{metric.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
