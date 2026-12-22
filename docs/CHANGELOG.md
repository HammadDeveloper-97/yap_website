# Changes in the second refinement phase
1. **Content in the CMS.** `content/site/en.json` and `ur.json` now hold all organisational content; typed loader; the CMS edits both languages; build fails with a clear message if a section is removed.
2. **OAuth rewritten.** Origin allow-list, random state in an HttpOnly cookie with constant-time comparison, write-access check before a token is released, tokens posted only to our own origin after a sender/origin/source check (no wildcard), nonce-based CSP, no-store, reduced scope (`repo`), timeouts, no upstream error leakage.
3. **No placeholder repository.** `CMS_GITHUB_REPO` environment variable; `/admin` and `/api/auth` fail closed with an explanation until configured.
4. **Decap pinned and self-hosted** (3.20.0, checksum recorded); `config.yml` lookup disabled; no CDN requests.
5. **Homepage redesign pass.** One-line navigation, cleaner hero headline, pillars band, vision points, mobile menu with all destinations, spacing and contrast fixes, self-hosted fonts.
6. **Urdu pass.** Larger Nastaliq scale, taller line-heights, button and navigation sizing, header overlap fixed, mobile checked.
7. **Accuracy pass.** Automated source verification; corrected the education wording; removed a duplicated biography paragraph.
8. **Tests added.** `npm run qa` (types, OAuth, CMS config, sources) and `scripts/e2e.mjs` (29 browser checks).
9. **Docs rewritten:** STATUS, DEPLOYMENT, CMS-SETUP, CONTENT-AUDIT.

# Final Urdu SEO correction
- Urdu pages now have Urdu `<title>` (including the brand suffix), meta descriptions, Open Graph title/description/site name and image alt, and language-specific Organization structured data. Homepage `/ur` previously used the English title and description.
- English metadata is unchanged. No design, layout or functionality changes.
- Added `scripts/check-seo.mjs` (`npm run test:seo` against a running server).
- A news article without an Urdu title or summary in the CMS falls back to its English text in metadata, as on the page.
