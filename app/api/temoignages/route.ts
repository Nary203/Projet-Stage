// app/api/temoignages/route.ts
import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// GET - Récupérer les témoignages
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const includePending = searchParams.get('includePending') === 'true'

    const whereClause = includePending 
      ? { estPublic: true } // Inclut tous les témoignages publics (même non approuvés)
      : { 
          estApprouve: true,
          estPublic: true 
        }

    const temoignages = await prisma.temoignage.findMany({
      where: whereClause,
      orderBy: {
        createdAt: 'desc'
      },
      take: 6
    })

    const temoignagesFormates = temoignages.map(temoignage => ({
      id: temoignage.id,
      contenu: temoignage.contenu,
      auteur: temoignage.auteur,
      entreprise: temoignage.entreprise || "Entreprise non spécifiée",
      categorie: temoignage.categorie || "Non spécifiée",
      note: temoignage.note,
      date: temoignage.createdAt.toISOString(),
      estApprouve: temoignage.estApprouve // Ajouté pour le debug
    }))

    return NextResponse.json({ 
      success: true,
      temoignages: temoignagesFormates 
    })
  } catch (error) {
    console.error('Erreur récupération témoignages:', error)
    return NextResponse.json(
      { 
        success: false,
        error: 'Erreur lors de la récupération des témoignages'
      },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}

// POST - Créer un nouveau témoignage (inchangé)
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { contenu, auteur, entreprise, categorie, note, utilisateurId } = body

    if (!contenu || !auteur || !note) {
      return NextResponse.json(
        { error: 'Contenu, auteur et note sont obligatoires' },
        { status: 400 }
      )
    }

    const temoignage = await prisma.temoignage.create({
      data: {
        contenu,
        auteur,
        entreprise,
        categorie,
        note,
        utilisateurId: utilisateurId || null,
        estApprouve: false, // Doit être approuvé par un admin
        estPublic: true
      }
    })

    return NextResponse.json(
      { 
        success: true, 
        temoignage,
        message: 'Témoignage soumis avec succès. Il sera publié après approbation.'
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Erreur création témoignage:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la création du témoignage' },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}