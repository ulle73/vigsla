import NextAuth from "next-auth";
import authConfig from "./auth.config";

const { auth } = NextAuth(authConfig);

const publicPathPrefixes = [
  "/",
  "/login",
  "/verktyg",
  "/guider",
  "/mallar",
  "/marknadsplats",
  "/rsvp",
  "/v",
  "/invitations",
  "/api/auth",
];

function isPublicPath(pathname: string) {
  if (pathname === "/") {
    return true;
  }

  return publicPathPrefixes
    .filter((prefix) => prefix !== "/")
    .some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

export default auth((request) => {
  const { pathname } = request.nextUrl;
  const isLoggedIn = Boolean(request.auth?.user);

  if (isPublicPath(pathname)) {
    return;
  }

  if (!isLoggedIn) {
    const loginUrl = new URL("/login", request.nextUrl);
    loginUrl.searchParams.set("callbackUrl", request.nextUrl.href);
    return Response.redirect(loginUrl);
  }

  if (pathname.startsWith("/admin") && !request.auth?.user?.isStaff) {
    return Response.redirect(new URL("/app", request.nextUrl));
  }
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
