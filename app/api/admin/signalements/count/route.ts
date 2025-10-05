// app/api/admin/signalements/count/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const count = await prisma.signalement.count({
      where: {
        traite: false // Compter seulement les signalements non traités
      }
    });

    return NextResponse.json({ count });
  } catch (error) {
    console.error('Erreur lors du comptage des signalements:', error);
    return NextResponse.json(
      { error: 'Erreur lors du comptage des signalements' },
      { status: 500 }
    );
  }
}