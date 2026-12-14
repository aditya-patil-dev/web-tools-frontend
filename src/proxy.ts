import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_ACCESS_SECRET);

export async function proxy(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;
  const response = NextResponse.next();

  // 1. Handle ?bypass=true query parameter to set maintenance bypass cookie
  if (searchParams.get("bypass") === "true") {
    response.cookies.set("maintenance_bypass", "true", {
      path: "/",
      maxAge: 86400, // 24 hours
      sameSite: "lax",
    });
  }

  // 2. Handle ?bypass=false or ?bypass=clear to remove maintenance bypass cookie
  if (searchParams.get("bypass") === "false" || searchParams.get("bypass") === "clear") {
    response.cookies.delete("maintenance_bypass");
  }

  // If user is already logged in and visits /admin-login, redirect to /admin
  if (pathname === "/admin-login") {
    const token = req.cookies.get("admin_token")?.value;
    if (token) {
      try {
        const { payload } = await jwtVerify(token, JWT_SECRET);
        if (["admin", "support", "super_admin"].includes(payload.role as string)) {
          return NextResponse.redirect(new URL("/admin", req.url));
        }
      } catch {
        // invalid token, let them stay on /admin-login
      }
    }
    return response;
  }

  // ---------------------------------------------------------------------------
  // 3. Customer Authentication check for /account & /seo/projects
  // ---------------------------------------------------------------------------
  const isCustomerProtected =
    pathname === "/account" ||
    pathname.startsWith("/account/") ||
    pathname === "/seo/projects" ||
    pathname.startsWith("/seo/projects/");

  if (isCustomerProtected) {
    const token = req.cookies.get("auth_token")?.value;

    if (!token) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("redirect", pathname + (req.nextUrl.search || ""));
      return NextResponse.redirect(loginUrl);
    }

    try {
      if (JWT_SECRET && JWT_SECRET.length > 0) {
        await jwtVerify(token, JWT_SECRET);
      }
    } catch {
      const redirectResponse = NextResponse.redirect(new URL("/login", req.url));
      redirectResponse.cookies.delete("auth_token");
      redirectResponse.cookies.delete("auth_user");
      return redirectResponse;
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Customer reverse-redirect: if already logged in and visits /login or /signup
  // ---------------------------------------------------------------------------
  if (pathname === "/login" || pathname === "/signup") {
    const token = req.cookies.get("auth_token")?.value;
    if (token) {
      try {
        if (JWT_SECRET && JWT_SECRET.length > 0) {
          await jwtVerify(token, JWT_SECRET);
        }
        const redirectParam = searchParams.get("redirect");
        const target = redirectParam || "/seo/tools/keyword-research";
        return NextResponse.redirect(new URL(target, req.url));
      } catch {
        // Token invalid, allow access to login/signup
      }
    }
    return response;
  }

  // ---------------------------------------------------------------------------
  // 5. Admin Authentication check for /admin routes only (excludes /admin-login)
  // ---------------------------------------------------------------------------
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    const token = req.cookies.get("admin_token")?.value;

    if (!token) {
      const loginUrl = new URL("/admin-login", req.url);
      loginUrl.searchParams.set("redirect", pathname + (req.nextUrl.search || ""));
      return NextResponse.redirect(loginUrl);
    }

    try {
      const { payload } = await jwtVerify(token, JWT_SECRET);

      if (!["admin", "support", "super_admin"].includes(payload.role as string)) {
        const loginUrl = new URL("/admin-login", req.url);
        loginUrl.searchParams.set("redirect", pathname + (req.nextUrl.search || ""));
        return NextResponse.redirect(loginUrl);
      }
    } catch {
      const redirectResponse = NextResponse.redirect(new URL("/admin-login", req.url));
      redirectResponse.cookies.delete("admin_token");
      redirectResponse.cookies.delete("admin_user");
      return redirectResponse;
    }
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
