import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// GET - Récupérer tous les signalements (pour l'admin)
export async function GET(request: NextRequest) {
  try {
    const signalements = await prisma.signalement.findMany({
      include: {
        avis: {
          include: {
            entreprise: {
              select: {
                id: true,
                nom: true
              }
            },
            utilisateur: {
              select: {
                nom: true,
                email: true
              }
            }
          }
        },
        utilisateur: {
          select: {
            id: true,
            nom: true,
            email: true
          }
        }
      },
      where: {
        traite: false // Seulement les signalements non traités
      },
      orderBy: {
        date: 'desc'
      }
    });

    return NextResponse.json(signalements);
  } catch (error) {
    console.error('Erreur lors de la récupération des signalements:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des signalements' },
      { status: 500 }
    );
  }
}