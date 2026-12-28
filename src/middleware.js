// ============================================
// FILE: /middleware.js (COMBINED WITH REDIRECTS - FIXED)
// ============================================

import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import { requiresAdmin } from "@/lib/apiAccess";

// Redirects and maintenance mode are loaded together and remembered for a
// minute, instead of two database lookups before every page.
const CONFIG_TTL_MS = 60 * 1000;
const CONFIG_RETRY_MS = 5 * 1000;
const CONFIG_TIMEOUT_MS = 3000;
let siteConfig = { maintenanceMode: false, redirects: new Map() };
let configExpiresAt = 0;
let configPromise = null;

async function loadSiteConfig(origin) {
  try {
    const res = await fetch(`${origin}/api/site-config`, {
      cache: "no-store",
      signal: AbortSignal.timeout(CONFIG_TIMEOUT_MS),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    siteConfig = {
      maintenanceMode: Boolean(data.maintenanceMode),
      redirects: new Map(data.redirects),
    };
    configExpiresAt = Date.now() + CONFIG_TTL_MS;
  } catch (err) {
    // Keep the last known settings and try again shortly.
    console.error("[MIDDLEWARE] Config load error:", err.message);
    configExpiresAt = Date.now() + CONFIG_RETRY_MS;
  }
}

async function getSiteConfig(request, event) {
  if (Date.now() < configExpiresAt) return siteConfig;

  configPromise ??= loadSiteConfig(request.nextUrl.origin).finally(() => {
    configPromise = null;
  });

  // The first load waits; later refreshes happen in the background.
  if (configExpiresAt === 0) await configPromise;
  else event.waitUntil(configPromise);

  return siteConfig;
}

// Same order as /api/redirects/check: exact match, then the other slash form.
function findRedirect(redirects, pathname) {
  const direct = redirects.get(pathname);
  if (direct) return direct;
  if (!pathname.endsWith("/")) return redirects.get(`${pathname}/`);
  return pathname.length > 1 ? redirects.get(pathname.slice(0, -1)) : undefined;
}

// Same cookie name as authOptions.js. Without it, getToken guesses the name from
// NEXTAUTH_URL, and a wrong guess would lock admins out.
const readToken = (request) =>
  getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
    cookieName:
      process.env.NODE_ENV === "production"
        ? "__Secure-next-auth.session-token"
        : "next-auth.session-token",
  });

