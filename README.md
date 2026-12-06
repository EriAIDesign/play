# EriAIDesign portfolio

Static portfolio for Eri (EriAIDesign). No build step and no runtime dependencies: open `index.html`, or serve the folder with any static host.

```bash
python3 -m http.server 8080
```

## Refresh App Store data

App names, icons, prices, genres, release dates, and store links are fetched from the iTunes lookup API and written into `index.html` and `assets/`. Wording in `scripts/apps.curated.json` is the only hand-written layer (problem lines and short summaries).

```bash
node scripts/build-data.mjs
```

## Deploy

**GitHub Pages (project site).** Push this folder to a repository, then Settings → Pages → Deploy from branch → `/` (root) on `main`. The site will be at `https://<user>.github.io/<repo>/`.

**GitHub Pages (user site, `eriaidesign.github.io`).** Push to the `EriAIDesign.github.io` repository, branch `main`. The site will be at `https://eriaidesign.github.io/`.

**Any other static host** (Cloudflare Pages, Netlify, S3): publish this directory as the site root. There is no install and no build command.

The page head uses `https://eriaidesign.github.io/play/` (canonical, `og:url`, `og:image`, `twitter:image`). If the public URL is different, replace that origin in `index.html` so link previews on X point at this site. The image is `og.png` (2400×1260).

## Notes

- Japanese is the default language. The page also offers English, 简体中文, and an AI-readable view. `llms.txt` and JSON-LD (Person + SoftwareApplication) use the same facts.
- The icon playground and UX診察 respect `prefers-reduced-motion`: icons sit in a static grid, and motion is reduced to state changes.
- Do not add an email address, a street address, or a kanji surname. The public name is Eri (EriAIDesign). App Store URLs stay as the store publishes them.
