// app/api/entreprises/all/route.ts
import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET() {
  try {
    console.log('Fetching all enterprises...')
    
    const entreprises = await prisma.entreprise.findMany({
      select: {
        id: true,
        nom: true,
        categorie: true,
        ville: true,
      },
      orderBy: {
        nom: 'asc'
      }
    })

    console.log('Enterprises found:', entreprises.length)
    
    return NextResponse.json({ entreprises })
  } catch (error) {
    console.error('Erreur détaillée:', error)
    return NextResponse.json(
      { error: 'Une erreur est survenue lors de la récupération.' },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}