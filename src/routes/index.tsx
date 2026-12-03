import { createFileRoute } from "@tanstack/react-router";
import { SolidaShowcase } from "@/components/solida/showcase";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SOLIDA — Residential Architecture & Construction" },
      {
        name: "description",
        content:
          "Private limestone and concrete residences across Paros and the Aegean islands. Explore SOLIDA's five-stage build sequence, capabilities, and studio practice since 1989.",
      },
      { property: "og:title", content: "SOLIDA — Residential Architecture & Construction" },
      {
        property: "og:description",
        content:
          "Private limestone and concrete residences across Paros and the Aegean islands. Explore SOLIDA's five-stage build sequence, capabilities, and studio practice since 1989.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SolidaShowcase,
});
