import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { type ReactNode } from "react";

import appCss from "../styles.css?url";
import { SiteGuard } from "@/components/SiteGuard";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#02040C] px-4 font-sans selection:bg-primary/20">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/20 rounded-full blur-[120px] opacity-20" />
      </div>

      <div className="max-w-md text-center relative z-10">
        <h1 className="text-8xl font-black text-white tracking-tighter">404</h1>
        <h2 className="mt-4 text-xl font-bold text-white uppercase tracking-[0.2em]">Route Lost</h2>
        <p className="mt-6 text-sm text-secondary-foreground leading-relaxed opacity-60">
          The requested system module could not be located. Ensure your access token and connection string are correct.
        </p>
        <div className="mt-10">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-xl bg-white px-8 py-3.5 text-sm font-bold text-black transition-all hover:bg-white/90 active:scale-95 shadow-[0_10px_30px_rgba(255,255,255,0.1)]"
          >
            Reconnect Home
          </Link>
        </div>
      </div>
    </div>
  );
}


function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();


  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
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
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "VEQYN | System Optimization & Performance" },
      { name: "description", content: "VEQYN - A cutting-edge system optimization and performance management application." },
      { name: "author", content: "VEQYN" },
      { property: "og:title", content: "VEQYN | System Optimization & Performance" },
      { property: "og:description", content: "Optimize your system with VEQYN - a cutting-edge optimization system." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&family=Inter:wght@400;500;700;900&display=swap",
      },
      {
        rel: "stylesheet",
        href: appCss,
      },
      {
        rel: "modulepreload",
        href: "https://unpkg.com/@splinetool/viewer@1.12.98/build/spline-viewer.js",
      },
    ],
    scripts: [
      {
        type: "module",
        src: "https://unpkg.com/@splinetool/viewer@1.12.98/build/spline-viewer.js",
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
      <SiteGuard>
        <Outlet />
      </SiteGuard>
    </QueryClientProvider>
  );
}
