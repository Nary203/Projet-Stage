// app/api/entreprises/featured/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { calculateBusinessRatings } from '@/lib/rating-utils'

const prisma = new PrismaClient()

export async function GET(request: NextRequest) {
  try {
    // Récupérer toutes les entreprises
    const toutesEntreprises = await prisma.entreprise.findMany({
      select: {
        id: true,
        nom: true,
        categorie: true,
        ville: true,
        image: true,
        description: true,
        isOpen: true,
        adresse: true,
        telephone: true,
        email: true,
        siteWeb: true,
        createdAt: true
      }
    })

    // Calculer les ratings de manière cohérente
    let entreprisesAvecRating = await calculateBusinessRatings(toutesEntreprises)

    // Filtrer pour avoir au moins un rating
    const entreprisesAvecAvis = entreprisesAvecRating.filter(e => e.reviewCount > 0)
    const entreprisesSansAvis = entreprisesAvecRating.filter(e => e.reviewCount === 0)

    // Trier par rating (descendant) puis par nombre d'avis
    entreprisesAvecAvis.sort((a, b) => {
      if (b.rating !== a.rating) {
        return b.rating - a.rating
      }
      return b.reviewCount - a.reviewCount
    })

    // Prendre les 6 meilleures entreprises avec avis
    let entreprisesSelectionnees = entreprisesAvecAvis.slice(0, 6)

    // Si pas assez, compléter avec les plus récentes sans avis
    if (entreprisesSelectionnees.length < 6) {
      entreprisesSansAvis.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
      const entreprisesManquantes = 6 - entreprisesSelectionnees.length
      entreprisesSelectionnees = [
        ...entreprisesSelectionnees,
        ...entreprisesSansAvis.slice(0, entreprisesManquantes)
      ]
    }

    return NextResponse.json({ 
      entreprises: entreprisesSelectionnees,
      count: entreprisesSelectionnees.length 
    })

  } catch (error) {
    console.error('Erreur lors de la récupération des entreprises recommandées:', error)
    return NextResponse.json(
      { error: 'Une erreur est survenue.' },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}