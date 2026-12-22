# CMS guide (Decap CMS 3.20.0, self-hosted at /admin)

Edits are commits to GitHub; Vercel rebuilds automatically (about a minute). The panel is not linked anywhere on the site and is marked noindex.

## What you can edit
| CMS section | Controls |
|---|---|
| **Organisational content (English & Urdu)** | Identity and footer text, About Us (all 11 sections), Vision, Mission, Core Values, Objectives, Areas of Focus, Founder message, Founder biography, Contact text including the National Secretariat statement, Join/membership text |
| News & Updates | Articles in both languages, categories, featured flag, images, PDF attachments |
| Official Documents | Titles, categories, PDFs |
| Media Gallery | Authentic photographs with captions and alt text |
| Site settings | Official email, Google Form link, verified social-media URLs |

Not in the CMS: menu/button wording and form labels (`lib/ui.json`).

## Authentication and security
- Login is GitHub OAuth through this site's own `/api/auth` and `/api/callback`.
- The site **refuses** to sign anyone in unless `CMS_GITHUB_REPO`, `OAUTH_GITHUB_CLIENT_ID` and `OAUTH_GITHUB_CLIENT_SECRET` are set, and only from approved origins.
- State is a random single-use value in an HttpOnly cookie; the callback verifies it in constant time.
- The server checks the user can **push** to the repository before handing over a token; users without write access get an error and no token.
- The token is delivered only to this site's own origin, and only after a handshake message from the CMS window that opened the popup, never with a wildcard target.
- Requested scope is `repo` (needed for a private repository). Tokens live in the editor's browser only.
- No credentials are in the source. Revoke a person by removing them from the repository; revoke everything by deleting the OAuth App's secret.

## Roles
Chairman = GitHub Organisation Owner and Vercel owner. Editors = repository collaborators with **Write** only. The CMS uses the editorial workflow: a new item becomes a draft pull request and goes live when moved to Ready and merged. Branch protection (require a pull request) on `main` is recommended.

## Editing in Urdu
Use the Urdu (اردو) file under Organisational content. All fields mirror the English file. Text boxes are left-to-right editors but display correctly on the site.

## Upgrading Decap
Decap is vendored in `public/admin/vendor/decap-cms.js` (version in `VERSION.txt`, checksum in `.sha256`). To upgrade: `npm pack decap-cms@<version>`, extract `package/dist/decap-cms.js` over the file, update the two text files, test `/admin`, commit.

## Troubleshooting
- "Not configured yet": set the missing variables, redeploy.
- "Origin not approved": add the site address to `OAUTH_ALLOWED_ORIGINS`, or set `NEXT_PUBLIC_SITE_URL`.
- Login popup says "no write access": add the person as a collaborator with Write.
- GitHub says redirect_uri mismatch: the OAuth App callback must be exactly `https://<site>/api/callback`.
- Preview deployments have different addresses, so CMS login works only on the address registered in the OAuth App.
