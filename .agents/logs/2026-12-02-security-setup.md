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
