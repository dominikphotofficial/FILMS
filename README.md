# DP FILMS — Dominik Šuškevič

Official cinema portfolio, bilingual SSR/SSG archive (`EN` / `LT`), and Firebase-backed CMS for **DP FILMS** (`films.dominikphotofficial.lt`).

- **English**: `/en`
- **Lietuvių**: `/lt`
- **CMS Studio**: `/admin.html` (protected via Google OAuth for verified `@dominikphotofficial.lt` accounts and the studio owner account)

## Architecture

- **Express SSR (`server.js`)**: Compresses responses, serves bilingual HTML via `src/render.js`, pulls published CMS entries from Cloud Firestore (`ai-studio-films-b00f9360-b71a-4b64-b576-2d66f5a64921`), and generates `/sitemap.xml`.
- **Static SSG (`npm run build`)**: Generates unified static directory pages (`/en/index.html`, `/lt/index.html`, `/en/filmography/*/index.html`, `/404.html`, etc.) directly from `src/render.js` so static hosting mirrors SSR output with zero markup divergence.
- **Self-Hosted Typography & Media**: Local subsetted `.woff2` fonts (`Archivo`, `Newsreader`, `IBM Plex Mono`) under `/assets/fonts/` and responsive `AVIF`/`WebP`/`JPG` assets under `/assets/media/`.

## Development & Verification

```bash
npm run build   # Generates unified static HTML routes from src/render.js
npm run lint    # Syntax checks server, client scripts, and render modules
npm start       # Starts Express SSR server on port 3000
```
