// app/api/auth/session/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    // Vérifier le token ou les cookies de session
    const authHeader = request.headers.get('authorization');
    const cookie = request.headers.get('cookie');
    
    // Ici vous devriez vérifier votre système d'authentification
    // Pour l'instant, on va vérifier localStorage côté serveur n'est pas possible
    // Donc on retourne une session vide
    
    return NextResponse.json({ 
      user: null,
      authenticated: false 
    });
    
  } catch (error) {
    console.error('Erreur lors de la vérification de session:', error);
    return NextResponse.json(
      { error: 'Erreur de session' },
      { status: 500 }
    );
  }
}