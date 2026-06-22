import { NextResponse, type NextRequest } from "next/server";
import * as jose from "jose";

const JWT_SECRET_KEY = new TextEncoder().encode(
  process.env.JWT_SECRET || '82ceaf00c47f99f96f3ab90eb7f8425d88ac5afb40dcfe04ab2e05395beda5b015fa0c0cc2d907d13c0dbe0e252145d7853b1fd40b07f5bae61fe6e3861006d0'
);

async function verifySessionToken(token: string) {
  try {
    const { payload } = await jose.jwtVerify(token, JWT_SECRET_KEY, {
      algorithms: ['HS256'],
    });
    return payload;
  } catch (error) {
    return null;
  }
}

export async function middleware(request: NextRequest) {
  const sessionToken = request.cookies.get("session_token")?.value;
  
  let userPayload = null;
  if (sessionToken) {
    userPayload = await verifySessionToken(sessionToken);
  }

  const { pathname } = request.nextUrl;

  // Protect /admin routes
  if (pathname.startsWith("/admin")) {
    // Skip protection for login page
    if (pathname === "/admin/login") {
      if (userPayload && userPayload.role === "admin") {
        return NextResponse.redirect(new URL("/admin/dashboard", request.url));
      }
      return NextResponse.next();
    }

    // Protect all other /admin routes - must be logged in and have admin role
    if (!userPayload || userPayload.role !== "admin") {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public (static assets like .png, .jpg)
     */
    "/((?!_next/static|_next/image|favicon\\.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|pdf|ico)$).*)",
  ],
};
