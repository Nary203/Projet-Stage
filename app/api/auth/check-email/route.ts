// app/api/auth/check-email/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json()

    if (!email) {
      return NextResponse.json(
        { error: 'Email est requis.' },
        { status: 400 }
      )
    }

    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true, nom: true }
    })

    if (!user) {
      return NextResponse.json(
        { error: 'Aucun utilisateur trouvé avec cet email.' },
        { status: 404 }
      )
    }

    return NextResponse.json({ 
      exists: true, 
      user: { id: user.id, email: user.email, nom: user.nom } 
    })
  } catch (error) {
    console.error('Erreur lors de la vérification de l\'email:', error)
    return NextResponse.json(
      { error: 'Une erreur est survenue lors de la vérification.' },
      { status: 500 }
    )
  }
}