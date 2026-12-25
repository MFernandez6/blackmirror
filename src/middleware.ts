import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";
import { suiteCookiePresent } from "@/lib/suite-cookie";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    if ((!token || token.revoked) && suiteCookiePresent(req.cookies)) {
      const url = req.nextUrl.clone();
      url.pathname = "/api/suite/continue";
      url.search = `?callbackUrl=${encodeURIComponent(`${req.nextUrl.pathname}${req.nextUrl.search}`)}`;
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) =>
        (!!token && !token.revoked) || suiteCookiePresent(req.cookies),
    },
    pages: {
      signIn: "/login",
    },
  }
);

export const config = {
  matcher: [
    "/inspections/:path*",
    "/api/inspections/:path*",
    "/api/claims/:path*",
    "/api/analyze-photo",
    "/api/contents",
  ],
};
