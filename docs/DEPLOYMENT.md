# Deployment guide: GitHub → Vercel → custom domain

Nothing has been deployed, published or purchased. Follow these steps in YAP's own accounts. Estimated time: 45 minutes.

## 1. Account ownership (do this first)
| Account | Recommendation |
|---|---|
| Email | Create all accounts with youthalliancepakistan@gmail.com, controlled by the Founder & Chairman. |
| GitHub | Create a free **Organisation** (e.g. `youthalliancepakistan`) owned by the Chairman's personal account, with 2-factor authentication. Keep at least one recovery method. Editors are added later as collaborators, never as owners. |
| Vercel | Sign up with "Continue with GitHub" using the Chairman's account. Hobby (free) belongs to one person; transfer or upgrade later if a team is needed. |
| Domain registrar | Registered in the organisation's name, with the Chairman as registrant and 2-factor authentication. |
| Resend | Create with the official email (see step 4). |

Ownership rule: the Chairman holds GitHub Organisation Owner and the Vercel project owner role. Editors get only repository **Write** access.

## 2. Put the code on GitHub
```bash
git init && git add . && git commit -m "Initial YAP website"
git branch -M main
git remote add origin https://github.com/<ORG>/yap-website.git   # create the PRIVATE repository first
git push -u origin main
```

## 3. Create the GitHub OAuth App (for CMS login)
1. GitHub Organisation → Settings → Developer settings → OAuth Apps → New OAuth App.
2. Homepage URL: your site address. Authorization callback URL: `https://<site-address>/api/callback`.
   GitHub OAuth Apps accept **one** callback URL. Use the temporary Vercel address now; when the custom domain goes live, change this URL (or create a second app).
3. Keep the Client ID; generate a Client Secret. You will paste both into Vercel in step 4 and nowhere else.

## 4. Deploy on Vercel
1. vercel.com → Add New → Project → import `yap-website` → Framework Next.js (auto) → Deploy. A temporary address such as `yap-website-xxxx.vercel.app` is assigned. It is never hard-coded: canonical links and the sitemap are built from Vercel's own variables.
2. Project → Settings → Environment Variables (Production), then **Redeploy**:

| Variable | Required | Value |
|---|---|---|
| `CMS_GITHUB_REPO` | For CMS | `<ORG>/yap-website` |
| `CMS_GITHUB_BRANCH` | No | `main` (default) |
| `OAUTH_GITHUB_CLIENT_ID` | For CMS | From step 3 |
| `OAUTH_GITHUB_CLIENT_SECRET` | For CMS | From step 3 (secret) |
| `OAUTH_ALLOWED_ORIGINS` | Optional | Extra origins allowed to sign in, comma-separated |
| `RESEND_API_KEY` | For contact form | resend.com → API Keys (secret) |
| `CONTACT_TO` | For contact form | `youthalliancepakistan@gmail.com` |
| `CONTACT_FROM` | For contact form | `YAP Website <onboarding@resend.dev>` until a domain is verified |
| `NEXT_PUBLIC_SITE_URL` | After domain | `https://youthalliancepakistan.org` |

Until `CMS_GITHUB_REPO` and both OAuth values exist, `/admin` shows what is missing and offers **no** login. Create the Resend account with the official Gmail address: before a sending domain is verified, Resend only delivers to the account owner's address.

## 5. First CMS login
Open `https://<site-address>/admin` → Login with GitHub. Only people with **write access** to the repository receive a login token. See CMS-SETUP.md.

## 6. Connect youthalliancepakistan.org later
1. Buy the domain yourself (not purchased; do not buy without authorisation).
2. Vercel → Project → Settings → Domains → add `youthalliancepakistan.org` and `www.youthalliancepakistan.org`; set one as primary and redirect the other.
3. At the registrar add the DNS records Vercel shows (use Vercel's displayed values).
4. Set `NEXT_PUBLIC_SITE_URL=https://youthalliancepakistan.org` and redeploy.
5. Update the GitHub OAuth App's Homepage and callback URL to the new domain.
6. (Optional) In Resend, verify the domain and change `CONTACT_FROM` to an address on it.
7. Check `https://youthalliancepakistan.org/sitemap.xml` and `/robots.txt`.

## 7. Transfer later
GitHub: repository Settings → Transfer. Vercel: project Settings → Transfer Project. Re-enter the secrets afterwards (they do not transfer) and update the OAuth callback.

## Costs and free-plan limits (verify current terms)
- Vercel **Hobby is for non-commercial use**; Vercel may require Pro (about US$20 per user per month) if it judges the site commercial.
- Hobby has monthly bandwidth, build and function limits; ample for this site.
- Resend free tier: monthly send cap; GitHub private repository and Decap CMS: free; domain: paid yearly by you.
- No paid dependency is required to run the site.
