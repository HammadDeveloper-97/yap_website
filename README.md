# Youth Alliance Pakistan: Official Website

Next.js 14 (App Router, TypeScript) · English / Urdu (RTL) · Git-based CMS (Decap 3.20.0, self-hosted) · built for Vercel's free plan.

**Read first:** [docs/STATUS.md](docs/STATUS.md) (what is implemented and tested, and what still needs your accounts) → [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) → [docs/CMS-SETUP.md](docs/CMS-SETUP.md).

## Run locally
```bash
npm install
npm run dev                 # http://localhost:3000 (redirects to /en)
npm run build && npm start  # production check
npm run qa                  # type-check + OAuth tests + CMS-config check + source verification
```
Node 18.18+; `pdftotext` (poppler) is needed only for `npm run test:sources`.

## Where things live
```
content/site/en.json, ur.json   ALL fixed organisational content (CMS-editable): about, vision, mission, objectives, values,
                                areas of focus, founder message + biography, contact text, join/membership text, footer
content/news|documents|gallery  Items managed in the CMS      content/settings/site.json  email, form link, social URLs
lib/ui.json                     Interface wording only (menus, buttons, form labels): edited in code
lib/cms-config.ts               The CMS definition (single source; /api/cms-config serves it)
lib/oauth.ts + app/api/*        GitHub login for the CMS (hardened, unit-tested)
app/[lang]/…                    Pages (en | ur)   components/   public/admin/ CMS panel + vendored Decap
scripts/                        test-oauth, check-cms, verify-sources, e2e (dev)   docs/   guides, status, audit, test report
```
No secrets are stored in the repository. See `.env.example`.
