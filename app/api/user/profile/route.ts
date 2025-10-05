// app/api/user/profile/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

// GET - Récupérer le profil
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json(
        { error: 'ID utilisateur requis.' },
        { status: 400 }
      )
    }

    const user = await prisma.user.findUnique({
      where: { id: parseInt(userId) },
      select: {
        id: true,
        nom: true,
        email: true,
        role: true,
        bio: true,
        telephone: true,
        adresse: true,
        ville: true,
        siteWeb: true,
        avatar: true,
        couverture: true,
        typeCompte: true,
        dateInscription: true,
        estVerifie: true,
        estApprouve: true
      }
    })

    if (!user) {
      return NextResponse.json(
        { error: 'Utilisateur non trouvé.' },
        { status: 404 }
      )
    }

    return NextResponse.json({ user })
  } catch (error) {
    console.error('Erreur lors de la récupération du profil:', error)
    return NextResponse.json(
      { error: 'Une erreur est survenue lors de la récupération du profil.' },
      { status: 500 }
    )
  }
}

// PUT - Mettre à jour le profil
export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')
    const data = await request.json()

    if (!userId) {
      return NextResponse.json(
        { error: 'ID utilisateur requis.' },
        { status: 400 }
      )
    }

    // Champs autorisés à être mis à jour
    const allowedFields = [
      'bio', 'telephone', 'adresse', 'ville', 'siteWeb', 
      'avatar', 'couverture', 'typeCompte'
    ]

    const updateData: any = {}
    allowedFields.forEach(field => {
      if (data[field] !== undefined) {
        updateData[field] = data[field]
      }
    })

    const user = await prisma.user.update({
      where: { id: parseInt(userId) },
      data: updateData,
      select: {
        id: true,
        nom: true,
        email: true,
        role: true,
        bio: true,
        telephone: true,
        adresse: true,
        ville: true,
        siteWeb: true,
        avatar: true,
        couverture: true,
        typeCompte: true,
        dateInscription: true,
        estVerifie: true,
        estApprouve: true
      }
    })

    return NextResponse.json({ 
      message: 'Profil mis à jour avec succès',
      user 
    })
  } catch (error) {
    console.error('Erreur lors de la mise à jour du profil:', error)
    return NextResponse.json(
      { error: 'Une erreur est survenue lors de la mise à jour du profil.' },
      { status: 500 }
    )
  }
}