// app/api/avis/[id]/reponses/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// GET - Récupérer les réponses d'un avis
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const awaitedParams = await params;
    const avisId = parseInt(awaitedParams.id)
    
    if (isNaN(avisId)) {
      return NextResponse.json({ error: 'ID d\'avis invalide' }, { status: 400 })
    }

    const reponses = await prisma.reponseAvis.findMany({
      where: { avisId },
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
    })

    return NextResponse.json({ reponses })
  } catch (error) {
    console.error('Erreur récupération réponses:', error)
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}

// POST - Ajouter une réponse à un avis
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const awaitedParams = await params;
    const avisId = parseInt(awaitedParams.id)
    
    if (isNaN(avisId)) {
      return NextResponse.json({ error: 'ID d\'avis invalide' }, { status: 400 })
    }

    const { contenu, auteur, utilisateurId, estAdmin = false } = await request.json()

    if (!contenu || !auteur) {
      return NextResponse.json(
        { error: 'Contenu et auteur sont requis' },
        { status: 400 }
      )
    }

    // Vérifier si l'avis existe
    const avis = await prisma.avis.findUnique({
      where: { id: avisId }
    })

    if (!avis) {
      return NextResponse.json({ error: 'Avis non trouvé' }, { status: 404 })
    }

    // Créer la réponse
    const reponse = await prisma.reponseAvis.create({
      data: {
        contenu,
        auteur,
        estAdmin,
        avisId,
        utilisateurId: utilisateurId || null
      },
      include: {
        utilisateur: {
          select: {
            nom: true,
            role: true
          }
        }
      }
    })

    return NextResponse.json(
      { 
        success: true,
        reponse 
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Erreur création réponse:', error)
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}