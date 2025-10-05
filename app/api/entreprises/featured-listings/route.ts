// app/api/entreprises/featured-listings/route.ts
import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET() {
  try {
    // Récupérer les entreprises (pour l'instant toutes, vous pourrez filtrer plus tard)
    const featuredBusinesses = await prisma.entreprise.findMany({
      take: 8,
      orderBy: {
        createdAt: 'desc'
      }
    })

    // Formater les données pour correspondre à l'interface attendue
    const formattedBusinesses = featuredBusinesses.map(business => ({
      id: business.id,
      nom: business.nom,
      categorie: business.categorie,
      ville: business.ville || 'Non spécifié',
      rating: business.rating || 0,
      reviewCount: business.reviewCount || 0,
      image: business.image || "/placeholder.svg",
      description: business.description || '',
      isOpen: business.isOpen !== undefined ? business.isOpen : true,
    }))

    return NextResponse.json({ entreprises: formattedBusinesses })
  } catch (error) {
    console.error('Erreur API featured-listings:', error)
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}