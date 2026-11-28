import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "./lib/supabase/middleware";

// Maintenance mode shows /maintenance to public visitors. Turn it on with
// MAINTENANCE_ON below (then merge to main), or with MAINTENANCE_MODE=true in
// the environment. Set MAINTENANCE_ON back to false to reopen the site.
// Staff areas, sign-in, API routes and SEO files stay reachable.
// "/partner" matches the provider portal only, not the public "/partners" page.
const MAINTENANCE_ON = true;
const MAINTENANCE_EXEMPT = ["/maintenance", "/admin", "/partner", "/login", "/portal-login", "/auth", "/api", "/robots.txt", "/sitemap.xml"];

function isMaintenanceExempt(path: string) {
  return MAINTENANCE_EXEMPT.some((p) => path === p || path.startsWith(`${p}/`));
}

export async function middleware(request: NextRequest) {
  const maintenance = MAINTENANCE_ON || process.env.MAINTENANCE_MODE === "true";
  if (maintenance && !isMaintenanceExempt(request.nextUrl.pathname)) {
    // 503 + Retry-After tells search engines the downtime is temporary, so the
    // page's noindex tag doesn't get the real pages dropped from the index.
    return NextResponse.rewrite(new URL("/maintenance", request.url), {
      status: 503,
      headers: { "Retry-After": "86400" },
    });
  }
  return await updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * Feel free to modify this pattern to include more paths.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
