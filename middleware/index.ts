import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

export async function middleware(request: NextRequest) {
    const sessionCookie = getSessionCookie(request);
    
    // If user is not authenticated and trying to access protected routes
    if (!sessionCookie) {
        // Allow access to public routes
        const publicRoutes = ['/', '/sign-in', '/sign-up'];
        const isPublicRoute = publicRoutes.some(route => 
            request.nextUrl.pathname === route || 
            request.nextUrl.pathname.startsWith('/assets')
        );
        
        if (!isPublicRoute) {
            return NextResponse.redirect(new URL("/", request.url));
        }
    } else {
        // If user is authenticated and trying to access auth pages, redirect to dashboard
        const authRoutes = ['/sign-in', '/sign-up'];
        const isAuthRoute = authRoutes.some(route => request.nextUrl.pathname === route);
        
        if (isAuthRoute) {
            return NextResponse.redirect(new URL("/dashboard", request.url));
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        '/((?!api|_next/static|_next/image|favicon.ico).*)',
    ],
};