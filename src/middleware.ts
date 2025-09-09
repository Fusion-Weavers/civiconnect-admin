import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { auth } from '@/lib/firebase';

// This function can be marked `async` if using `await` inside
export function middleware(request: NextRequest) {
  // NOTE: This is a simplistic middleware for demonstration.
  // In a real-world scenario, you would likely use a more robust
  // solution that involves server-side session validation.

  const { pathname } = request.nextUrl;

  // The cookie name can vary based on your Firebase project ID and setup.
  // Using a generic-sounding name as a placeholder. A more reliable
  // check might involve a server-side library or different session strategy.
  const isLoggedIn = request.cookies.has('firebase-auth-token') || 
                     request.cookies.toString().includes('firebase-auth-token');

  const publicRoutes = ['/login', '/register'];
  const isPublicRoute = publicRoutes.some(path => pathname.startsWith(path));

  // If the user is logged in and tries to access a public route, redirect to dashboard
  if (isLoggedIn && isPublicRoute) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  // If the user is not logged in and not on a public route, redirect to login
  if (!isLoggedIn && !isPublicRoute) {
    return NextResponse.redirect(new URL('/login', request.url));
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
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
