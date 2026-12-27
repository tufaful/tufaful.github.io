import React, { useState } from 'react';
import { Menu, Monitor, Moon, Sun, X } from 'lucide-react';
import type { ThemeMode, ThemePreference } from '../types/github';

interface TopBarProps {
  displayName: string;
  theme: ThemeMode;
  themePreference: ThemePreference;
  onToggleTheme: () => void;
  onNavigateProjects: () => void;
  onNavigateProfile: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  displayName,
  theme,
  themePreference,
  onToggleTheme,
  onNavigateProjects,
  onNavigateProfile,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const themeLabel =
    themePreference === 'system'
      ? `Auto (${theme === 'dark' ? 'Dark' : 'Light'})`
      : themePreference === 'light'
        ? 'Light'
        : 'Dark';

  const handleProjectsClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    setMobileMenuOpen(false);
    onNavigateProjects();
  };

  const handleProfileClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    setMobileMenuOpen(false);
    onNavigateProfile();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/90 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/90">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-5 sm:px-6 lg:px-8">
        <a
          href="#top"
          onClick={() => setMobileMenuOpen(false)}
          className="font-display shrink-0 whitespace-nowrap text-base font-bold tracking-tight text-zinc-950 transition-colors hover:text-blue-600 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-500 dark:text-zinc-50 dark:hover:text-blue-400"
        >
          {displayName}
        </a>

        <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
          <a
            href="#capabilities"
            className="shrink-0 whitespace-nowrap text-sm font-medium text-zinc-600 underline-offset-8 transition-colors hover:text-zinc-950 hover:underline hover:decoration-zinc-300 dark:text-zinc-400 dark:hover:text-zinc-50 dark:hover:decoration-zinc-700"
          >
            Capabilities
          </a>
          <a
            href="#projects"
            onClick={handleProjectsClick}
            className="shrink-0 whitespace-nowrap text-sm font-medium text-zinc-600 underline-offset-8 transition-colors hover:text-zinc-950 hover:underline hover:decoration-zinc-300 dark:text-zinc-400 dark:hover:text-zinc-50 dark:hover:decoration-zinc-700"
          >
            Projects
          </a>
          <a
            href="#/profile"
            onClick={handleProfileClick}
            className="shrink-0 whitespace-nowrap text-sm font-medium text-zinc-600 underline-offset-8 transition-colors hover:text-zinc-950 hover:underline hover:decoration-zinc-300 dark:text-zinc-400 dark:hover:text-zinc-50 dark:hover:decoration-zinc-700"
          >
            Profile
          </a>
          <a
            href="#activity"
            className="shrink-0 whitespace-nowrap text-sm font-medium text-zinc-600 underline-offset-8 transition-colors hover:text-zinc-950 hover:underline hover:decoration-zinc-300 dark:text-zinc-400 dark:hover:text-zinc-50 dark:hover:decoration-zinc-700"
          >
            Activity
          </a>
          <a
            href="#contact"
            className="shrink-0 whitespace-nowrap text-sm font-medium text-zinc-600 underline-offset-8 transition-colors hover:text-zinc-950 hover:underline hover:decoration-zinc-300 dark:text-zinc-400 dark:hover:text-zinc-50 dark:hover:decoration-zinc-700"
          >
            Contact
          </a>
        </nav>

        <div className="hidden shrink-0 items-center gap-2.5 md:flex">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`Theme: ${themeLabel}. Switch theme`}
            title={`Theme: ${themeLabel} — click to switch`}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 transition-colors duration-150 hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-zinc-50"
          >
            {themePreference === 'system' ? (
              <Monitor className="h-4 w-4" aria-hidden="true" />
            ) : themePreference === 'light' ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <a
            href="#contact"
            className="inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-zinc-950 px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-blue-500 dark:hover:text-white"
          >
            Get in Touch
          </a>
        </div>

        <div className="flex shrink-0 items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`Theme: ${themeLabel}. Switch theme`}
            title={`Theme: ${themeLabel} — click to switch`}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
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
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-zinc-200 bg-white px-5 py-4 md:hidden dark:border-zinc-800 dark:bg-zinc-950"
        >
          <div className="flex flex-col gap-3">
            <a
              href="#capabilities"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1.5 text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Capabilities
            </a>
            <a
              href="#projects"
              onClick={handleProjectsClick}
              className="py-1.5 text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Projects
            </a>
            <a
              href="#/profile"
              onClick={handleProfileClick}
              className="py-1.5 text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Profile README
            </a>
            <a
              href="#activity"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1.5 text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Activity
            </a>
            <a
              href="#contact"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1.5 text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Contact
            </a>
            <a
              href="#contact"
              onClick={() => setMobileMenuOpen(false)}
              className="mt-1 inline-flex w-fit items-center justify-center rounded-lg bg-zinc-950 px-4 py-2 text-sm font-medium text-white hover:bg-blue-600 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-blue-500 dark:hover:text-white"
            >
              Get in Touch
            </a>
          </div>
        </nav>
      )}
    </header>
  );
};
