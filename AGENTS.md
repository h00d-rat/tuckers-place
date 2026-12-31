# tuckers.place — Workspace Agent Instructions

Minimalist career portfolio and home lab showcase (`~/Projects/tuckers-place`) built with **Astro + Markdown** and deployed to **Cloudflare Workers (Static Assets)** at `https://tuckers.place`.

## Canonical Links & Key Files

- **GitHub Repository (`origin`):** `https://github.com/h00d-rat/tuckers-place`
- **Live Site:** `https://tuckers.place` (`www.tuckers.place` redirects 301 to apex)
- `src/content/projects/*.md` — project case studies (frontmatter: `title`, `subtitle`, `summary`, `category`, `status`, `date`, `order`, `highlight`, `stack`, `metrics`)
- `src/data/site.ts` — profile info, links, contact email, and resume PDF path
- `public/Kevin-Emami-Resume.pdf` — public resume asset
- `wrangler.jsonc` — Worker `tuckers-place` and custom domain routes

## Development, Verification & Deploy Commands

```bash
npm run dev        # Local Astro dev server
npm run check      # Astro + TypeScript checks (astro check)
npm run build      # Build static site into dist/
npm run cf:dry-run # Build + verify Cloudflare Workers bundle
npm run cf:deploy  # Build + deploy to tuckers.place
```

## Non-Negotiable Rules

1. **Zero Third-Party Origins:** Cloudflare Zone Transform Rules enforce a zero-third-party `Content-Security-Policy`. Self-host all assets in `public/` or bundle them through Astro — never link external fonts, scripts, or CDNs.
2. **Public Privacy Hygiene:** Treat this repository as public-facing. Never commit secrets, `.env`/`.dev.vars`, private network IPs, real volume UUIDs, or unpublished personal data.
3. **Verify Before Pushing:** Run `npm run check` and `npm run build` before committing or pushing to `main`.
4. **Git Hygiene:** Respect `main` history protection (no force-pushes; use feature branches for larger edits).
