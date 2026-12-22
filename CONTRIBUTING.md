# Contributing to Sienna

Thank you for your interest in Sienna! Every theme file, CLI export, and Studio preview in this repository is compiled deterministically from a single source of truth: [`palette.json`](palette.json).

## Changing a Color

1. Edit [`palette.json`](palette.json).
2. Regenerate all 30 theme artifacts and rebuild the VS Code `.vsix`:
   ```bash
   python3 scripts/build-themes.py
   ```
3. Run the repository verifier (checks Apple plists, ANSI 0–15 parity, VSIX sync, CLI registry, version parity, and Formula invariants):
   ```bash
   python3 scripts/verify.py
   ```
4. Run the isolated CLI test suite (uses a temporary `HOME`):
   ```bash
   bash scripts/test-cli.sh
   ```
5. Sync app data, typecheck, lint, test, and build Sienna Studio:
   ```bash
   cd app && pnpm install && pnpm run check
   ```

## Adding a New Integration

1. Add the generator output in [`scripts/build-themes.py`](scripts/build-themes.py) deriving every color from `palette.json`.
2. Register it in `apps_list()` inside [`bin/sienna`](bin/sienna):
   - Use `write` **only** for dedicated theme files that never overwrite a user's primary config.
   - Use `snippet` for shared config files (e.g. `~/.gitconfig`, `lazygit/config.yml`).
   - Use `manual` for GUI or binary bundles (e.g. `.itermcolors`, `.xccolortheme`, `.vsix`).
3. Add the integration metadata to `INTEGRATIONS` in [`scripts/sync-app-data.py`](scripts/sync-app-data.py) so Sienna Studio and the Edge API serve it automatically.
4. Run `python3 scripts/build-themes.py && python3 scripts/verify.py && bash scripts/test-cli.sh`.
5. Run `cd app && pnpm run check`.

## Pull Request Checklist

- [ ] No hand-edited drift under `themes/` (`python3 scripts/build-themes.py && git diff --exit-code themes/` passes)
- [ ] `python3 scripts/verify.py` passes
- [ ] `bash scripts/test-cli.sh` passes
- [ ] `cd app && pnpm run check` passes (`tsc`, `oxlint`, Vitest, Vite 8 build)
- [ ] No personal file paths, secrets, or machine-specific configs introduced

## Releasing a New Homebrew Version

1. Bump `version` in [`palette.json`](palette.json), [`bin/sienna`](bin/sienna), [`app/package.json`](app/package.json), and [`mobile/package.json`](mobile/package.json).
2. Regenerate and verify: `python3 scripts/build-themes.py && python3 scripts/verify.py`.
3. Tag and push: `git tag v1.x.0 && git push --tags`.
4. Run `./scripts/release.sh 1.x.0` (uses `curl -fsSL` so a 404 is never hashed) and update [`Formula/sienna.rb`](Formula/sienna.rb).
5. Check formula style: `brew style Formula/sienna.rb`.
