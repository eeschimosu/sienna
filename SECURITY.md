# Security Policy

## Supported Versions

Security fixes are applied to the latest release on `main` (CLI, Homebrew formula, generated themes, and Sienna Studio web/edge worker).

| Component | Supported |
|---|---|
| `bin/sienna` & `Formula/sienna.rb` (`main` / latest tag) | Yes |
| `app/` (Sienna Studio Web + Cloudflare Worker) | Yes |
| Older snapshots / unmaintained forks | No |

## Reporting a Vulnerability

Please **do not** open a public GitHub issue for security vulnerabilities.

Instead, report vulnerabilities privately via **GitHub Security Advisories** ("Report a vulnerability" under the repository's **Security** tab):

- `https://github.com/eeschimosu/homebrew-sienna/security/advisories/new`

Include:
- Affected component (`bin/sienna`, `Formula/sienna.rb`, a generated theme file, or `app/worker/*`)
- Reproduction steps or proof of concept
- Expected vs. actual security impact

You can expect an acknowledgement within **72 hours** and a remediation plan once confirmed.

## Security Design Notes

- **Non-destructive CLI (`bin/sienna`)**: Dedicated theme files are backed up once to `.sienna.bak`; shared configs (`delta`, `lazygit`, `fzf`, `bat`, etc.) are never modified in place.
- **No remote code execution**: `bin/sienna` reads only local bundled theme files from its Homebrew `pkgshare` / repo root and makes zero network requests.
- **Read-only Edge API & MCP**: The Cloudflare Worker exposes read-only endpoints only, enforces `Strict-Transport-Security`, `Content-Security-Policy`, `X-Frame-Options: DENY`, and `X-Content-Type-Options: nosniff`, and rate-limits `POST /mcp`.
