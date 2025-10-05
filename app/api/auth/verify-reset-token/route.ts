// app/api/auth/verify-reset-token/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const { token } = await request.json()

    if (!token) {
      return NextResponse.json(
        { error: 'Token est requis.' },
        { status: 400 }
      )
    }

    const resetRequest = await prisma.demandeReinitialisation.findUnique({
      where: { token },
      include: { utilisateur: true }
    })

    if (!resetRequest) {
      return NextResponse.json(
        { valid: false, error: 'Lien de réinitialisation invalide.' },
        { status: 400 }
      )
    }

    if (resetRequest.estUtilise) {
      return NextResponse.json(
        { valid: false, error: 'Ce lien a déjà été utilisé.' },
        { status: 400 }
      )
    }

    if (new Date() > resetRequest.expiresAt) {
      return NextResponse.json(
        { valid: false, error: 'Ce lien a expiré.' },
        { status: 400 }
      )
    }

    return NextResponse.json({
      valid: true,
      email: resetRequest.utilisateur.email
    })

  } catch (error) {
    console.error('Erreur lors de la vérification du token:', error)
    return NextResponse.json(
      { valid: false, error: 'Une erreur est survenue.' },
      { status: 500 }
    )
  }
}