import { NextResponse, type NextRequest } from "next/server";
import * as jose from "jose";

function getSecretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET || "82ceaf00c47f99f96f3ab90eb7f8425d88ac5afb40dcfe04ab2e05395beda5b015fa0c0cc2d907d13c0dbe0e252145d7853b1fd40b07f5bae61fe6e3861006d0";
  return new TextEncoder().encode(secret);
}

async function verifySessionToken(token: string) {
  try {
    const { payload } = await jose.jwtVerify(token, getSecretKey(), {
      algorithms: ["HS256"],
    });
    return payload;
  } catch {
    // Token invalid, expired, or malformed — treat as unauthenticated
    return null;
  }
}

export async function middleware(request: NextRequest) {
  let userPayload: any = null;

  try {
    const sessionToken = request.cookies.get("session_token")?.value;
    if (sessionToken) {
      userPayload = await verifySessionToken(sessionToken);
    }
  } catch {
    // Cookie read or JWT verification failed — treat as unauthenticated
    userPayload = null;
  }

  const { pathname } = request.nextUrl;

  // Protect /admin routes
  if (pathname.startsWith("/admin")) {
    // Allow login page — redirect to dashboard if already logged in
    if (pathname === "/admin/login") {
      if (userPayload && (userPayload as any).role === "admin") {
        return NextResponse.redirect(new URL("/admin/dashboard", request.url));
      }
      return NextResponse.next();
    }

    // All other /admin routes require admin login
    if (!userPayload || (userPayload as any).role !== "admin") {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon\\.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|pdf|ico)$).*)",
  ],
};
