// app/api/admin/reviews/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const reviews = await prisma.avis.findMany({
      include: {
        entreprise: {
          select: {
            id: true,
            nom: true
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
      orderBy: {
        datePublication: 'desc'
      }
    });

    return NextResponse.json(reviews);
  } catch (error) {
    console.error('Erreur lors de la récupération des avis:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des avis' },
      { status: 500 }
    );
  }
}