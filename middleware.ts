// middleware.ts (version corrigée)
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // Laisser passer toutes les routes API
  if (request.nextUrl.pathname.startsWith('/api/')) {
    return NextResponse.next();
  }

  // Laisser passer les routes publiques
  if (request.nextUrl.pathname === '/' || 
      request.nextUrl.pathname === '/login' ||
      request.nextUrl.pathname === '/register' ||
      request.nextUrl.pathname.startsWith('/entreprises/')) {
    return NextResponse.next();
  }

  // Vérifier l'accès admin seulement pour les routes admin
  if (request.nextUrl.pathname.startsWith('/admin')) {
    const authToken = request.cookies.get('authToken');
    const userData = request.cookies.get('userData');
    
    let user = null;
    try {
      if (userData) {
        user = JSON.parse(userData.value);
      }
    } catch (e) {
      console.error('Error parsing user data:', e);
    }

    if (!authToken || !user || user.role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/', request.url));
    }
  }

  // Pour les autres routes protégées (comme /profile)
  const authToken = request.cookies.get('authToken');
  if (!authToken) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/profile/:path*',
  ],
};