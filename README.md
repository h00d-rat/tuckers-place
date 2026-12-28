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

Edit `src/data/site.ts` to update your name, email (`hi@tuckers.place`), LinkedIn URL, or resume PDF path (`public/resume.pdf` -> `'/resume.pdf'`).

## Deploying to `tuckers.place` (GitHub -> Cloudflare Workers Builds)

1. Push this repository to GitHub (e.g., `h00d-rat/tuckers-place`).
2. In the **Cloudflare Dashboard -> Compute (Workers) -> Workers & Pages -> Create -> Import a repository**, connect your GitHub repo.
3. Configure the build settings:
   - **Build command:** `npm run build`
   - **Deploy command:** `npx wrangler deploy`
4. After the first deploy, open the Worker's **Settings -> Domains & Routes -> Add -> Custom Domain** and add `tuckers.place` (and optionally `www.tuckers.place`).
5. *(Optional)* In Cloudflare **Email -> Email Routing**, route `hi@tuckers.place` to your personal inbox.
