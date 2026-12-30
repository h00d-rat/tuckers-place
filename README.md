# tuckers.place

Minimalist career portfolio and home lab showcase built with **Astro + Markdown** and deployed to **Cloudflare Workers (Static Assets)**.

## Local Development

```bash
npm install
npm run dev
```

## Build & Verify Cloudflare Workers Output

```bash
npm run check
npm run build
npm run cf:dry-run
```

## Adding a New Project

Drop a new `.md` file into `src/content/projects/` with the required frontmatter (`title`, `subtitle`, `summary`, `category`, `status`, `date`, `order`, `highlight`, `stack`, `metrics`) and push to `main`. Astro builds the case study page and updates the home page automatically.

## Personalizing Links & Info

Edit `src/data/site.ts` to update your name, email (`hi@tuckers.place`), LinkedIn URL, or resume PDF path (`public/Kevin-Emami-Resume.pdf` -> `'/Kevin-Emami-Resume.pdf'`).

## Security & Email Posture

* **Edge Transport, Routing & Headers:** Cloudflare Registrar lock + WHOIS privacy, Full (Strict) SSL, `TLS 1.2+` / `TLS 1.3`, HSTS (`max-age=15552000; includeSubDomains; nosniff`), DNSSEC (`ECDSAP256SHA256`), `www` -> apex `301` Dynamic Redirect Rule, Email Obfuscation disabled (untouched static HTML), Universal SSL & HTTP DDoS email alerts, and Zone Response Header Transform Rules enforcing a zero-third-party `Content-Security-Policy`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `COOP`, and `CORP`.
* **Email (`hi@tuckers.place`):** Two-way **iCloud+ Custom Email Domain** with aligned SPF (`include:icloud.com`), DKIM (`sig1._domainkey`), and enforced `DMARC p=reject; sp=reject`.
* **Repository Hygiene:** Dependabot alerts & security updates, `Protect main history` ruleset (blocking force-pushes & branch deletion), Secret Scanning + Push Protection, `delete_branch_on_merge`, and unused repo features disabled.

## Deploying to `tuckers.place` (GitHub -> Cloudflare Workers Builds)

1. Push changes to `h00d-rat/tuckers-place` (`main`).
2. In the **Cloudflare Dashboard -> Compute (Workers) -> Workers & Pages -> `tuckers-place` -> Settings -> Build**, optionally connect the GitHub repo for automatic push-to-deploy:
   - **Build command:** `npm run build`
   - **Deploy command:** `npx wrangler deploy`
3. Custom domains `tuckers.place` and `www.tuckers.place` are configured in `wrangler.jsonc`.
