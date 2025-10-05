// app/api/entreprises/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// Configuration des limites d'image
const IMAGE_CONFIG = {
  MAX_SIZE: 10 * 1024 * 1024, // 10 Mo en bytes
  MAX_BASE64_LENGTH: 15 * 1024 * 1024, // ~15 Mo pour base64 (plus grand que le fichier binaire)
  ALLOWED_TYPES: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const awaitedParams = await params;
    const id = parseInt(awaitedParams.id)
    console.log('📥 Fetching enterprise with ID:', id)
    
    if (isNaN(id)) {
      return NextResponse.json(
        { error: 'ID invalide' },
        { status: 400 }
      )
    }

    // Dans votre route existante, modifiez la partie include des avis :
        const entreprise = await prisma.entreprise.findUnique({
          where: { id },
          include: {
            avis: {
              where: {
                approuve: true // FILTRE : seulement les avis approuvés
              },
              include: {
                reponses: {
                  include: {
                    utilisateur: {
                      select: {
                        nom: true,
                        role: true
                      }
                    }
                  },
                  orderBy: {
                    dateCreation: 'asc'
                  }
                },
                utilisateur: {
                  select: {
                    nom: true,
                    email: true
                  }
                }
              },
              orderBy: {
                datePublication: 'desc'
              }
            },
            utilisateur: {
              select: {
                nom: true,
                email: true
              }
            }
          }
        })

    console.log('✅ Enterprise found:', { 
      id: entreprise?.id, 
      nom: entreprise?.nom,
      avisCount: entreprise?.avis.length 
    })

    if (!entreprise) {
      return NextResponse.json(
        { error: 'Entreprise non trouvée.' },
        { status: 404 }
      )
    }

    // Calculer le rating moyen
    const ratingMoyen = entreprise.avis.length > 0 
      ? entreprise.avis.reduce((sum, avis) => sum + avis.note, 0) / entreprise.avis.length 
      : 0

    // Structure de réponse simplifiée
    const entrepriseAvecRating = {
      ...entreprise,
      rating: parseFloat(ratingMoyen.toFixed(1)),
      reviewCount: entreprise.avis.length,
      avis: entreprise.avis.map(avis => ({
        ...avis,
        likes: 0, // Valeurs par défaut
        dislikes: 0
      }))
    }

    return NextResponse.json({ entreprise: entrepriseAvecRating })
  } catch (error: any) {
    console.error('❌ Erreur détaillée:', error)
    
    if (error.code === 'P2021') {
      return NextResponse.json(
        { error: 'Table des entreprises non disponible. Veuillez initialiser la base de données.' },
        { status: 500 }
      )
    }
    
    return NextResponse.json(
      { error: 'Une erreur est survenue lors de la récupération des données.' },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const awaitedParams = await params;
    const id = parseInt(awaitedParams.id)
    const body = await request.json()
    
    console.log('📝 Données de modification reçues pour ID:', id, {
      nom: body.nom,
      hasImage: !!body.image,
      imageLength: body.image?.length
    })

    if (isNaN(id)) {
      return NextResponse.json(
        { error: 'ID invalide' },
        { status: 400 }
      )
    }

    // Validation de la longueur de l'image (augmentée à 10 Mo)
    if (body.image && body.image.length > IMAGE_CONFIG.MAX_BASE64_LENGTH) {
      return NextResponse.json(
        { 
          error: `L'image est trop volumineuse. Taille maximale: ${IMAGE_CONFIG.MAX_SIZE / (1024 * 1024)}MB` 
        },
        { status: 400 }
      )
    }

    // Vérifiez que l'entreprise existe
    const existingEntreprise = await prisma.entreprise.findUnique({
      where: { id }
    })

    if (!existingEntreprise) {
      return NextResponse.json(
        { error: 'Entreprise non trouvée.' },
        { status: 404 }
      )
    }

    // Préparer les données de mise à jour
    const updateData: any = {
      nom: body.nom,
      categorie: body.categorie,
      description: body.description || '',
      adresse: body.adresse || '',
      siteWeb: body.siteWeb || '',
      telephone: body.telephone || '',
      ville: body.ville || '',
      codePostal: body.codePostal || '',
      email: body.email || '',
    }

    // Ne mettre à jour l'image que si elle est fournie
    if (body.image !== undefined) {
      updateData.image = body.image
    }

    const entreprise = await prisma.entreprise.update({
      where: { id },
      data: updateData
    })

    console.log('✅ Entreprise modifiée avec succès:', {
      id: entreprise.id,
      nom: entreprise.nom
    })

    return NextResponse.json({ 
      success: true,
      entreprise,
      message: 'Entreprise modifiée avec succès.' 
    })
  } catch (error: any) {
    console.error('❌ Erreur lors de la modification de l\'entreprise:', error)
    
    if (error.code === 'P2000') {
      return NextResponse.json(
        { error: 'L\'image est trop volumineuse pour être stockée. Veuillez en choisir une plus petite.' },
        { status: 400 }
      )
    }
    
    if (error.code === 'P2021') {
      return NextResponse.json(
        { error: 'Table des entreprises non disponible.' },
        { status: 500 }
      )
    }
    
    if (error.code === 'P2025') {
      return NextResponse.json(
        { error: 'Entreprise non trouvée.' },
        { status: 404 }
      )
    }
    
    return NextResponse.json(
      { error: 'Une erreur est survenue lors de la modification.' },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const awaitedParams = await params;
    const id = parseInt(awaitedParams.id)
    
    if (isNaN(id)) {
      return NextResponse.json(
        { error: 'ID invalide' },
        { status: 400 }
      )
    }

    // Vérifiez que l'entreprise existe
    const existingEntreprise = await prisma.entreprise.findUnique({
      where: { id }
    })

    if (!existingEntreprise) {
      return NextResponse.json(
        { error: 'Entreprise non trouvée.' },
        { status: 404 }
      )
    }

    await prisma.entreprise.delete({
      where: { id }
    })

    console.log('🗑️ Entreprise supprimée:', id)

    return NextResponse.json({ 
      success: true,
      message: 'Entreprise supprimée avec succès.' 
    })
  } catch (error: any) {
    console.error('❌ Erreur lors de la suppression de l\'entreprise:', error)
    
    if (error.code === 'P2021') {
      return NextResponse.json(
        { error: 'Table des entreprises non disponible.' },
        { status: 500 }
      )
    }
    
    if (error.code === 'P2025') {
      return NextResponse.json(
        { error: 'Entreprise non trouvée.' },
        { status: 404 }
      )
    }
    
    return NextResponse.json(
      { error: 'Une erreur est survenue lors de la suppression.' },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}