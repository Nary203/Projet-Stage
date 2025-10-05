// app/api/admin/entreprises/[id]/status/route.ts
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