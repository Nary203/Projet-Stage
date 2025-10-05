// app/api/auth/demande-info/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token');

    if (!token) {
      return NextResponse.json(
        { error: 'Token manquant.' },
        { status: 400 }
      )
    }

    const demande = await prisma.demandeReinitialisation.findUnique({
      where: { token },
      include: {
        utilisateur: {
          select: {
            id: true,
            nom: true,
            email: true,
            role: true
          }
        }
      }
    })

    if (!demande) {
      return NextResponse.json(
        { error: 'Demande non trouvée.' },
        { status: 404 }
      )
    }

    return NextResponse.json({ demande })

  } catch (error) {
    console.error('Erreur:', error)
    return NextResponse.json(
      { error: 'Une erreur est survenue.' },
      { status: 500 }
    )
  }
}