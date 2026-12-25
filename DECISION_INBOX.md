# Decision Inbox: Sienna

Open decisions for the maintainer. Steps and drafts are in [`docs/LAUNCH_PACK.md`](docs/LAUNCH_PACK.md). Nothing is posted, submitted or released without a yes here.

## Open
- [ ] **Open the Pro sale?** The site shows Free and Pro with prices, and says Pro is not on sale. Before opening: build what the Pro rows promise, publish signed builds, confirm the VAT treatment and that `support@iglustar.io` receives mail. Then create an Ed25519 key pair and set `STRIPE_SECRET_KEY`, `PRO_SIGNING_KEY` (private key, PKCS#8, base64) and `PRO_SALES=open` on the Worker (`app/worker`). `PRO_SALES=test` with a Stripe test key tries it without real money. On the day it opens, send the one email we promised to the addresses in table `pro_waitlist` of the D1 database `sienna-waitlist`, then delete them.
- [ ] **Sell Pro in the app too?** The app shows nothing about Pro until this is done. On iPhone and iPad: create the non-consumable `io.iglustar.sienna.pro` in App Store Connect. App Store rules do not let a key bought on the website unlock the iPhone app, so buyers of the All-Access pass need an answer: a second purchase, or an account they sign in to.
- [ ] **Move the Homebrew tap to `v1.1.1`?** Until then `brew install` still serves `v1.1.0`, where `sienna uninstall` can overwrite edits made after installing. Steps 5 to 7 are in the launch pack, section 8.3. Recommended: yes, before any submission.
- [ ] **Pick dates for Show HN and Product Hunt,** in different weeks. The Show HN text has to be written by hand.
- [ ] **Submit the iOS app?** That also means registering the bundle ID `io.iglustar.sienna` and deciding whether the keywords may name other projects (`neovim`, `ghostty`).
- [ ] **Publish to the VS Code Marketplace and Open VSX?** The package still lacks a README, an icon, a license and a repository link.

## Done
- [x] `v1.1.1` is tagged and released, and the GitHub description says 30 targets (25 December 2026).
- [x] The site lives at `https://sienna.iglustar.io`.
- [x] CLI tests set their own `XDG_CONFIG_HOME`, so they no longer write to the real config folder on machines that export it (24 December 2026).
