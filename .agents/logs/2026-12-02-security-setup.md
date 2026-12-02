# Security setup log

2026-12-02 · The owner approved all three recommendations after a read-only review of the repository's security settings.

## Starting state

- Private vulnerability reporting, Dependabot alerts and Dependabot security updates were already on. There were no open Dependabot alerts.
- CodeQL ran through GitHub's default setup with the default (security-only) suite. It had one open alert, #1 (`js/bad-tag-filter`), which [PR #46](https://github.com/debsuvra/debsuvra.github.io/pull/46) fixes.
- Secret scanning and push protection were off.
- There was no `SECURITY.md`.

## Changes

1. **Secret scanning and push protection** were turned on with `gh api -X PATCH repos/debsuvra/debsuvra.github.io` (`security_and_analysis`). Secret scanning checks the full Git history. Push protection blocks pushes that contain recognised secrets.
2. **`SECURITY.md`** is a new file. It points reporters to GitHub's private vulnerability reporting and defines the scope: the site, this repository and its workflows. The personal sites, other repositories and upstream dependencies are out of scope. It states the expected acknowledgement (usually within a week), that there is no bounty, and good-faith testing rules.
3. **CodeQL security-and-quality.**
   - GitHub's default setup offers only the default and security-extended suites ([CodeQL query suites](https://docs.github.com/en/code-security/concepts/code-scanning/codeql/codeql-query-suites)). The security-and-quality suite needs advanced setup.
   - `.github/workflows/codeql.yml` analyses `actions` and `javascript-typescript` with `build-mode: none` and `queries: security-and-quality`.
   - It runs on pushes and pull requests to `main`, weekly and on demand.
   - Actions are pinned by full commit SHA: checkout v7.0.1 and CodeQL Action v4.39.5.
   - It keeps the default setup's analysis categories (`/language:…`), so existing alerts keep their history.
   - Default setup was turned off (`code-scanning/default-setup`, `state=not-configured`) because GitHub rejects advanced-setup uploads while it is on.
   - `main` has no CodeQL scan until this workflow is merged.

## Verification

Recorded in the pull request.

## First security-and-quality scan of `main`

The scan ran on merge commit `900c2a4`. JavaScript/TypeScript had 201 rules and 2 results. GitHub Actions had 27 rules and 0 results. There were no maintainability or reliability findings. Secret scanning reported 0 alerts.

- **#1 `js/bad-tag-filter`**: fixed by PR #46 and closed automatically.
- **#2 `js/missing-origin-check`** (`src/workers/nematic.ts`): dismissed as a false positive, with the owner's approval. A dedicated Web Worker can only receive messages from the page that created it, and `event.origin` is always empty. The handler already validates the request type, run and batch bounds.
- **#3 `js/http-to-file-access`** (`src/lib/github.ts`): the build caches public GitHub metadata, so writing network data to a file is intended. The cache path is fixed. The validation is now stricter:
  - branch names may use only Git ref characters, up to 100 characters, with no `..`, `//`, leading `-` or `/`, or trailing `/` or `.`;
  - timestamps must be in ISO format;
  - ETags must follow RFC 9110 and be at most 128 characters.

  `tests/unit/github-metadata.test.ts` covers these rules, and GitHub's live response for the flagship repository still passes. CodeQL treats the cache write as a source-to-file flow whatever the validation, so the alert is dismissed as "won't fix" after the change merges.

## Stale Ruby configuration

The old default setup had scanned the Jekyll Ruby code every week since December 2024: 126 analyses, all with 0 results. After Jekyll was retired on 2026-12-01, the last Ruby runs failed with "unsuccessful execution" because no Ruby code remained, and the Security tab showed that failure.

On 2026-12-02 the owner deleted the `/language:ruby` configuration from the code scanning tool status page. GitHub then added one Ruby record at `10aab8e` with no error. It appears to mark the deletion. No Ruby code or Ruby alerts remain, and the CodeQL workflow scans only `actions` and `javascript-typescript`.
