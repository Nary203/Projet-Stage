import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const awaitedParams = await params;
    const avisId = parseInt(awaitedParams.id);
    
    if (isNaN(avisId)) {
      return NextResponse.json({ error: 'ID invalide' }, { status: 400 });
    }

    const { utilisateurId, action } = await request.json(); // 'like' ou 'dislike'

    // Vérifier si l'avis existe
    const avis = await prisma.avis.findUnique({ where: { id: avisId } });
    if (!avis) {
      return NextResponse.json({ error: 'Avis non trouvé' }, { status: 404 });
    }

    // Implémentez la logique de like/dislike ici
    // Vous devrez créer une table pour stocker les interactions

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erreur like/dislike:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}