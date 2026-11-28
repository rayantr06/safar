import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "./lib/supabase/middleware";

// Maintenance mode: set MAINTENANCE_MODE=true to show /maintenance to public
// visitors. Staff areas, sign-in, API routes and SEO files stay reachable.
// "/partner" matches the provider portal only, not the public "/partners" page.
const MAINTENANCE_EXEMPT = ["/maintenance", "/admin", "/partner", "/login", "/portal-login", "/auth", "/api", "/robots.txt", "/sitemap.xml"];

function isMaintenanceExempt(path: string) {
  return MAINTENANCE_EXEMPT.some((p) => path === p || path.startsWith(`${p}/`));
}

export async function middleware(request: NextRequest) {
  if (process.env.MAINTENANCE_MODE === "true" && !isMaintenanceExempt(request.nextUrl.pathname)) {
    return NextResponse.rewrite(new URL("/maintenance", request.url));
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
