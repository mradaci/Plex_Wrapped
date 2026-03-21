import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest } from "@/lib/auth/jwt";

const PUBLIC_PATHS = ["/", "/callback", "/share", "/api/auth", "/api/health", "/api/og", "/api/share", "_next", "favicon"];

function isPublic(pathname: string): boolean {
  return PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/") || pathname.startsWith(p));
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Allow all public paths through
  if (isPublic(pathname)) return NextResponse.next();

  const session = await getSessionFromRequest(req);

  // Not authenticated — redirect to login
  if (!session) {
    const loginUrl = new URL("/", req.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Admin-only paths
  if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) {
    if (!session.isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.png$|.*\\.svg$|.*\\.ico$).*)",
  ],
};
