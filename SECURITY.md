# Security policy

Lab & Forge is a static site published from this repository to <https://debsuvra.github.io/>. It has no accounts, forms or stored visitor data. Security problems are still worth reporting.

## Reporting a vulnerability

Report it privately through GitHub: **[report a vulnerability](https://github.com/debsuvra/debsuvra.github.io/security/advisories/new)**. Please don't open a public issue or pull request for a security problem.

Helpful details:

- the affected page, file or workflow;
- steps to reproduce, or a proof of concept;
- what an attacker could do with it.

You'll get an acknowledgement, usually within a week. You'll also be told whether the report is accepted and when a fix is published. There is no bug bounty. Reporters are credited in the advisory unless they prefer not to be.

## Scope

In scope:

- the published site at debsuvra.github.io, including its pages, scripts, feeds and search;
- the source in this repository, including the build and release scripts and the content pipeline;
- the GitHub Actions workflows that test and publish the site.

Out of scope:

- the personal sites linked from the footer;
- other repositories, such as [tensorflow-windows-gpu](https://github.com/debsuvra/tensorflow-windows-gpu). Report problems there through that repository;
- vulnerabilities in third-party dependencies that don't affect this site. Report those upstream.

Only the current `main` branch and the live site are supported.

## Testing

Good-faith research is welcome. Don't run denial-of-service tests, automated scans that put heavy load on GitHub Pages, or social engineering, and don't access other people's data.
