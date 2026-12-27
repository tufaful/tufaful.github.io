import React, { useState } from 'react';
import { Github, Linkedin, Mail } from 'lucide-react';
import profileAvatarImg from '../assets/images/profile_tufaful_avatar.webp';
import type { GitHubProfile } from '../types/github';
import { GITHUB_OWNER, IS_DEFAULT_OWNER } from '../utils/githubOwner';
import { safeExternalUrl } from '../utils/githubLogic';
import { ContactModal } from './ContactModal';
import { WhatsAppIcon } from './WhatsAppIcon';

interface FooterSectionProps {
  profile: GitHubProfile | null;
}

const LINKEDIN_URL = 'https://www.linkedin.com/in/tufaful/';
const WHATSAPP_URL = 'https://wa.me/tufaful';

export const FooterSection: React.FC<FooterSectionProps> = ({ profile }) => {
  const [contactOpen, setContactOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const displayName = profile?.name?.trim() || profile?.login || GITHUB_OWNER;
  const profileUrl =
    safeExternalUrl(profile?.html_url) || `https://github.com/${encodeURIComponent(GITHUB_OWNER)}`;
  const avatarUrl = IS_DEFAULT_OWNER ? profileAvatarImg : safeExternalUrl(profile?.avatar_url);

  const footerSummary = IS_DEFAULT_OWNER
    ? 'Available for custom business software, offline-first Android applications, and full-stack web projects.'
    : profile?.bio?.trim() ||
      `Explore shipped projects, live documentation, and recent activity from @${GITHUB_OWNER}.`;

  return (
    <footer id="contact" className="scroll-mt-20 bg-white dark:bg-zinc-950">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-6 sm:py-14 lg:px-8">
        <div className="flex flex-col justify-between gap-7 md:flex-row md:items-center">
          <div className="flex min-w-0 items-center gap-4">
            {avatarUrl && !avatarFailed && (
              <img
                src={avatarUrl}
                alt={displayName}
                width={48}
                height={48}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="h-12 w-12 shrink-0 rounded-full border border-zinc-200 object-cover object-center dark:border-zinc-800"
              />
            )}
            <div className="min-w-0">
              <h2 className="font-display text-2xl font-bold tracking-[-0.03em] text-zinc-950 sm:text-[1.75rem] dark:text-zinc-50">
                Let’s build something reliable.
              </h2>
              <p className="mt-1 max-w-lg text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {footerSummary}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 md:shrink-0">
            <button
              type="button"
              onClick={() => setContactOpen(true)}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium whitespace-nowrap text-white transition-colors duration-150 hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              <span>Get in Touch</span>
            </button>

            <div className="flex items-center gap-2">
              {IS_DEFAULT_OWNER && (
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  title="WhatsApp"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 transition-colors duration-150 hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:bg-zinc-900 dark:hover:text-zinc-50"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                </a>
              )}

              {IS_DEFAULT_OWNER && (
                <a
                  href={LINKEDIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  title="LinkedIn"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 transition-colors duration-150 hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:bg-zinc-900 dark:hover:text-zinc-50"
                >
                  <Linkedin className="h-4 w-4" aria-hidden="true" />
                </a>
              )}

              <a
                href={profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                title="GitHub"
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 transition-colors duration-150 hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:bg-zinc-900 dark:hover:text-zinc-50"
              >
                <Github className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 pt-6 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>
              © <span className="tabular-nums">{new Date().getFullYear()}</span> {displayName}
            </span>
            <span aria-hidden="true">·</span>
            <span>Bangladesh</span>
          </p>
          <p className="flex items-center gap-1.5">
            <span>Released under the</span>
            <a
              href="https://github.com/tufaful/tufaful.github.io/blob/main/LICENSE"
              target="_blank"
              rel="noopener noreferrer"
              className="whitespace-nowrap font-medium text-zinc-700 underline decoration-zinc-300 underline-offset-4 transition-colors duration-150 hover:text-blue-600 hover:decoration-blue-500 dark:text-zinc-300 dark:decoration-zinc-700 dark:hover:text-blue-400 dark:hover:decoration-blue-400"
            >
              MIT License
            </a>
          </p>
        </div>
      </div>

      <ContactModal
        open={contactOpen}
        onClose={() => setContactOpen(false)}
        displayName={displayName}
        avatarUrl={avatarUrl}
        profileUrl={profileUrl}
        linkedInUrl={IS_DEFAULT_OWNER ? LINKEDIN_URL : undefined}
        whatsAppUrl={IS_DEFAULT_OWNER ? WHATSAPP_URL : undefined}
        profileEmail={profile?.email ?? undefined}
        summary={footerSummary}
      />
    </footer>
  );
};
