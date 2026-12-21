export interface GitHubProfile {
  login: string;
  name: string | null;
  avatar_url: string;
  html_url: string;
  bio: string | null;
  location: string | null;
  blog: string | null;
  email: string | null;
  public_repos: number;
  followers: number;
  following: number;
}

export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  homepage: string | null;
  language: string | null;
  topics?: string[];
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  fork: boolean;
  archived: boolean;
  disabled?: boolean;
  default_branch: string;
  pushed_at: string;
  created_at: string;
  license?: { spdx_id?: string | null; name?: string | null } | null;
}

export interface GitHubReleaseAsset {
  id: number;
  name: string;
  size: number;
  download_count: number;
  browser_download_url: string;
}

export interface GitHubRelease {
  id: number;
  tag_name: string;
  name: string | null;
  html_url: string;
  published_at: string;
  prerelease: boolean;
  body: string | null;
  assets: GitHubReleaseAsset[];
}

export interface GitHubCommit {
  sha: string;
  html_url: string;
  commit: {
    message: string;
    author: { name: string; date: string };
  };
}

export interface GitHubEvent {
  id: string;
  type: string;
  repo: { name: string };
  created_at: string;
  payload?: {
    action?: string;
    ref_type?: string;
    release?: { tag_name?: string; html_url?: string };
  };
}

export interface ActivityItem {
  id: string;
  date: string;
  isoDate: string;
  kind: 'release' | 'push' | 'create';
  repoName: string;
  label: string;
  url: string;
}

export interface LanguageSlice {
  name: string;
  bytes: number;
  percent: number;
  color: string;
}

export interface AggregatedLanguageSlice extends LanguageSlice {
  repoCount: number;
}

export type RepoLanguageMaps = Record<string, Record<string, number>>;

export type LanguageSource = 'live' | 'cache' | 'primary-fallback';

export interface LanguageAggregationResult {
  repoLanguageMaps: RepoLanguageMaps;
  source: LanguageSource;
  rateLimited: boolean;
  resetAt: number | null;
  fetchedAt: number;
}

export interface RepoDetailData {
  readmeMarkdown: string | null;
  readmeBranch?: string;
  releases: GitHubRelease[];
  commits: GitHubCommit[];
  languages: LanguageSlice[];
  rateLimited?: boolean;
  resetAt?: number | null;
}

export interface PortfolioSnapshot {
  profile: GitHubProfile;
  repos: GitHubRepo[];
  events: GitHubEvent[];
  fetchedAt: number;
}

export interface StaticRepoDetail {
  releases: GitHubRelease[];
  commits: GitHubCommit[];
}

export interface StaticPortfolioData {
  owner: string;
  generatedAt: number;
  profile: GitHubProfile;
  repos: GitHubRepo[];
  events: GitHubEvent[];
  repoLanguages: RepoLanguageMaps;
  repoDetails: Record<string, StaticRepoDetail>;
}

export type SnapshotSource = 'live' | 'static' | 'cache' | 'snapshot';

export interface SnapshotResult {
  data: PortfolioSnapshot;
  fromCache: boolean;
  stale: boolean;
  source: SnapshotSource;
  rateLimited: boolean;
  resetAt: number | null;
}

export type SortMode = 'stars' | 'updated' | 'name';
export type ViewMode = 'bento' | 'readme';
export type ThemeMode = 'dark' | 'light';
export type ThemePreference = 'system' | ThemeMode;
