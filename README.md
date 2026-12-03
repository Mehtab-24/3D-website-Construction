# SOLIDA.

An architectural residential construction showcase built with **TanStack Start**, **GSAP**, **Lenis**, and a GPU-native scroll-scrubbed video pipeline.

**[View Live Site →](https://mehtab-24.github.io/3D-website-Construction/)**

---

## Highlights

* **Scroll-Scrubbed Construction Timeline:** All-Intra H.264 (`-g 1`) desktop and mobile video streams scrubbed directly via scroll progress, transitioning smoothly from site foundations to final handover.
* **3D Concave Capabilities Carousel:** Interactive 6-card curved cylinder with auto-rotation, hover-to-pause, click-to-center, two-finger horizontal trackpad support, keyboard navigation (`ArrowLeft` / `ArrowRight` / `Enter`), and a slide-out detail drawer.
* **Architectural Design System:** Warm basalt (`#0E0D0C`), travertine (`#F3EEE6`), and brushed bronze (`#C29B6B`) palette paired with **Zodiak**, **Switzer**, and **Fragment Mono** typography.
* **Consultation Flow:** 2×3 project scope selector modal with `mailto:` draft generation and one-click clipboard brief copy.
* **Static GitHub Pages Deployment:** Prerendered to `.output/public` with subpath-safe asset resolution (`/3D-website-Construction/`) via GitHub Actions.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | TanStack Start, React, TypeScript, Vite |
| **Styling** | Tailwind CSS, Custom CSS Tokens |
| **Motion & Scroll** | GSAP, Lenis Smooth Scroll |
| **Media Pipeline** | FFmpeg (All-Intra H.264, `xfade` transitions) |
| **Typography** | Fontshare (`Zodiak`, `Switzer`), Google Fonts (`Fragment Mono`) |
| **Deployment** | GitHub Actions → GitHub Pages (Static Prerender) |

---

## Local Development

```bash
# 1. Clone the repository
git clone https://github.com/Mehtab-24/3D-website-Construction.git
cd 3D-website-Construction

# 2. Install dependencies
npm ci

# 3. Start local dev server (http://localhost:3000)
npm run dev
```

---

## Production Build & Tests

```bash
# Run unit & routing tests
npm test

# Build static output for GitHub Pages (.output/public)
GITHUB_ACTIONS=true npm run build
```

---

## Project Structure

```text
├── .github/workflows/
│   └── deploy.yml             # Automated static build & GitHub Pages deploy
├── public/videos/
│   ├── solida-desktop.mp4     # All-Intra H.264 desktop scroll video
│   └── solida-mobile.mp4      # All-Intra H.264 mobile scroll video
├── src/
│   ├── assets/                # Distinct architectural & capability photography
│   ├── components/solida/
│   │   ├── content.ts         # Structured copy, coordinates, services & base-path helper
│   │   └── showcase.tsx       # Hero scrubber, 3D carousel, drawer, modal & footer
│   ├── routes/
│   │   ├── __root.tsx         # Document shell, fonts, inline SVG favicon & error states
│   │   └── index.tsx          # Main showcase entry route
│   ├── test/                  # Content & routing test suites
│   ├── router.tsx             # Basepath-aware TanStack Router config
│   └── styles.css             # Basalt/travertine/bronze tokens & layout styles
└── vite.config.ts             # Static prerender & .nojekyll build hook
```

---

## Author

Built by **Mehtab Singh**.
