// app/api/entreprises/user/[userId]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// Fonction pour calculer le rating à partir des avis ACTIFS uniquement
const calculateRating = (avis: any[]): number => {
  // Filtrer seulement les avis actifs (approuvés)
  const avisActifs = avis?.filter((avisItem: any) => avisItem.approuve === true) || [];
  
  if (avisActifs.length === 0) return 0;
  
  const total = avisActifs.reduce((sum: number, avisItem: any) => {
    return sum + (avisItem.note || 0);
  }, 0);
  
  return parseFloat((total / avisActifs.length).toFixed(1));
};

// Fonction pour compter les avis actifs
const countActiveReviews = (avis: any[]): number => {
  return avis?.filter((avisItem: any) => avisItem.approuve === true).length || 0;
};

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const awaitedParams = await params;
    const userId = parseInt(awaitedParams.userId);
    
    console.log('📥 Fetching entreprises for user ID:', userId);

    if (isNaN(userId)) {
      return NextResponse.json(
        { error: 'ID utilisateur invalide' },
        { status: 400 }
      );
    }

    // Vérifier si l'utilisateur existe
    const utilisateur = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!utilisateur) {
      return NextResponse.json(
        { error: 'Utilisateur non trouvé' },
        { status: 404 }
      );
    }

    // Récupérer les entreprises de l'utilisateur
    const entreprises = await prisma.entreprise.findMany({
      where: { 
        utilisateurId: userId 
      },
      include: {
        avis: {
          select: {
            id: true,
            note: true,
            approuve: true // IMPORTANT: Inclure le statut d'approbation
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
      }
    });

    // Calculer le rating pour chaque entreprise en utilisant la fonction calculateRating
    const entreprisesAvecRating = entreprises.map(entreprise => {
      const ratingMoyen = calculateRating(entreprise.avis);
      const avisActifsCount = countActiveReviews(entreprise.avis);

      return {
        id: entreprise.id,
        nom: entreprise.nom,
        categorie: entreprise.categorie,
        description: entreprise.description,
        ville: entreprise.ville,
        telephone: entreprise.telephone,
        email: entreprise.email,
        siteWeb: entreprise.siteWeb,
        image: entreprise.image,
        rating: ratingMoyen,
        reviewCount: avisActifsCount, // Utiliser le compte d'avis actifs
        totalReviews: entreprise.avis.length, // Garder le total pour référence
        isOpen: entreprise.isOpen,
        dateAjout: entreprise.dateAjout,
        createdAt: entreprise.createdAt,
        utilisateur: entreprise.utilisateur,
        avis: entreprise.avis
      };
    });

    console.log('✅ Entreprises trouvées pour l\'utilisateur:', {
      userId,
      count: entreprisesAvecRating.length
    });

    return NextResponse.json({ 
      success: true,
      entreprises: entreprisesAvecRating,
      count: entreprisesAvecRating.length
    });

  } catch (error: any) {
    console.error('❌ Erreur lors de la récupération des entreprises utilisateur:', error);
    
    if (error.code === 'P2021') {
      return NextResponse.json(
        { error: 'Table des entreprises non disponible' },
        { status: 500 }
      );
    }
    
    return NextResponse.json(
      { error: 'Une erreur est survenue lors de la récupération des entreprises' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const awaitedParams = await params;
    const userId = parseInt(awaitedParams.userId)
    const body = await request.json()

    console.log('📝 Création d\'entreprise pour l\'utilisateur ID:', userId)

    if (isNaN(userId)) {
      return NextResponse.json(
        { error: 'ID utilisateur invalide' },
        { status: 400 }
      )
    }

    // Vérifier si l'utilisateur existe
    const utilisateur = await prisma.user.findUnique({
      where: { id: userId }
    })

    if (!utilisateur) {
      return NextResponse.json(
        { error: 'Utilisateur non trouvé' },
        { status: 404 }
      )
    }

    // Validation des données requises
    if (!body.nom || !body.categorie) {
      return NextResponse.json(
        { error: 'Le nom et la catégorie sont obligatoires' },
        { status: 400 }
      )
    }

    // Validation de la longueur de l'image
    if (body.image && body.image.length > 1000000) {
      return NextResponse.json(
        { error: 'L\'image est trop volumineuse. Taille maximale: 1MB' },
        { status: 400 }
      )
    }

    const nouvelleEntreprise = await prisma.entreprise.create({
      data: {
        nom: body.nom,
        categorie: body.categorie,
        description: body.description || '',
        adresse: body.adresse || '',
        ville: body.ville || '',
        codePostal: body.codePostal || '',
        telephone: body.telephone || '',
        email: body.email || '',
        siteWeb: body.siteWeb || '',
        image: body.image || '',
        utilisateurId: userId
      },
      include: {
        utilisateur: {
          select: {
            nom: true,
            email: true
          }
        }
      }
    })

    console.log('✅ Nouvelle entreprise créée pour l\'utilisateur:', {
      userId,
      entrepriseId: nouvelleEntreprise.id
    })

    return NextResponse.json(
      { 
        success: true,
        entreprise: nouvelleEntreprise,
        message: 'Entreprise créée avec succès' 
      },
      { status: 201 }
    )

  } catch (error: any) {
    console.error('❌ Erreur lors de la création de l\'entreprise:', error)
    
    if (error.code === 'P2021') {
      return NextResponse.json(
        { error: 'Base de données non disponible' },
        { status: 500 }
      )
    }
    
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: 'Une entreprise avec ce nom existe déjà' },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Erreur lors de la création de l\'entreprise' },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}