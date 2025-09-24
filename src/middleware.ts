import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// This function can be marked `async` if using `await` inside
export function middleware(request: NextRequest) {
  // NOTE: This is a simplistic middleware for demonstration.
  // In a real-world scenario, you would likely use a more robust
  // solution that involves server-side session validation with role checking.

  const { pathname } = request.nextUrl;

  // The cookie name can vary based on your Firebase project ID and setup.
  // Using a generic-sounding name as a placeholder. A more reliable
  // check might involve a server-side library or different session strategy.
  const isLoggedIn =
    request.cookies.has("firebase-auth-token") ||
    request.cookies.toString().includes("firebase-auth-token");

  // Get user role from cookie (this would be set by the auth hook)
  const userRoleCookie = request.cookies.get("user-role");
  const userRole = userRoleCookie?.value;

  const publicRoutes = ["/login", "/register"];
  const isPublicRoute = publicRoutes.some((path) => pathname.startsWith(path));

  // Role-based route protection
  const stateAdminRoutes = ["/state"];
  const districtOfficerRoutes = ["/district"];

  const isStateAdminRoute = stateAdminRoutes.some((path) =>
    pathname.startsWith(path)
  );
  const isDistrictOfficerRoute = districtOfficerRoutes.some((path) =>
    pathname.startsWith(path)
  );

  // Handle root path redirect for logged in users
  if (isLoggedIn && pathname === "/") {
    if (userRole === "state_admin") {
      return NextResponse.redirect(new URL("/state/dashboard", request.url));
    } else if (userRole === "district_officer") {
      return NextResponse.redirect(new URL("/district/dashboard", request.url));
    } else {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  // If the user is logged in and tries to access a public route, redirect based on role
  if (isLoggedIn && isPublicRoute) {
    // Redirect to appropriate dashboard based on role
    if (userRole === "state_admin") {
      return NextResponse.redirect(new URL("/state/dashboard", request.url));
    } else if (userRole === "district_officer") {
      return NextResponse.redirect(new URL("/district/dashboard", request.url));
    } else {
      // Fallback to legacy dashboard for unmigrated users
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  // If the user is not logged in and not on a public route, redirect to login
  if (!isLoggedIn && !isPublicRoute) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Role-based access control for protected routes
  if (isLoggedIn) {
    // Prevent state admins from accessing main dashboard
    if (pathname === "/dashboard" && userRole === "state_admin") {
      return NextResponse.redirect(new URL("/state/dashboard", request.url));
    }
    
    // Prevent district officers from accessing main dashboard
    if (pathname === "/dashboard" && userRole === "district_officer") {
      return NextResponse.redirect(new URL("/district/dashboard", request.url));
    }

    // State admin routes - only accessible by state_admin role
    if (isStateAdminRoute && userRole !== "state_admin") {
      // Redirect to appropriate dashboard or show access denied
      if (userRole === "district_officer") {
        return NextResponse.redirect(
          new URL("/district/dashboard", request.url)
        );
      } else {
        return NextResponse.redirect(new URL("/dashboard", request.url));
      }
    }

    // District officer routes - only accessible by district_officer role
    if (isDistrictOfficerRoute && userRole !== "district_officer") {
      // Redirect to appropriate dashboard or show access denied
      if (userRole === "state_admin") {
        return NextResponse.redirect(new URL("/state/dashboard", request.url));
      } else {
        return NextResponse.redirect(new URL("/dashboard", request.url));
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};
