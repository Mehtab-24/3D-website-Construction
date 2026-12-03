import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { type ReactNode } from "react";

import appCss from "../styles.css?url";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6 text-foreground">
      <div className="max-w-md border border-border bg-card p-8 text-center">
        <p className="font-mono text-xs tracking-[0.14em] text-accent uppercase">404</p>
        <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl font-normal tracking-tight text-foreground">
          Page Not Found
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          The page you requested could not be found or has moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center justify-center rounded-[2px] border border-primary bg-primary px-5 text-xs font-bold tracking-[0.08em] text-primary-foreground uppercase transition-colors hover:border-accent hover:bg-accent hover:text-accent-foreground"
          >
            Return to SOLIDA
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6 text-foreground">
      <div className="max-w-md border border-border bg-card p-8 text-center">
        <p className="font-mono text-xs tracking-[0.14em] text-accent uppercase">Error</p>
        <h1 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-normal tracking-tight text-foreground">
          Unable to Load Page
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          An unexpected issue interrupted loading. Reload the view or return to the showcase.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-[2px] border border-primary bg-primary px-5 text-xs font-bold tracking-[0.08em] text-primary-foreground uppercase transition-colors hover:border-accent hover:bg-accent hover:text-accent-foreground"
          >
            Try Again
          </button>
          <a
            href={import.meta.env.BASE_URL || "/"}
            className="inline-flex min-h-11 items-center justify-center rounded-[2px] border border-border bg-transparent px-5 text-xs font-semibold tracking-[0.08em] text-foreground uppercase transition-colors hover:border-accent hover:text-accent"
          >
            Return Home
          </a>
        </div>
      </div>
    </div>
  );
}

const FAVICON_SVG = encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#0E0D0C"/><rect x="3" y="3" width="58" height="58" fill="none" stroke="#C29B6B" stroke-opacity="0.35" stroke-width="1.5"/><text x="32" y="44" text-anchor="middle" font-family="Georgia,serif" font-size="34" fill="#C29B6B">S.</text></svg>',
);

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Each content route, / included, sets its own page metadata. Keep preview images on leaf routes.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "SOLIDA — Architectural Construction" },
      {
        name: "description",
        content:
          "Private residences engineered in limestone, timber, and architectural concrete across Paros and the Aegean islands since 1989.",
      },
      { property: "og:title", content: "SOLIDA — Architectural Construction" },
      {
        property: "og:description",
        content:
          "Private residences engineered in limestone, timber, and architectural concrete across Paros and the Aegean islands since 1989.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "icon",
        type: "image/svg+xml",
        href: `data:image/svg+xml,${FAVICON_SVG}`,
      },
      { rel: "preconnect", href: "https://api.fontshare.com" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://api.fontshare.com/v2/css?f[]=zodiak@400,500&f[]=switzer@400,500,600&display=swap",
      },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Fragment+Mono&display=swap",
      },
      {
        rel: "stylesheet",
        href: appCss,
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
        <script
          dangerouslySetInnerHTML={{
            __html:
              'if("scrollRestoration"in window.history){window.history.scrollRestoration="manual";}window.scrollTo(0,0);',
          }}
        />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
    </QueryClientProvider>
  );
}
