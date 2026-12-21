import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildStaticSnapshot,
  isEligibleRepo,
  pickCommit,
  pickEvent,
  pickRelease,
  runWithConcurrency,
  sanitizeLanguageMap,
  sortReposForSnapshot,
} from './generate-data-core.mjs';

test('isEligibleRepo excludes private, fork, archived, profile, and scratch repos', () => {
  assert.equal(isEligibleRepo({ name: 'Shop-Management-Pro', private: false, fork: false, archived: false }, 'tufaful'), true);
  assert.equal(isEligibleRepo({ name: 'secret-repo', private: true, fork: false, archived: false }, 'tufaful'), false);
  assert.equal(isEligibleRepo({ name: 'forked', fork: true }, 'tufaful'), false);
  assert.equal(isEligibleRepo({ name: 'old', archived: true }, 'tufaful'), false);
  assert.equal(isEligibleRepo({ name: 'Tufaful', fork: false }, 'tufaful'), false);
  assert.equal(isEligibleRepo({ name: 'test-123', fork: false }, 'tufaful'), false);
  assert.equal(isEligibleRepo({ name: 'OpenHost', description: 'OH' }, 'ambiastudio01'), true);
});

test('sortReposForSnapshot orders by stars desc then pushed_at desc', () => {
  const sorted = sortReposForSnapshot([
    { name: 'b', stargazers_count: 1, pushed_at: '2026-01-01T00:00:00Z' },
    { name: 'a', stargazers_count: 5, pushed_at: '2025-01-01T00:00:00Z' },
    { name: 'c', stargazers_count: 1, pushed_at: '2026-05-01T00:00:00Z' },
  ]);
  assert.deepEqual(
    sorted.map((r) => r.name),
    ['a', 'c', 'b']
  );
});

test('buildStaticSnapshot trims fields cleanly and excludes private repos', () => {
  const snapshot = buildStaticSnapshot({
    owner: 'alice',
    profile: { login: 'alice', name: 'Alice', avatar_url: 'https://a.test/avatar.png', followers: 12, extra_field: 'ignored' },
    repos: [
      { id: 1, name: 'app', full_name: 'alice/app', html_url: 'https://github.com/alice/app', private: false, stargazers_count: 3, extra: true },
      { id: 2, name: 'priv', full_name: 'alice/priv', html_url: 'https://github.com/alice/priv', private: true },
    ],
    events: [
      pickEvent({ id: 'e1', type: 'PushEvent', repo: { name: 'alice/app' }, created_at: '2026-01-02T00:00:00Z', payload: { commits: [{ sha: 'x' }] } }),
    ],
    repoLanguages: { app: sanitizeLanguageMap({ TypeScript: 500, Bad: 0, Neg: -1, Str: '10' }) },
    repoDetails: {
      app: {
        releases: [pickRelease({ id: 10, tag_name: 'v1.0', body: 'huge markdown body omitted', assets: [{ id: 1, name: 'app.apk', size: 1024, download_count: 5, browser_download_url: 'https://example.com/app.apk' }] })],
        commits: [pickCommit({ sha: 'abcdef123456', html_url: 'https://github.com/alice/app/commit/abcdef', commit: { message: 'feat: launch\n\nLong body', author: { name: 'Alice', date: '2026-01-02T00:00:00Z' } } })],
      },
    },
    generatedAt: 1234567890,
  });

  assert.equal(snapshot.owner, 'alice');
  assert.equal(snapshot.generatedAt, 1234567890);
  assert.equal(snapshot.repos.length, 1);
  assert.equal('extra_field' in snapshot.profile, false);
  assert.equal('extra' in snapshot.repos[0], false);
  assert.deepEqual(snapshot.repoLanguages.app, { TypeScript: 500 });
  assert.equal(snapshot.repoDetails.app.releases[0].body, null);
  assert.equal(snapshot.repoDetails.app.commits[0].commit.message, 'feat: launch');
});

test('runWithConcurrency preserves order and caps simultaneous workers', async () => {
  let active = 0;
  let maxActive = 0;
  const output = await runWithConcurrency([1, 2, 3, 4, 5, 6], 2, async (item) => {
    active += 1;
    maxActive = Math.max(maxActive, active);
    await new Promise((resolve) => setTimeout(resolve, 10));
    active -= 1;
    return item * 10;
  });
  assert.deepEqual(output, [10, 20, 30, 40, 50, 60]);
  assert.equal(maxActive <= 2, true);
});
