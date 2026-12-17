import { NextResponse } from "next/server";
import { jwtVerify } from "jose";

const COOKIE_NAME = "ag_session";
const DEV_SECRET = "dev-insecure-secret-change-me";

function getSecret() {
  const value = process.env.AUTH_SECRET;
  if (value) return new TextEncoder().encode(value);
  if (process.env.NODE_ENV === "production") {
    throw new Error("AUTH_SECRET must be set in production");
  }
  return new TextEncoder().encode(DEV_SECRET);
}

async function isAuthed(request) {
  const token = request.cookies.get(COOKIE_NAME)?.value;
  if (!token) return false;
  try {
    await jwtVerify(token, getSecret());
    return true;
  } catch {
    return false;
  }
}

export async function middleware(request) {
  const { pathname } = request.nextUrl;

  // Let API routes, Next internals, and static files through.
  if (
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    pathname.startsWith("/medals") ||
    pathname === "/default-profile.png"
  ) {
    return NextResponse.next();
  }

  const authed = await isAuthed(request);
  const isAuthPage = pathname === "/login" || pathname === "/register";
  const isPublicPage = pathname === "/";

  if (!authed && !isAuthPage && !isPublicPage) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  if (authed && (isAuthPage || isPublicPage)) {
    const url = request.nextUrl.clone();
    url.pathname = "/lobby";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|.*\\..*).*)"],
};
