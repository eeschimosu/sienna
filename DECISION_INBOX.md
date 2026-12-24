# Decision Inbox: Sienna

Open decisions for the maintainer. Steps and drafts are in [`docs/LAUNCH_PACK.md`](docs/LAUNCH_PACK.md). Nothing is posted, submitted or released without a yes here.

## Open
- [ ] **Cut `v1.1.1`?** This blocks every submission. `brew install` still serves `v1.1.0`, where `sienna uninstall` can overwrite edits made after installing; `main` keeps them. Recommended: yes.
- [ ] **Change the GitHub description?** It says "38+" targets. The repo compiles 30. The command is in the launch pack, section 1.
- [ ] **Pick dates for Show HN and Product Hunt,** in different weeks. The Show HN text has to be written by hand.
- [ ] **Submit the iOS app?** That also means registering the bundle ID `com.sienna.studio` and deciding whether the keywords may name other projects (`neovim`, `ghostty`).
- [ ] **Publish to the VS Code Marketplace and Open VSX?** The package still lacks a README, an icon, a license and a repository link.

## Done
- [x] The site lives at `https://sienna.iglustar.io`.
- [x] CLI tests set their own `XDG_CONFIG_HOME`, so they no longer write to the real config folder on machines that export it (24 December 2026).
