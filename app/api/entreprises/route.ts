// app/api/entreprises/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// Configuration des limites d'image
const IMAGE_CONFIG = {
  MAX_SIZE: 10 * 1024 * 1024, // 10 Mo en bytes
  MAX_BASE64_LENGTH: 15 * 1024 * 1024, // ~15 Mo pour base64
  ALLOWED_TYPES: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']
}


export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '12');
    const categorie = searchParams.get('categorie');
    const ville = searchParams.get('ville');
    const search = searchParams.get('search');

    const skip = (page - 1) * limit;

    // Construire le filtre WHERE
    const where: any = {
      // FILTRE IMPORTANT : seulement les entreprises actives
      isOpen: true
    };

    if (categorie) {
      where.categorie = {
        contains: categorie,
        mode: 'insensitive' as const
      };
    }

    if (ville) {
      where.ville = {
        contains: ville,
        mode: 'insensitive' as const
      };
    }

    if (search) {
      where.OR = [
        {
          nom: {
            contains: search,
            mode: 'insensitive' as const
          }
        },
        {
          categorie: {
            contains: search,
            mode: 'insensitive' as const
          }
        },
        {
          description: {
            contains: search,
            mode: 'insensitive' as const
          }
        }
      ];
    }

    const [entreprises, totalCount] = await Promise.all([
      prisma.entreprise.findMany({
        where,
        include: {
          avis: {
            where: {
              approuve: true // Seulement les avis approuvés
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
          createdAt: 'desc'
        },
        skip,
        take: limit
      }),
      prisma.entreprise.count({ where })
    ]);

    // Calculer les statistiques pour chaque entreprise
    const entreprisesAvecStats = entreprises.map(entreprise => {
      const ratingMoyen = entreprise.avis.length > 0 
        ? parseFloat((entreprise.avis.reduce((sum, avis) => sum + avis.note, 0) / entreprise.avis.length).toFixed(1))
        : 0;

      return {
        ...entreprise,
        rating: ratingMoyen,
        reviewCount: entreprise.avis.length
      };
    });

    const totalPages = Math.ceil(totalCount / limit);

    return NextResponse.json({
      entreprises: entreprisesAvecStats,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des entreprises:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des entreprises' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validation des données requises
    if (!body.nom || !body.categorie || !body.ville || !body.utilisateurId) {
      return NextResponse.json(
        { error: 'Nom, catégorie, ville et utilisateurId sont obligatoires' },
        { status: 400 }
      );
    }

    // Créer l'entreprise
    const nouvelleEntreprise = await prisma.entreprise.create({
      data: {
        nom: body.nom,
        categorie: body.categorie,
        description: body.description || '',
        adresse: body.adresse || '',
        siteWeb: body.siteWeb || '',
        telephone: body.telephone || '',
        ville: body.ville,
        codePostal: body.codePostal || '',
        email: body.email || '',
        image: body.image || '',
        isOpen: true, // Par défaut, l'entreprise est active
        utilisateurId: body.utilisateurId
      },
      include: {
        utilisateur: {
          select: {
            nom: true,
            email: true
          }
        }
      }
    });

    return NextResponse.json(
      { 
        success: true,
        entreprise: nouvelleEntreprise,
        message: 'Entreprise créée avec succès' 
      },
      { status: 201 }
    );

  } catch (error: any) {
    console.error('Erreur création entreprise:', error);
    
    if (error.code === 'P2003') {
      return NextResponse.json(
        { error: 'Utilisateur non trouvé' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { error: 'Erreur lors de la création de l\'entreprise' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}