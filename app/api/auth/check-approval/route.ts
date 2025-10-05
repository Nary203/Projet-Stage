// app/api/auth/check-approval/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'ID utilisateur requis.' },
        { status: 400 }
      )
    }

    const user = await prisma.user.findUnique({
      where: { id: parseInt(userId) },
      select: { estApprouve: true }
    })

    if (!user) {
      return NextResponse.json(
        { error: 'Utilisateur non trouvé.' },
        { status: 404 }
      )
    }

    return NextResponse.json({ estApprouve: user.estApprouve })
  } catch (error) {
    console.error('Erreur lors de la vérification de l\'approbation:', error)
    return NextResponse.json(
      { error: 'Une erreur est survenue lors de la vérification.' },
      { status: 500 }
    )
  }
}