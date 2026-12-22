# Security Policy

Report a vulnerability privately through [GitHub Security Advisories](https://github.com/krychaxp/kompas/security/advisories/new). Include the affected commit, impact, and steps to reproduce using synthetic test data. Never include real personal reflections in reports.

## Scope & Privacy Model

Kompas is a 100% client-side, local-first Next.js application with no user accounts, no remote database, and no server-side LLM calls.

## Security properties

- All questionnaire answers stay in the user's browser (`localStorage`) or in files explicitly exported by the user (`.json` Capsule / `.txt` prompt).
- Imported `.json` Capsules are strictly validated with Zod before updating application state and pass through the client-side crisis detector.
- Generated `mailto:` links and clipboard exports contain no executable code and stay within safe URL length limits.
- Untrusted pull requests run in CI with read-only permissions and without deployment credentials.

Report any bug that violates these boundaries (for example XSS via imported Capsules or unintended network exfiltration of user answers).
