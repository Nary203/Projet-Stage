// app/api/admin/reviews/[id]/status/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const awaitedParams = await params;
    const reviewId = parseInt(awaitedParams.id);
    
    if (isNaN(reviewId)) {
      return NextResponse.json(
        { error: 'ID avis invalide.' },
        { status: 400 }
      );
    }

    const { approuve } = await request.json();

    const avis = await prisma.avis.update({
      where: { id: reviewId },
      data: { approuve },
    });

    return NextResponse.json({ avis });
  } catch (error) {
    console.error('Erreur lors de la mise à jour du statut de l\'avis:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour du statut' },
      { status: 500 }
    );
  }
}