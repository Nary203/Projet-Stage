// app/api/admin/users/[id]/approve/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> } // Ajoutez Promise<>
) {
  try {
    const awaitedParams = await params; // Await les params
    const userId = parseInt(awaitedParams.id);
    
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        estApprouve: true
      }
    });

    return NextResponse.json(updatedUser);
  } catch (error) {
    console.error('Erreur lors de l\'approbation de l\'utilisateur:', error);
    return NextResponse.json(
      { error: 'Erreur lors de l\'approbation de l\'utilisateur' },
      { status: 500 }
    );
  }
}