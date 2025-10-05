// lib/rating-utils.ts
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export interface BusinessWithRating {
  id: number
  nom: string
  categorie: string
  ville: string
  rating: number
  reviewCount: number
  image: string
  description: string
  isOpen: boolean
  adresse?: string
  telephone?: string
  email?: string
  siteWeb?: string
}

export async function calculateBusinessRatings(entreprises: any[]): Promise<BusinessWithRating[]> {
  return Promise.all(
    entreprises.map(async (entreprise) => {
      // Récupérer les avis approuvés pour cette entreprise
      const avisApprouves = await prisma.avis.findMany({
        where: {
          entrepriseId: entreprise.id,
          approuve: true
        },
        select: {
          note: true
        }
      })

      // Calculer le rating moyen
      const ratingMoyen = avisApprouves.length > 0 
        ? parseFloat((avisApprouves.reduce((sum, avis) => sum + avis.note, 0) / avisApprouves.length).toFixed(1))
        : 0

      return {
        id: entreprise.id,
        nom: entreprise.nom,
        categorie: entreprise.categorie,
        ville: entreprise.ville || '',
        rating: ratingMoyen,
        reviewCount: avisApprouves.length,
        image: entreprise.image || '',
        description: entreprise.description || '',
        isOpen: entreprise.isOpen !== undefined ? entreprise.isOpen : true,
        adresse: entreprise.adresse,
        telephone: entreprise.telephone,
        email: entreprise.email,
        siteWeb: entreprise.siteWeb
      }
    })
  )
}

export async function getBusinessWithRating(entrepriseId: number): Promise<BusinessWithRating | null> {
  const entreprise = await prisma.entreprise.findUnique({
    where: { id: entrepriseId },
    include: {
      avis: {
        where: { approuve: true },
        select: { note: true }
      }
    }
  })

  if (!entreprise) return null

  const ratingMoyen = entreprise.avis.length > 0 
    ? parseFloat((entreprise.avis.reduce((sum, avis) => sum + avis.note, 0) / entreprise.avis.length).toFixed(1))
    : 0

  return {
    id: entreprise.id,
    nom: entreprise.nom,
    categorie: entreprise.categorie,
    ville: entreprise.ville || '',
    rating: ratingMoyen,
    reviewCount: entreprise.avis.length,
    image: entreprise.image || '',
    description: entreprise.description || '',
    isOpen: entreprise.isOpen !== undefined ? entreprise.isOpen : true,
    adresse: entreprise.adresse,
    telephone: entreprise.telephone,
    email: entreprise.email,
    siteWeb: entreprise.siteWeb
  }
}