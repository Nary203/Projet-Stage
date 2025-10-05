// app/api/admin/reviews/[id]/approve/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> } // Ajoutez Promise<>
) {
  try {
    const awaitedParams = await params; // Await les params
    const reviewId = parseInt(awaitedParams.id);
    
    const updatedReview = await prisma.avis.update({
      where: { id: reviewId },
      data: {
        approuve: true,
        signale: false
      }
    });

    return NextResponse.json(updatedReview);
  } catch (error) {
    console.error('Erreur lors de l\'approbation de l\'avis:', error);
    return NextResponse.json(
      { error: 'Erreur lors de l\'approbation de l\'avis' },
      { status: 500 }
    );
  }
}