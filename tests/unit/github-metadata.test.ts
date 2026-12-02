import { describe, expect, it } from 'vitest';
import { validMetadata } from '../../src/lib/github';

const repository = 'debsuvra/tensorflow-windows-gpu';
const good = {
  repository,
  defaultBranch: 'r2.22-win-cuda',
  pushedAt: '2026-12-01T00:58:20Z',
  checkedAt: '2026-12-02T06:50:00.123Z',
  archived: false,
  etag: 'W/"6f1c2b0a9e"',
};

describe('GitHub metadata validation', () => {
  it('accepts a well-formed API response and the editorial fallback date', () => {
    expect(validMetadata(good, repository)).toBe(true);
    expect(validMetadata({ ...good, checkedAt: '2026-12-01', etag: undefined }, repository)).toBe(true);
    expect(validMetadata({ ...good, defaultBranch: 'release/v2.22', etag: '"abc"' }, repository)).toBe(true);
  });

  it.each([
    ['an overlong branch', { defaultBranch: 'b'.repeat(101) }],
    ['a branch with markup', { defaultBranch: '<script>' }],
    ['a branch with spaces', { defaultBranch: 'main branch' }],
    ['a branch with ..', { defaultBranch: 'a..b' }],
    ['a branch starting with -', { defaultBranch: '-main' }],
    ['an empty branch', { defaultBranch: '' }],
    ['an etag with a line break', { etag: '"abc"\n' }],
    ['an unquoted etag', { etag: 'abc' }],
    ['an overlong etag', { etag: `"${'a'.repeat(129)}"` }],
    ['a non-ISO timestamp', { pushedAt: 'December 1, 2026' }],
    ['another repository', { repository: 'someone/else' }],
  ])('rejects %s', (_, change) => {
    expect(validMetadata({ ...good, ...change }, repository)).toBe(false);
  });
});
