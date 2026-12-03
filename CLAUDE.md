# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Structure

This is a personal portfolio website. The active project lives in `my-portfolio/` — a React + Vite single-page app. It is hosted on Vercel (project Root Directory: `my-portfolio`), which builds the site and runs the serverless functions in `my-portfolio/api/`. Pushes to `main` deploy to production; other branches get preview URLs. The look comes from the "Konstantinos Bous Design System" (Portfolio v5 layout).

## Commands

All commands should be run from the `my-portfolio/` directory:

```bash
cd my-portfolio

npm run dev       # Start dev server with HMR
npm run build     # Production build to dist/
npm run preview   # Preview production build locally
npm run lint      # Run ESLint
```

## Architecture

- **Entry point**: `src/main.jsx` → renders `<App />` into `#root`
- **App shell**: `src/App.jsx` → renders `<Portfolio />`
- **Page**: `src/Portfolio.jsx` — all sections (nav, hero, work, experience, about, contact, footer)
- **Content**: `src/data.js` — every piece of text, project, job and link; edit this to update the site
- **Styles**: `src/index.css` (plain CSS, no Tailwind) + `src/styles/tokens-colors.css` (design-system colour tokens)
- **API**: `api/*.js` — Vercel serverless functions (Node, Web `Request`/`Response` handlers like `export function GET()`), served at `/api/*`. `api/contact.js` turns the contact form into a Salesforce Lead (OAuth client credentials flow; needs `SF_LOGIN_URL`, `SF_CLIENT_ID`, `SF_CLIENT_SECRET`, optional `SF_API_VERSION`; answers 503 until they are set, and the form then points visitors to email). `npm run dev` does not serve them; use `vercel dev` for that. Secrets (e.g. Salesforce credentials) go in Vercel environment variables, never in `src/`
- **Vercel config**: `vercel.json` (Vite framework, long cache for hashed `/assets/*`)

**Key dependencies:** `lucide-react` (icons)

## ESLint Notes

- `no-unused-vars` ignores variables matching `^[A-Z_]` (uppercase constants/components are allowed to be declared without use)
- Config targets `.js` and `.jsx` files only (no TypeScript)
