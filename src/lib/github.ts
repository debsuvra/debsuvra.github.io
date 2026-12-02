import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { repositoryPattern } from './content-model';

interface RepositoryMetadata {
  repository: string;
  defaultBranch: string;
  pushedAt: string;
  checkedAt: string;
  archived: boolean;
  etag?: string;
}

const fallback: Record<string, RepositoryMetadata> = {
  'debsuvra/tensorflow-windows-gpu': {
    repository: 'debsuvra/tensorflow-windows-gpu',
    defaultBranch: 'r2.22-win-cuda',
    pushedAt: '2026-12-01T00:58:20Z',
    checkedAt: '2026-12-01',
    archived: false,
  },
};

const directory = join(process.cwd(), '.cache', 'github');
const freshnessMs = 6 * 60 * 60 * 1000;
const inflight = new Map<string, Promise<RepositoryMetadata | undefined>>();

// Network values are written to the build cache and shown on project pages, so accept only well-formed,
// bounded values. Allowed: printable branch names without leading '-' or '/', without '..', '//' or a
// trailing '/' or '.'; ISO-like timestamps; RFC 9110 entity tags.
const branchPattern = /^(?![-/])(?!.*\.\.)(?!.*\/\/)[A-Za-z0-9._/-]{1,100}(?<![/.])$/;
const timestampPattern = /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z)?$/;
const etagPattern = /^(?:W\/)?"[\x21\x23-\x7e]{0,128}"$/;

const validTimestamp = (value: unknown) =>
  typeof value === 'string' && timestampPattern.test(value) && Number.isFinite(Date.parse(value));

export function validMetadata(value: Partial<RepositoryMetadata> | null, repository: string): value is RepositoryMetadata {
  return value !== null && value.repository === repository
    && typeof value.defaultBranch === 'string' && branchPattern.test(value.defaultBranch)
    && typeof value.archived === 'boolean'
    && validTimestamp(value.pushedAt)
    && validTimestamp(value.checkedAt)
    && (value.etag === undefined || (typeof value.etag === 'string' && etagPattern.test(value.etag)));
}

export function repositoryMetadata(repository: string): Promise<RepositoryMetadata | undefined> {
  const key = repository.toLowerCase();
  if (!repositoryPattern.test(key)) throw new Error('Invalid GitHub repository identifier');
  if (process.env.LABFORGE_GITHUB_OFFLINE === '1') return Promise.resolve(fallback[key]);

  const active = inflight.get(key);
  if (active) return active;
  const check = refresh(key).finally(() => { inflight.delete(key); });
  inflight.set(key, check);
  return check;
}

async function refresh(repository: string) {
  const file = join(directory, `${repository.replace('/', '+')}.json`);
  let cached: RepositoryMetadata | undefined;

  try {
    const data = JSON.parse(await readFile(file, 'utf8'));
    if (validMetadata(data, repository)) cached = data;
  } catch {
    // A cold or unreadable cache uses the public API or the editorial fallback.
  }

  if (cached && Date.now() - Date.parse(cached.checkedAt) < freshnessMs) return cached;

  try {
    const headers = new Headers({ Accept: 'application/vnd.github+json' });
    if (cached?.etag) headers.set('If-None-Match', cached.etag);
    const response = await fetch(`https://api.github.com/repos/${repository}`, {
      headers,
      redirect: 'error',
      signal: AbortSignal.timeout(2500),
    });
    const checkedAt = new Date().toISOString();
    let current: RepositoryMetadata;
    if (response.status === 304 && cached) {
      current = { ...cached, checkedAt };
    } else {
      if (!response.ok) return cached ?? fallback[repository];
      const data = await response.json();
      const candidate = {
        repository: typeof data.full_name === 'string' ? data.full_name.toLowerCase() : undefined,
        defaultBranch: data.default_branch,
        pushedAt: data.pushed_at,
        checkedAt,
        archived: data.archived,
        etag: response.headers.get('etag') ?? undefined,
      };
      if (!validMetadata(candidate, repository)) return cached ?? fallback[repository];
      current = candidate;
    }
    const temporary = `${file}.${randomUUID()}.tmp`;
    try {
      await mkdir(directory, { recursive: true });
      await writeFile(temporary, JSON.stringify(current) + '\n');
      await rename(temporary, file);
    } catch {
      // The current response still works when the cache cannot be written.
      await rm(temporary, { force: true }).catch(() => {});
    }
    return current;
  } catch {
    return cached ?? fallback[repository];
  }
}
