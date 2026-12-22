# Status: what is done, what is tested, what needs your accounts

Legend: **Tested** = verified by an automated or browser test in the build environment. **Built** = implemented but cannot be proven here. **Needs setup** = requires an account, key or decision from YAP.

## Implemented and tested
| Area | Evidence |
|---|---|
| 9 pages × English/Urdu, 2 article pages × 2 languages (22 URLs), sitemap, robots, canonical + hreflang | Full crawl: 35 internal URLs all 200; sitemap entries all resolve |
| All fixed organisational content editable in the CMS, both languages | `npm run test:cms`: every key in `content/site/*.json` is a CMS field and vice versa; EN/UR structures identical; every Urdu value contains Urdu text |
| Content accuracy against the supplied documents | `npm run test:sources`: 150 checks against the prospectus PDF, both notification PDFs and the approved biography (see CONTENT-AUDIT.md) |
| CMS login fails closed | Browser test: `/admin` with no configuration shows the missing variables and no login; `/api/auth` returns 503 |
| CMS loads with configuration | Browser test: Decap 3.20.0 (self-hosted) renders "Login with GitHub"; zero third-party requests; no script errors |
| OAuth hardening | 9 unit tests + 6 live route tests (origin allow-list, state cookie, popup handshake only with our own origin and opener window, write-access check logic, CSP nonce, no-store) |
| Navigation, language switch, mobile menu (9 destinations), buttons, form link | 29 browser end-to-end checks (`scripts/e2e.mjs`), all passed |
| News filter + search, article pages, notification PDFs | Browser tests |
| Contact form validation, honeypot, timing check, rate limit; honest failure message when email is not configured | API + browser tests |
| Responsive layouts: no horizontal overflow, no broken images | 40 renders (10 pages × EN/UR × 1440px/390px) |
| Urdu RTL: dir, Nastaliq font loads, larger type and line-height, mobile menu | Browser tests + visual review of screenshots (docs/screenshots) |
| Per-language SEO: every page's title, description, Open Graph title/description/site name/locale, canonical, hreflang and `<html lang dir>` | `scripts/check-seo.mjs`: 22 pages (11 × EN/UR) passed; Urdu pages carry Urdu titles, descriptions and Urdu brand suffix |
| Fonts self-hosted (no Google Fonts call) | Network log |

## Built but NOT proven here
- A complete **successful** GitHub login and a CMS publish (needs your GitHub OAuth app and repository). The token-exchange and write-access logic is unit-tested with simulated GitHub responses only.
- **Email delivery** from the contact form (needs your Resend key).
- Behaviour on Vercel itself (build, environment variables, preview URLs).
- Real-device testing (iOS Safari, Android Chrome, low-end phones). Desktop and mobile were checked in headless Chrome only.
- Accessibility audit with assistive technology (semantic structure, skip link, focus styles, alt text, ARIA states are in place; not audited with a screen reader).
- Urdu translations have not been reviewed by a native editor.

## Needs setup by YAP (nothing has been created, deployed or purchased)
1. GitHub account/organisation and private repository owned by the Founder & Chairman.
2. Vercel account and project; environment variables (list in DEPLOYMENT.md).
3. GitHub OAuth App for CMS login; set `CMS_GITHUB_REPO`.
4. Resend account (free) for the contact form.
5. Domain `youthalliancepakistan.org` (not purchased) and DNS records.
6. Verified social-media URLs (currently none are published).
7. Authentic photographs for the gallery (currently empty by design).
8. Decision on Vercel plan: Hobby (free) is for non-commercial use; confirm it suits YAP.

## Known limitations
- Interface labels (menus, buttons, form text) and the headline layout are edited in `lib/ui.json`, not the CMS.
- CMS edits go live after Vercel rebuilds (about a minute).
- The contact form rate limit is per server instance (best effort); add Cloudflare Turnstile if spam appears.
- Urdu text fields in the CMS are plain text boxes (no Nastaliq preview).
