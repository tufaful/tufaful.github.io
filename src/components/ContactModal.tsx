import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Github,
  Linkedin,
  Mail,
  X,
} from 'lucide-react';
import { IS_DEFAULT_OWNER } from '../utils/githubOwner';
import { WhatsAppIcon } from './WhatsAppIcon';

interface ContactModalProps {
  open: boolean;
  onClose: () => void;
  displayName: string;
  avatarUrl: string | null;
  profileUrl: string;
  linkedInUrl?: string;
  whatsAppUrl?: string;
  profileEmail?: string;
  summary: string;
}

// Keep default email split so it is only assembled when the user opens the contact modal.
const DEFAULT_EMAIL_USER = 'tufaful.inbox';
const DEFAULT_EMAIL_DOMAIN = 'gmail.com';

export const ContactModal: React.FC<ContactModalProps> = ({
  open,
  onClose,
  displayName,
  avatarUrl,
  profileUrl,
  linkedInUrl,
  whatsAppUrl,
  profileEmail,
  summary,
}) => {
  const [copied, setCopied] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  useEffect(() => {
    if (!open) {
      setCopied(false);
      return;
    }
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

  const resolvedEmail =
    profileEmail?.trim() || (IS_DEFAULT_OWNER ? `${DEFAULT_EMAIL_USER}@${DEFAULT_EMAIL_DOMAIN}` : '');

  const handleCopyEmail = async () => {
    if (!resolvedEmail) return;
    try {
      await navigator.clipboard.writeText(resolvedEmail);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard permissions are blocked
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-zinc-950/70 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="flex max-h-[94dvh] w-full max-w-md flex-col overflow-hidden rounded-t-2xl border border-zinc-200 bg-white shadow-2xl sm:max-h-[88dvh] sm:rounded-2xl dark:border-zinc-800 dark:bg-zinc-950"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Compact Fixed Header */}
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-zinc-200 px-5 py-4 sm:px-6 dark:border-zinc-800">
          <div className="flex min-w-0 items-center gap-3">
            {avatarUrl && !avatarFailed && (
              <img
                src={avatarUrl}
                alt={displayName}
                width={40}
                height={40}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="h-10 w-10 shrink-0 rounded-full border border-zinc-200 object-cover object-center dark:border-zinc-800"
              />
            )}
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-blue-600 dark:text-blue-400">Contact</p>
              <h2
                id="contact-modal-title"
                className="font-display truncate text-lg font-bold tracking-tight text-zinc-950 dark:text-zinc-50"
              >
                {displayName}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close contact dialog"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-50"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:px-6 sm:py-6">
          <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{summary}</p>

          {/* Email Action Card */}
          {resolvedEmail && (
            <div className="mt-5 rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
              <div className="flex items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                <Mail className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <span>Email</span>
              </div>
              <p className="mt-1.5 break-all font-mono text-sm font-medium text-zinc-950 dark:text-zinc-50">
                {resolvedEmail}
              </p>
              <div className="mt-3.5 flex items-center gap-2.5">
                <a
                  href={`mailto:${resolvedEmail}`}
                  className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Send Email</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Direct Channels */}
          <div className="mt-5 divide-y divide-zinc-200 rounded-xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {whatsAppUrl && (
              <a
                href={whatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between px-4 py-3.5 text-sm transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-900/60"
              >
                <span className="flex items-center gap-3">
                  <WhatsAppIcon className="h-4 w-4 text-zinc-500 transition-colors group-hover:text-blue-600 dark:text-zinc-400 dark:group-hover:text-blue-400" />
                  <span>
                    <span className="block font-medium text-zinc-950 dark:text-zinc-50">
                      WhatsApp
                    </span>
                    <span className="block text-xs text-zinc-500 dark:text-zinc-400">
                      Direct message
                    </span>
                  </span>
                </span>
                <ArrowUpRight
                  className="h-4 w-4 text-zinc-400 transition-colors group-hover:text-blue-600 dark:group-hover:text-blue-400"
                  aria-hidden="true"
                />
              </a>
            )}

            {linkedInUrl && (
              <a
                href={linkedInUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between px-4 py-3.5 text-sm transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-900/60"
              >
                <span className="flex items-center gap-3">
                  <Linkedin
                    className="h-4 w-4 text-zinc-500 transition-colors group-hover:text-blue-600 dark:text-zinc-400 dark:group-hover:text-blue-400"
                    aria-hidden="true"
                  />
                  <span>
                    <span className="block font-medium text-zinc-950 dark:text-zinc-50">
                      LinkedIn
                    </span>
                    <span className="block text-xs text-zinc-500 dark:text-zinc-400">
                      Professional profile
                    </span>
                  </span>
                </span>
                <ArrowUpRight
                  className="h-4 w-4 text-zinc-400 transition-colors group-hover:text-blue-600 dark:group-hover:text-blue-400"
                  aria-hidden="true"
                />
              </a>
            )}

            <a
              href={profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between px-4 py-3.5 text-sm transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-900/60"
            >
              <span className="flex items-center gap-3">
                <Github
                  className="h-4 w-4 text-zinc-500 transition-colors group-hover:text-blue-600 dark:text-zinc-400 dark:group-hover:text-blue-400"
                  aria-hidden="true"
                />
                <span>
                  <span className="block font-medium text-zinc-950 dark:text-zinc-50">GitHub</span>
                  <span className="block text-xs text-zinc-500 dark:text-zinc-400">
                    Code & open source
                  </span>
                </span>
              </span>
              <ArrowUpRight
                className="h-4 w-4 text-zinc-400 transition-colors group-hover:text-blue-600 dark:group-hover:text-blue-400"
                aria-hidden="true"
              />
            </a>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
