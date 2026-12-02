import { writeFileSync } from "node:fs";
import path from "node:path";
import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";
import { nitro } from "nitro/vite";

const isGitHubActions = Boolean(process.env.GITHUB_ACTIONS);
const base = isGitHubActions ? "/3D-website-Construction/" : "/";

export default defineConfig({
  base,
  plugins: [
    tsConfigPaths(),
    tailwindcss(),
    tanstackStart({
      server: { entry: "server" },
      prerender: {
        enabled: isGitHubActions,
        crawlLinks: false,
      },
    }),
    nitro(),
    viteReact(),
    {
      name: "github-pages-nojekyll",
      apply: "build",
      closeBundle() {
        if (!isGitHubActions) return;
        writeFileSync(path.resolve(".output/public/.nojekyll"), "");
      },
    },
  ],
});
