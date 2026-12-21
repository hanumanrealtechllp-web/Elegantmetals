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
import { ArrowLeft, ArrowUpRight } from "lucide-react";

import appCss from "../styles.css?url";
import { MotionRoot } from "@/components/motion";
import { getSiteContent } from "@/data/site-content";

function NotFoundComponent() {
  return (
    <div className="grain relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-ink-gradient px-4 text-white">
      <div className="grid-lines pointer-events-none absolute inset-0 -z-10 opacity-70" />
      <div className="max-w-xl text-center">
        <p className="fade-up font-display text-[clamp(5rem,16vw,9rem)] font-extrabold leading-none tracking-[-0.06em]">
          <span className="text-metal">404</span>
        </p>
        <h1
          className="fade-up mt-4 font-display text-2xl font-bold sm:text-3xl"
          style={{ "--d": "120ms" } as React.CSSProperties}
        >
          This page isn&apos;t in our stockyard.
        </h1>
        <p
          className="fade-up mt-3 text-sm leading-6 text-white/65 sm:text-base"
          style={{ "--d": "220ms" } as React.CSSProperties}
        >
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <div
          className="fade-up mt-9 flex flex-wrap justify-center gap-3"
          style={{ "--d": "320ms" } as React.CSSProperties}
        >
          <Link
            to="/"
            className="btn-shine inline-flex h-11 items-center gap-2 rounded-full bg-gradient-to-br from-brand-ember to-brand-red px-6 text-sm font-semibold text-white shadow-lg"
          >
            <ArrowLeft className="size-4" /> Back to home
          </Link>
          <Link
            to="/products"
            className="glass inline-flex h-11 items-center gap-2 rounded-full px-6 text-sm font-semibold text-white"
          >
            View products <ArrowUpRight className="size-4" />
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
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
          This page didn&apos;t load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex h-11 items-center justify-center rounded-full border border-input bg-background px-6 text-sm font-semibold text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  // Approved products, photos and quality points from the database, for every page.
  loader: () => getSiteContent(),
  // Re-read at most once a minute while someone browses; a page reload always reads fresh.
  staleTime: 60_000,
  head: () => ({
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { name: "theme-color", content: "#141627" },
      { title: "Elegant Metals & Minerals Pvt Ltd" },
      {
        name: "description",
        content: "Billets, blooms, and round bars from Elegant Metals & Minerals Pvt Ltd.",
      },
      { name: "author", content: "Elegant Metals & Minerals Pvt Ltd" },
      { property: "og:site_name", content: "Elegant Metals & Minerals Pvt Ltd" },
      { property: "og:title", content: "Elegant Metals & Minerals Pvt Ltd" },
      {
        property: "og:description",
        content: "Billets, blooms, and round bars from Elegant Metals & Minerals Pvt Ltd.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      // Header logo on the site's navy. "?v=3" makes browsers drop older cached icons.
      { rel: "icon", href: "/favicon.ico?v=3", sizes: "16x16 32x32 48x48" },
      { rel: "icon", href: "/favicon.png?v=3", type: "image/png", sizes: "256x256" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png?v=3", sizes: "180x180" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Archivo+Black&family=Inter:wght@400;500;600;700&family=Sora:wght@500;600;700;800&display=swap",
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
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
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
      <MotionRoot />
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
    </QueryClientProvider>
  );
}
