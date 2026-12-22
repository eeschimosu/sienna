## Summary

- What changed and why?

## Verification

- [ ] `python3 scripts/build-themes.py && git diff --exit-code themes/`
- [ ] `python3 scripts/verify.py`
- [ ] `bash scripts/test-cli.sh`
- [ ] `cd app && pnpm run check` (if `app/` or `palette.json` changed)
