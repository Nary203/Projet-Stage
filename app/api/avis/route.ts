

// app/api/avis/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    console.log('📝 Création d\'un nouvel avis:', {
      entrepriseId: body.entrepriseId,
      note: body.note,
      auteur: body.auteur
    })

    // Validation des données requises
    if (!body.entrepriseId || !body.note || !body.commentaire || !body.auteur) {
      return NextResponse.json(
        { error: 'Tous les champs sont obligatoires' },
        { status: 400 }
      )
    }

    // Vérifier que la note est entre 1 et 5
    if (body.note < 1 || body.note > 5) {
      return NextResponse.json(
        { error: 'La note doit être comprise entre 1 et 5' },
        { status: 400 }
      )
    }

    // Vérifier si l'entreprise existe
    const entreprise = await prisma.entreprise.findUnique({
      where: { id: body.entrepriseId }
    })

    if (!entreprise) {
      return NextResponse.json(
        { error: 'Entreprise non trouvée' },
        { status: 404 }
      )
    }

    // Créer l'avis
    const nouvelAvis = await prisma.avis.create({
      data: {
        note: body.note,
        commentaire: body.commentaire,
        auteur: body.auteur,
        entrepriseId: body.entrepriseId,
        utilisateurId: body.utilisateurId || 1, // Valeur par défaut si non fourni
        signale: false,
        approuve: true // Auto-approuver pour l'instant
      },
      include: {
        entreprise: {
          select: {
            nom: true,
            categorie: true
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

    console.log('✅ Avis créé avec succès:', nouvelAvis.id)

    return NextResponse.json(
      { 
        success: true,
        avis: nouvelAvis,
        message: 'Avis créé avec succès' 
      },
      { status: 201 }
    )

  } catch (error: any) {
    console.error('❌ Erreur création avis:', error)
    
    if (error.code === 'P2003') {
      return NextResponse.json(
        { error: 'Entreprise ou utilisateur non trouvé' },
        { status: 404 }
      )
    }
    
    if (error.code === 'P2025') {
      return NextResponse.json(
        { error: 'Données non trouvées' },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { error: 'Erreur lors de la création de l\'avis' },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}

// GET - Récupérer tous les avis (avec pagination)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const entrepriseId = searchParams.get('entrepriseId')

    const skip = (page - 1) * limit

    // FILTRE IMPORTANT : ne récupérer que les avis approuvés (approuve: true)
    const where = entrepriseId 
      ? { 
          entrepriseId: parseInt(entrepriseId),
          approuve: true // Seulement les avis approuvés
        } 
      : { approuve: true }

    const [avis, totalCount] = await Promise.all([
      prisma.avis.findMany({
        where,
        include: {
          entreprise: {
            select: {
              nom: true,
              categorie: true
            }
          },
          utilisateur: {
            select: {
              nom: true,
              email: true
            }
          },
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
          }
        },
        orderBy: {
          datePublication: 'desc'
        },
        skip,
        take: limit
      }),
      prisma.avis.count({ where })
    ])

    const totalPages = Math.ceil(totalCount / limit)

    return NextResponse.json({
      avis,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    })

  } catch (error) {
    console.error('Erreur récupération avis:', error)
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}