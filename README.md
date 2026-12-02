# SOLIDA — Architectural Construction

Single-page architectural construction showcase built with TanStack Start, React, TypeScript, and Tailwind CSS.

## Development

```sh
npm install
npm run dev
```

## Scripts

- `npm run dev` — Start the development server
- `npm run build` — Build for production
- `npm run preview` — Preview the production build
- `npm run test` — Run tests with Vitest
- `npm run lint` — Run ESLint

## GitHub Pages deployment

The deployment workflow uses a `PAGES_TOKEN` Actions secret to enable GitHub Pages if it is not already configured. Create a fine-grained personal access token with **Administration: write** and **Pages: write** access to this repository, then add it under **Settings → Secrets and variables → Actions**.
