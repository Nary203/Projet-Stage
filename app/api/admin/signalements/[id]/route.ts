// app/api/admin/signalements/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const awaitedParams = await params;
    const { traite } = await request.json();
    const signalementId = parseInt(awaitedParams.id);

    const updatedSignalement = await prisma.signalement.update({
      where: { id: signalementId },
      data: { traite }
    });

    // Si le signalement est marqué comme traité, on peut aussi mettre à jour l'avis
    if (traite) {
      await prisma.avis.update({
        where: { id: updatedSignalement.avisId },
        data: { signale: false } // On désactive le flag "signale" sur l'avis
      });
    }

    return NextResponse.json(updatedSignalement);
  } catch (error) {
    console.error('Erreur lors du traitement du signalement:', error);
    return NextResponse.json(
      { error: 'Erreur lors du traitement du signalement' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const awaitedParams = await params;
    const signalementId = parseInt(awaitedParams.id);

    await prisma.signalement.delete({
      where: { id: signalementId }
    });

    return NextResponse.json({ message: 'Signalement supprimé avec succès' });
  } catch (error) {
    console.error('Erreur lors de la suppression du signalement:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la suppression du signalement' },
      { status: 500 }
    );
  }
}