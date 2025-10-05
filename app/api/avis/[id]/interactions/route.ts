// app/api/avis/[id]/interactions/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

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

    const body = await request.json()
    const { utilisateurId, type } = body

    if (!utilisateurId || !type) {
      return NextResponse.json(
        { error: 'utilisateurId et type sont requis' },
        { status: 400 }
      )
    }

    if (!['LIKE', 'DISLIKE'].includes(type)) {
      return NextResponse.json(
        { error: 'Type d\'interaction invalide' },
        { status: 400 }
      )
    }

    // Vérifier si l'avis existe
    const avisExistant = await prisma.avis.findUnique({
      where: { id: avisId }
    })

    if (!avisExistant) {
      return NextResponse.json({ error: 'Avis non trouvé' }, { status: 404 })
    }

    // Vérifier si l'utilisateur a déjà interagi avec cet avis
    const interactionExistante = await prisma.interactionAvis.findUnique({
      where: {
        avisId_utilisateurId: {
          avisId,
          utilisateurId
        }
      }
    })

    let interaction;

    if (interactionExistante) {
      // Mettre à jour l'interaction existante
      if (interactionExistante.type === type) {
        // Supprimer l'interaction si c'est le même type (toggle)
        await prisma.interactionAvis.delete({
          where: {
            avisId_utilisateurId: {
              avisId,
              utilisateurId
            }
          }
        })
        interaction = null;
      } else {
        // Changer le type d'interaction
        interaction = await prisma.interactionAvis.update({
          where: {
            avisId_utilisateurId: {
              avisId,
              utilisateurId
            }
          },
          data: { type }
        })
      }
    } else {
      // Créer une nouvelle interaction
      interaction = await prisma.interactionAvis.create({
        data: {
          type,
          avisId,
          utilisateurId
        }
      })
    }

    // Compter les likes et dislikes actuels
    const likesCount = await prisma.interactionAvis.count({
      where: { avisId, type: 'LIKE' }
    })

    const dislikesCount = await prisma.interactionAvis.count({
      where: { avisId, type: 'DISLIKE' }
    })

    return NextResponse.json({
      success: true,
      interaction,
      counts: {
        likes: likesCount,
        dislikes: dislikesCount
      },
      message: `Interaction ${type} ${interaction ? 'ajoutée' : 'retirée'} avec succès`
    })

  } catch (error: any) {
    console.error('❌ Erreur interaction avis:', error)
    
    if (error.code === 'P2025') {
      return NextResponse.json({ error: 'Avis non trouvé' }, { status: 404 })
    }
    
    return NextResponse.json(
      { error: 'Erreur serveur lors de l\'interaction' },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}

// GET - Récupérer les interactions d'un avis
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

    const likesCount = await prisma.interactionAvis.count({
      where: { avisId, type: 'LIKE' }
    })

    const dislikesCount = await prisma.interactionAvis.count({
      where: { avisId, type: 'DISLIKE' }
    })

    return NextResponse.json({
      counts: {
        likes: likesCount,
        dislikes: dislikesCount
      }
    })
  } catch (error) {
    console.error('Erreur récupération interactions:', error)
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}