export async function middleware(request, event) {
  const { pathname } = request.nextUrl;

  console.log("[MIDDLEWARE] Processing:", pathname);

  // ========================================
  // 0. ADMIN-ONLY API (before every other rule)
  // ========================================
  if (requiresAdmin(request.method, pathname)) {
    const token = await readToken(request);

    if (token?.role !== "admin") {
      const message = token
        ? "Only admins can do this."
        : "Please sign in as an admin.";
      return NextResponse.json(
        { success: false, error: message, message },
        { status: token ? 403 : 401, headers: { "Cache-Control": "no-store" } },
      );
    }
  }

  // ========================================
  // 1. SKIP STATIC FILES & SPECIAL PATHS FIRST
  // ========================================
  const alwaysSkip = [
    "/_next/",
    "/static/",
    "/favicon.ico",
    "/api/redirects", // Skip redirect API itself
    "/api/site-config", // Read by this middleware
    "/api/auth", // Skip NextAuth to avoid state/cookie issues
  ];

  const shouldSkip = alwaysSkip.some((path) => pathname.startsWith(path));
  if (shouldSkip) {
    return NextResponse.next();
  }

  // ========================================
  // 2. URL REDIRECT CHECK (EARLY - Before Everything)
  // ========================================
  // Only skip redirect check for admin/dashboard/auth routes
  const skipRedirectRoutes = [
    "/admin",
    "/dashboard",
    "/auth",
    "/api/",
    "/maintenance",
    "/unauthorized",
  ];
  const shouldCheckRedirect = !skipRedirectRoutes.some((route) =>
    pathname.startsWith(route),
  );

  if (shouldCheckRedirect) {
    const { redirects } = await getSiteConfig(request, event);
    const toUrl = findRedirect(redirects, pathname);

    if (toUrl) {
      // Keep the admin "hits" counter working without delaying the visitor.
      event.waitUntil(
        fetch(
          `${request.nextUrl.origin}/api/redirects/check?path=${encodeURIComponent(pathname)}`,
          { cache: "no-store" },
        ).catch(() => {}),
      );
      return NextResponse.redirect(new URL(toUrl, request.url), 301);
    }
  }

  // ========================================
  // 3. MAINTENANCE MODE CHECK
  // ========================================
  const maintenanceExcluded = ["/admin", "/dashboard", "/api", "/maintenance"];
  const isMaintenanceExcluded = maintenanceExcluded.some((p) =>
    pathname.startsWith(p),
  );

  if (!isMaintenanceExcluded) {
    const { maintenanceMode } = await getSiteConfig(request, event);
    if (maintenanceMode) {
      return NextResponse.rewrite(new URL("/maintenance", request.url));
    }
  }

  // ========================================
  // 3b. ADMIN PAGES
  // ========================================
  // Checked here because "/" in the public list below matches every page.
  if (pathname === "/dashboard/admin" || pathname.startsWith("/dashboard/admin/")) {
    const token = await readToken(request);

    if (!token) {
      const url = new URL("/auth/signin", request.url);
      url.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(url);
    }
    if (token.role !== "admin") {
      return NextResponse.redirect(new URL("/unauthorized", request.url));
    }
  }

  // ========================================
  // 4. PUBLIC ROUTES (No Auth Required)
  // ========================================
  const publicRoutes = [
    "/auth",
    "/",
    "/maintenance",
    "/unauthorized",
    "/api/seo",
    "/api/products",
    "/api/blogs",
    "/api/trending",
    "/api/announcement",
    "/api/general-faqs",
    "/api/itcert-faqs",
    "/api/content1",
    "/api/content2",
    "/api/dumps",
    "/api/categories",
    "/api/faqs",
    "/api/maintenance-page",
    "/api/auth", // Let NextAuth run without middleware side effects
    "/api/redirects",
    "/_next",
    "/favicon.ico",
  ];

  const isPublicRoute = publicRoutes.some((route) =>
    pathname.startsWith(route),
  );

  if (isPublicRoute) {
    console.log("[MIDDLEWARE] ✅ Public route, allowing access");
    return NextResponse.next();
  }

  // ========================================
  // 5. AUTH CHECK FOR PROTECTED ROUTES
  // ========================================
  const token = await readToken(request);

  console.log("[MIDDLEWARE] Token:", token ? "Present" : "Missing");

  // Protected routes require authentication
  if (pathname.startsWith("/dashboard")) {
    if (!token) {
      console.log("[MIDDLEWARE] ❌ No token, redirecting to signin");
      const url = new URL("/auth/signin", request.url);
      url.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(url);
    }

    // Role-based access control
    const role = token.role || "guest";
    const subscription = token.subscription || "no";

    console.log("[MIDDLEWARE] Role:", role, "Subscription:", subscription);

    // Determine target dashboard
    let targetDashboard = "/dashboard/guest";
    if (role === "admin") {
      targetDashboard = "/dashboard/admin";
    } else if (role === "student" && subscription === "yes") {
      targetDashboard = "/dashboard/student";
    }

    // Redirect generic /dashboard to specific dashboard
    if (pathname === "/dashboard") {
      console.log("[MIDDLEWARE] Redirecting to:", targetDashboard);
      return NextResponse.redirect(new URL(targetDashboard, request.url));
    }

    // Restrict access based on role
    if (pathname.startsWith("/dashboard/admin") && role !== "admin") {
      console.log("[MIDDLEWARE] ❌ Admin access denied");
      return NextResponse.redirect(new URL("/unauthorized", request.url));
    }

    if (
      pathname.startsWith("/dashboard/student") &&
      (role !== "student" || subscription !== "yes")
    ) {
      console.log("[MIDDLEWARE] ❌ Student access denied");
      return NextResponse.redirect(new URL("/unauthorized", request.url));
    }

    if (pathname.startsWith("/dashboard/guest") && role !== "guest") {
      console.log("[MIDDLEWARE] ❌ Guest access denied");
      return NextResponse.redirect(new URL("/unauthorized", request.url));
    }
  }

  console.log("[MIDDLEWARE] ✅ Allowing request");
  return NextResponse.next();
}

export const config = {
  // Match all routes except static files
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
