//app/api/avis/[id]/signalements/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const awaitedParams = await params;
    const avisId = parseInt(awaitedParams.id);
    
    // Vérifier que l'ID est valide
    if (isNaN(avisId)) {
      return NextResponse.json(
        { error: 'ID d\'avis invalide.' },
        { status: 400 }
      );
    }

    const { raison, utilisateurId } = await request.json();

    // Validation des données requises
    if (!raison || !utilisateurId) {
      return NextResponse.json(
        { error: 'Raison et utilisateurId sont requis.' },
        { status: 400 }
      );
    }

    // Vérifier si l'avis existe
    const avis = await prisma.avis.findUnique({
      where: { id: avisId }
    });

    if (!avis) {
      return NextResponse.json(
        { error: 'Avis non trouvé.' },
        { status: 404 }
      );
    }

    // Vérifier si l'utilisateur existe
    const utilisateur = await prisma.user.findUnique({
      where: { id: utilisateurId }
    });

    if (!utilisateur) {
      return NextResponse.json(
        { error: 'Utilisateur non trouvé.' },
        { status: 404 }
      );
    }

    // Vérifier si l'utilisateur a déjà signalé cet avis
    const signalementExistant = await prisma.signalement.findFirst({
      where: {
        avisId,
        utilisateurId
      }
    });

    if (signalementExistant) {
      return NextResponse.json(
        { error: 'Vous avez déjà signalé cet avis.' },
        { status: 409 }
      );
    }

    // Créer le signalement
    const signalement = await prisma.signalement.create({
      data: {
        raison,
        avisId,
        utilisateurId,
        traite: false
      }
    });

    // Marquer l'avis comme signalé (seulement si ce n'est pas déjà le cas)
    if (!avis.signale) {
      await prisma.avis.update({
        where: { id: avisId },
        data: { signale: true }
      });
    }

    return NextResponse.json({ 
      success: true,
      signalement 
    }, { status: 201 });

  } catch (error) {
    console.error('Erreur lors du signalement:', error);
    return NextResponse.json(
      { 
        error: 'Une erreur est survenue lors du signalement.',
        details: error instanceof Error ? error.message : 'Erreur inconnue'
      },
      { status: 500 }
    );
  }
}