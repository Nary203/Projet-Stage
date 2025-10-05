//app/api/admin/entreprises/[id]/stats/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const awaitedParams = await params;
    const entrepriseId = parseInt(awaitedParams.id);
    
    if (isNaN(entrepriseId)) {
      return NextResponse.json(
        { error: 'ID entreprise invalide.' },
        { status: 400 }
      );
    }

    const { isOpen } = await request.json();

    const entreprise = await prisma.entreprise.update({
      where: { id: entrepriseId },
      data: { isOpen },
    });

    return NextResponse.json({ entreprise });
  } catch (error) {
    console.error('Erreur lors de la mise à jour du statut de l\'entreprise:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour du statut' },
      { status: 500 }
    );
  }
}
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const awaitedParams = await params;
    const entrepriseId = parseInt(awaitedParams.id);
    
    if (isNaN(entrepriseId)) {
      return NextResponse.json(
        { error: 'ID entreprise invalide.' },
        { status: 400 }
      );
    }

    // Vérifier que l'entreprise existe
    const entreprise = await prisma.entreprise.findUnique({
      where: { id: entrepriseId },
      select: { id: true, nom: true }
    });

    if (!entreprise) {
      return NextResponse.json(
        { error: 'Entreprise non trouvée.' },
        { status: 404 }
      );
    }

    // Compter le nombre total d'avis pour cette entreprise
    const nombreAvis = await prisma.avis.count({
      where: { entrepriseId }
    });

    // Compter le nombre total de signalements pour les avis de cette entreprise
    const nombreSignalements = await prisma.signalement.count({
      where: {
        avis: {
          entrepriseId: entrepriseId
        }
      }
    });

    // Calculer la moyenne des notes pour cette entreprise
    const avis = await prisma.avis.findMany({
      where: { entrepriseId },
      select: { note: true }
    });

    const sommeNotes = avis.reduce((sum, avis) => sum + avis.note, 0);
    const moyenneNotes = nombreAvis > 0 ? sommeNotes / nombreAvis : 0;

    // Récupérer les avis récents pour affichage
    const avisRecents = await prisma.avis.findMany({
      where: { entrepriseId },
      include: {
        utilisateur: {
          select: {
            nom: true,
            email: true
          }
        },
        signalements: {
          select: {
            id: true,
            raison: true,
            date: true
          }
        }
      },
      orderBy: {
        datePublication: 'desc'
      },
      take: 5
    });

    return NextResponse.json({
      entreprise: {
        id: entreprise.id,
        nom: entreprise.nom
      },
      stats: {
        nombreAvis,
        nombreSignalements,
        moyenneNotes: parseFloat(moyenneNotes.toFixed(1)),
        sommeNotes
      },
      avisRecents
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des stats entreprise:', error);
    return NextResponse.json(
      { error: 'Une erreur est survenue.' },
      { status: 500 }
    );
  }
}