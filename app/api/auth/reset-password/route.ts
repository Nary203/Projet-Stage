// app/api/auth/reset-password/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import bcrypt from 'bcryptjs'

export async function POST(request: NextRequest) {
  try {
    const { token, password } = await request.json()

    if (!token || !password) {
      return NextResponse.json(
        { error: 'Token et nouveau mot de passe sont requis.' },
        { status: 400 }
      )
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Le mot de passe doit contenir au moins 6 caractères.' },
        { status: 400 }
      )
    }

    // Trouver la demande de réinitialisation
    const resetRequest = await prisma.demandeReinitialisation.findUnique({
      where: { token },
      include: { utilisateur: true }
    })

    if (!resetRequest) {
      return NextResponse.json(
        { error: 'Lien de réinitialisation invalide.' },
        { status: 400 }
      )
    }

    if (resetRequest.estUtilise) {
      return NextResponse.json(
        { error: 'Ce lien a déjà été utilisé.' },
        { status: 400 }
      )
    }

    if (new Date() > resetRequest.expiresAt) {
      return NextResponse.json(
        { error: 'Ce lien a expiré.' },
        { status: 400 }
      )
    }

    // Hasher le nouveau mot de passe
    const hashedPassword = await bcrypt.hash(password, 12)

    // Mettre à jour le mot de passe de l'utilisateur
    await prisma.user.update({
      where: { id: resetRequest.utilisateurId },
      data: { motDePasse: hashedPassword }
    })

    // Marquer la demande comme utilisée
    await prisma.demandeReinitialisation.update({
      where: { id: resetRequest.id },
      data: { estUtilise: true }
    })

    return NextResponse.json({
      message: 'Mot de passe réinitialisé avec succès.'
    })

  } catch (error) {
    console.error('Erreur lors de la réinitialisation:', error)
    return NextResponse.json(
      { error: 'Une erreur est survenue lors de la réinitialisation.' },
      { status: 500 }
    )
  }
}