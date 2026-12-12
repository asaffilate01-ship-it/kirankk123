import { t } from "@/lib/i18n";
import { QueryClient,QueryClientProvider } from "@tanstack/react-query";
import {
HeadContent,
Link,
Outlet,
Scripts,
createRootRouteWithContext,
useRouter,
useRouterState,
} from "@tanstack/react-router";
import { useEffect,type ReactNode } from "react";

import { SiteChrome } from "@/components/site-chrome";
import { CookieConsent } from "../components/CookieConsent";
import corporateCss from "../corporate.css?url";
import { LanguageProvider } from "../lib/i18n";
import { reportLovableError } from "../lib/lovable-error-reporting";
import appCss from "../styles.css?url";
import workspaceCss from "../workspace.css?url";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">{t("Page not found")}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{t("The page you're looking for doesn't exist or has been moved.")}</p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >{t("Go home")}</Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: unknown; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">{t("This page didn't load")}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t("Something went wrong on our end. You can try refreshing or head back home.")}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >{t("Try again")}</button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >{t("Go home")}</a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "default" },
      { name: "apple-mobile-web-app-title", content: "iTechLounge" },
      { name: "theme-color", content: "#ffffff" },
      { title: "iTechLounge — digital ideas. beautifully built." },
      {
        name: "description",
        content:
          "iTechLounge builds and operates 100 UK, German and international digital brands — practical software for businesses, families and communities.",
      },
      { name: "author", content: "iTechLounge" },
      { property: "og:site_name", content: "iTechLounge" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: corporateCss },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@500;600;700;800&display=swap" },
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "stylesheet", href: workspaceCss },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
      { rel: "apple-touch-icon", href: "/favicon.png" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "iTechLounge",
          url: "https://itechlounge.co.uk",
          logo: "https://itechlounge.co.uk/favicon.png",
          slogan: "digital ideas. beautifully built.",
          email: "hello@itechlounge.co.uk",
          contactPoint: [
            {
              "@type": "ContactPoint",
              contactType: "customer support",
              email: "hello@itechlounge.co.uk",
            },
          ],
        }),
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
  const path = useRouterState({ select: (state) => state.location.pathname });
  const corporate = ["/", "/services", "/industries", "/about", "/contact"].includes(path);

  useEffect(() => {
    // Registration does not imply installation or offline account functionality.
    if (corporate && window.isSecureContext && "serviceWorker" in navigator) {
      void navigator.serviceWorker.register("/service-worker.js", { scope: "/", updateViaCache: "none" }).catch(() => {
        // Unsupported or blocked registrations must not break the website.
      });
    }
  }, [corporate]);

  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
        {corporate ? <SiteChrome><Outlet /></SiteChrome> : <div className="private-site"><Outlet /></div>}
        <CookieConsent />
      </LanguageProvider>
    </QueryClientProvider>
  );
}
