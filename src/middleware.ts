import { defineMiddleware } from "astro:middleware";

const BACKEND_URL =
  import.meta.env.PUBLIC_HONO_BACKEND_URL || "https://manajemenasprak-backend.iflabdev.workers.dev";

const MAINTENANCE_CACHE_TTL_MS = 60_000;
let maintenanceCache: { active: boolean; expiresAt: number } | null = null;

async function checkMaintenanceMode(): Promise<boolean> {
  const now = Date.now();
  if (maintenanceCache && now < maintenanceCache.expiresAt) {
    return maintenanceCache.active;
  }

  try {
    const res = await fetch(`${BACKEND_URL}/api/system/maintenance?app=informaticsweb`, {
      signal: AbortSignal.timeout(2500),
    });

    if (res.ok) {
      const data: any = await res.json();
      const active = !!(data?.active ?? data?.maintenance);
      maintenanceCache = { active, expiresAt: now + MAINTENANCE_CACHE_TTL_MS };
      return active;
    }
  } catch (error) {
    console.error("Failed to check maintenance mode (Backend down):", error);
  }

  // Keep the last known status on transient errors; avoid falsely showing /maintenance on a single timeout.
  return maintenanceCache ? maintenanceCache.active : false;
}

export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname } = context.url;

  const isStaticAsset =
    pathname.startsWith("/_image") ||
    pathname.startsWith("/_astro") ||
    (!pathname.startsWith("/api/") && pathname.includes("."));

  if (isStaticAsset) {
    return next();
  }

  const isMaintenance = await checkMaintenanceMode();

  if (isMaintenance && pathname.startsWith("/api/")) {
    return new Response(
      JSON.stringify({ error: "Service Unavailable", message: "Sistem sedang dalam perbaikan." }),
      {
        status: 503,
        headers: { "Content-Type": "application/json" },
      },
    );
  }

  if (isMaintenance && pathname !== "/maintenance") {
    return context.redirect("/maintenance", 302);
  }

  if (!isMaintenance && pathname === "/maintenance") {
    return context.redirect("/", 302);
  }

  const response = await next();

  const isPublicPage =
    pathname === "/" ||
    pathname.startsWith("/post") ||
    pathname.startsWith("/category") ||
    pathname.startsWith("/tag") ||
    pathname.startsWith("/tim") ||
    pathname.startsWith("/praktikum");

  if (isPublicPage && response.status === 200) {
    response.headers.set(
      "Cache-Control",
      "public, max-age=0, s-maxage=60, stale-while-revalidate=30",
    );
  }

  // Essential security headers
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "SAMEORIGIN");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");

  return response;
});
