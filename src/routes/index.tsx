import { createFileRoute } from "@tanstack/react-router";
import { SolidaShowcase } from "@/components/solida/showcase";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SOLIDA — Homes Built to Last" },
      {
        name: "description",
        content:
          "A considered approach to architectural construction. Explore SOLIDA's build process, residential services, and studio heritage since 1989.",
      },
      { property: "og:title", content: "SOLIDA — Homes Built to Last" },
      {
        property: "og:description",
        content:
          "A considered approach to architectural construction. Explore SOLIDA's build process, residential services, and studio heritage since 1989.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SolidaShowcase,
});
