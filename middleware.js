import { NextResponse } from 'next/server';

export function middleware(request) {
  const token = request.cookies.get('auth_token') || 
                request.headers.get('authorization')?.replace('Bearer ', '');
  
  const { pathname } = request.nextUrl;
  
  console.log('Middleware: Path:', pathname, 'Token exists:', !!token);
  
  // Public paths (no auth required)
  const publicPaths = ['/login'];
  const isPublicPath = publicPaths.includes(pathname);
  
  // If user is on login page and has token, redirect to home
  if (isPublicPath && token) {
    console.log('Middleware: User logged in, redirecting from login to home');
    return NextResponse.redirect(new URL('/', request.url));
  }
  
  // If user is on protected page and no token, redirect to login
  if (!isPublicPath && !token) {
    console.log('Middleware: No token, redirecting to login');
    const loginUrl = new URL('/login', request.url);
    return NextResponse.redirect(loginUrl);
  }
  
  // Allow the request to proceed
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|public).*)',
  ],
};