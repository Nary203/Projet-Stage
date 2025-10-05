// app/api/entreprises/categorie/[categorie]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Liste des catégories standardisées pour une correspondance exacte
const CATEGORIES_STANDARD = [
  'Restauration',
  'Commerce', 
  'Services',
  'Industrie',
  'Artisanat',
  'Technologie',
  'Santé',
  'Éducation',
  'Automobile',
  'Immobilier',
  'Beauté & Coiffure',
  'Mode & Vêtements',
  'Photographie',
  'Art & Design',
  'Réparation',
  'Santé & Bien-être',
  'Services Pro',
  'Autre'
];

// Fonction pour normaliser les catégories (gestion des variations)
function normaliserCategorie(categorie: string): string {
  if (!categorie || categorie.trim() === '') {
    return 'Autre';
  }

  const categorieLower = categorie.toLowerCase().trim();
  
  // Mapping des variations vers les catégories standardisées
  const mappingVariations: { [key: string]: string } = {
    // Restauration
    'restaurant': 'Restauration',
    'restaurants': 'Restauration',
    'restauration': 'Restauration',
    'food': 'Restauration',
    'nourriture': 'Restauration',
    'repas': 'Restauration',
    'cuisine': 'Restauration',
    'cafe': 'Restauration',
    'bar': 'Restauration',
    'bistro': 'Restauration',
    
    // Commerce
    'shop': 'Commerce',
    'boutique': 'Commerce',
    'store': 'Commerce',
    'magasin': 'Commerce',
    'commerces': 'Commerce',
    'vente': 'Commerce',
    'commerce': 'Commerce',
    
    // Services
    'service': 'Services',
    'prestation': 'Services',
    'prestations': 'Services',
    
    // Industrie
    'industry': 'Industrie',
    'industrial': 'Industrie',
    'usine': 'Industrie',
    'manufacturing': 'Industrie',
    'production': 'Industrie',
    
    // Artisanat
    'artisan': 'Artisanat',
    'craft': 'Artisanat',
    'artisanale': 'Artisanat',
    'artisanal': 'Artisanat',
    'handmade': 'Artisanat',
    
    // Technologie
    'tech': 'Technologie',
    'technology': 'Technologie',
    'informatique': 'Technologie',
    'digital': 'Technologie',
    'numérique': 'Technologie',
    'it': 'Technologie',
    'software': 'Technologie',
    'développement': 'Technologie',
    
    // Santé
    'health': 'Santé',
    'medical': 'Santé',
    'médical': 'Santé',
    'médecin': 'Santé',
    'hôpital': 'Santé',
    'hospital': 'Santé',
    'clinique': 'Santé',
    'pharmacie': 'Santé',
    'docteur': 'Santé',
    
    // Éducation
    'education': 'Éducation',
    'school': 'Éducation',
    'école': 'Éducation',
    'université': 'Éducation',
    'formation': 'Éducation',
    'enseignement': 'Éducation',
    'cours': 'Éducation',
    
    // Automobile
    'auto': 'Automobile',
    'car': 'Automobile',
    'voiture': 'Automobile',
    'véhicule': 'Automobile',
    'garage': 'Automobile',
    'mécanique': 'Automobile',
    'cars': 'Automobile',
    
    // Immobilier
    'real estate': 'Immobilier',
    'property': 'Immobilier',
    'immobilière': 'Immobilier',
    'agence immobilière': 'Immobilier',
    'immobilier': 'Immobilier',
    'logement': 'Immobilier',
    'appartement': 'Immobilier',
    'maison': 'Immobilier',
    
    // Beauté & Coiffure
    'beauty': 'Beauté & Coiffure',
    'coiffure': 'Beauté & Coiffure',
    'salon': 'Beauté & Coiffure',
    'esthétique': 'Beauté & Coiffure',
    'coiffeur': 'Beauté & Coiffure',
    'beaute': 'Beauté & Coiffure',
    'coiffeuse': 'Beauté & Coiffure',
    'beauté': 'Beauté & Coiffure',
    
    // Mode & Vêtements
    'fashion': 'Mode & Vêtements',
    'clothing': 'Mode & Vêtements',
    'vêtement': 'Mode & Vêtements',
    'habillement': 'Mode & Vêtements',
    'prêt-à-porter': 'Mode & Vêtements',
    'vetement': 'Mode & Vêtements',
    'vetements': 'Mode & Vêtements',
    'mode': 'Mode & Vêtements',
    
    // Photographie
    'photo': 'Photographie',
    'photography': 'Photographie',
    'photographe': 'Photographie',
    'camera': 'Photographie',
    'photo': 'Photographie',
    
    // Art & Design
    'art': 'Art & Design',
    'design': 'Art & Design',
    'artistique': 'Art & Design',
    'création': 'Art & Design',
    'creative': 'Art & Design',
    'artist': 'Art & Design',
    
    // Réparation
    'repair': 'Réparation',
    'maintenance': 'Réparation',
    'dépannage': 'Réparation',
    'réparations': 'Réparation',
    'reparation': 'Réparation',
    'fix': 'Réparation',
    
    // Santé & Bien-être
    'wellness': 'Santé & Bien-être',
    'bien-être': 'Santé & Bien-être',
    'bien etre': 'Santé & Bien-être',
    'santé et bien-être': 'Santé & Bien-être',
    'bienêtre': 'Santé & Bien-être',
    'spa': 'Santé & Bien-être',
    'massage': 'Santé & Bien-être',
    'yoga': 'Santé & Bien-être',
    
    // Services Pro
    'professional': 'Services Pro',
    'pro': 'Services Pro',
    'professionnel': 'Services Pro',
    'bureau': 'Services Pro',
    'entreprise': 'Services Pro',
    'consulting': 'Services Pro',
    'consultant': 'Services Pro',
    'conseil': 'Services Pro'
  };

  // Vérifier d'abord les correspondances exactes
  const correspondanceExacte = CATEGORIES_STANDARD.find(cat => 
    cat.toLowerCase() === categorieLower
  );
  
  if (correspondanceExacte) {
    return correspondanceExacte;
  }

  // Vérifier les variations
  const variation = mappingVariations[categorieLower];
  if (variation) {
    return variation;
  }

  // Vérifier les correspondances partielles dans les catégories standard
  const correspondancePartielle = CATEGORIES_STANDARD.find(cat => 
    cat.toLowerCase().includes(categorieLower) || 
    categorieLower.includes(cat.toLowerCase())
  );
  
  if (correspondancePartielle) {
    return correspondancePartielle;
  }

  // Vérifier dans les variations avec recherche partielle
  for (const [variationKey, categorieStd] of Object.entries(mappingVariations)) {
    if (categorieLower.includes(variationKey) || variationKey.includes(categorieLower)) {
      return categorieStd;
    }
  }

  // Si aucune correspondance, retourner la catégorie originale (capitalisée)
  return categorie.charAt(0).toUpperCase() + categorie.slice(1).toLowerCase();
}

// Fonction pour calculer les statistiques d'une entreprise
async function calculerStatsEntreprise(entreprise: any) {
  // Récupérer les avis approuvés pour cette entreprise
  const avisApprouves = await prisma.avis.findMany({
    where: {
      entrepriseId: entreprise.id,
      approuve: true
    },
    select: {
      note: true
    }
  });

  // Calculer le rating moyen
  const ratingMoyen = avisApprouves.length > 0 
    ? parseFloat((avisApprouves.reduce((sum, avis) => sum + avis.note, 0) / avisApprouves.length).toFixed(1))
    : 0;

  return {
    id: entreprise.id,
    nom: entreprise.nom,
    categorie: entreprise.categorie,
    description: entreprise.description || '',
    adresse: entreprise.adresse || '',
    ville: entreprise.ville || '',
    rating: ratingMoyen,
    reviewCount: avisApprouves.length,
    image: entreprise.image || '/placeholder-entreprise.jpg',
    isOpen: entreprise.isOpen !== undefined ? entreprise.isOpen : true,
    telephone: entreprise.telephone || '',
    email: entreprise.email || '',
    siteWeb: entreprise.siteWeb || '',
    createdAt: entreprise.createdAt
  };
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ categorie: string }> }
) {
  try {
    const awaitedParams = await params;
    const categorieRecherche = decodeURIComponent(awaitedParams.categorie);

    console.log('🔍 Recherche de catégorie:', categorieRecherche);

    // Normaliser la catégorie recherchée
    const categorieNormalisee = normaliserCategorie(categorieRecherche);
    console.log('🎯 Catégorie normalisée:', categorieNormalisee);

    // Récupérer toutes les entreprises ACTIVES de la catégorie normalisée
    const entreprises = await prisma.entreprise.findMany({
      where: {
        categorie: {
          contains: categorieNormalisee,
          mode: 'insensitive'
        },
        // FILTRE IMPORTANT : ne récupérer que les entreprises actives
        isOpen: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    console.log('📊 Entreprises actives trouvées:', entreprises.length);

    // Calculer les statistiques pour chaque entreprise
    const entreprisesAvecStats = await Promise.all(
      entreprises.map(entreprise => calculerStatsEntreprise(entreprise))
    );

    // Trier par rating (descendant) puis par nombre d'avis
    entreprisesAvecStats.sort((a, b) => {
      if (b.rating !== a.rating) {
        return b.rating - a.rating;
      }
      return b.reviewCount - a.reviewCount;
    });

    // Calculer les statistiques globales de la catégorie
    const totalAvis = entreprisesAvecStats.reduce((sum, e) => sum + e.reviewCount, 0);
    const moyenneRating = entreprisesAvecStats.length > 0 
      ? parseFloat((entreprisesAvecStats.reduce((sum, e) => sum + e.rating, 0) / entreprisesAvecStats.length).toFixed(1))
      : 0;

    return NextResponse.json({
      success: true,
      categorie: {
        recherche: categorieRecherche,
        normalisee: categorieNormalisee
      },
      entreprises: entreprisesAvecStats,
      statistiques: {
        totalEntreprises: entreprisesAvecStats.length,
        totalAvis: totalAvis,
        moyenneRating: moyenneRating,
        entreprisesAvecAvis: entreprisesAvecStats.filter(e => e.reviewCount > 0).length
      },
      meta: {
        categoriesDisponibles: CATEGORIES_STANDARD
      }
    });

  } catch (error) {
    console.error('❌ Erreur lors de la récupération des entreprises par catégorie:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Erreur lors de la récupération des entreprises',
        details: error instanceof Error ? error.message : 'Erreur inconnue'
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// OPTIONNEL: Endpoint POST pour rechercher des catégories
export async function POST(request: NextRequest) {
  try {
    const { searchTerm } = await request.json();
    
    if (searchTerm) {
      // Recherche de catégories correspondant au terme de recherche
      const searchTermLower = searchTerm.toLowerCase();
      const categoriesFiltrees = CATEGORIES_STANDARD.filter(categorie =>
        categorie.toLowerCase().includes(searchTermLower)
      );
      
      // Ajouter aussi les variations
      const variationsTrouvees = Object.entries({
        'restaurant': 'Restauration',
        'shop': 'Commerce',
        'service': 'Services',
        'tech': 'Technologie',
        'health': 'Santé',
        'education': 'Éducation',
        'auto': 'Automobile',
        'real estate': 'Immobilier',
        'beauty': 'Beauté & Coiffure',
        'fashion': 'Mode & Vêtements',
        'photo': 'Photographie',
        'art': 'Art & Design',
        'repair': 'Réparation',
        'wellness': 'Santé & Bien-être',
        'professional': 'Services Pro'
      }).filter(([variation]) => variation.includes(searchTermLower))
        .map(([_, categorie]) => categorie);
      
      const toutesCategories = [...new Set([...categoriesFiltrees, ...variationsTrouvees])];
      
      return NextResponse.json({
        success: true,
        searchTerm,
        categories: toutesCategories
      });
    }

    // Retourner toutes les catégories
    return NextResponse.json({
      success: true,
      categories: CATEGORIES_STANDARD
    });
  } catch (error) {
    console.error('❌ Erreur lors de la recherche de catégories:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Erreur lors de la recherche de catégories',
        details: error instanceof Error ? error.message : 'Erreur inconnue'
      },
      { status: 500 }
    );
  }
}

// OPTIONNEL: Endpoint pour récupérer les statistiques d'une catégorie
export async function PATCH(request: NextRequest) {
  try {
    const { categorie } = await request.json();
    
    if (!categorie) {
      return NextResponse.json(
        { 
          success: false,
          error: 'Catégorie manquante' 
        },
        { status: 400 }
      );
    }

    const categorieNormalisee = normaliserCategorie(categorie);
    
    // Compter les entreprises ACTIVES de cette catégorie
    const countEntreprises = await prisma.entreprise.count({
      where: {
        categorie: {
          contains: categorieNormalisee,
          mode: 'insensitive'
        },
        // FILTRE : seulement les entreprises actives
        isOpen: true
      }
    });

    // Compter les avis approuvés pour cette catégorie
    const countAvis = await prisma.avis.count({
      where: {
        entreprise: {
          categorie: {
            contains: categorieNormalisee,
            mode: 'insensitive'
          },
          // FILTRE : seulement les entreprises actives
          isOpen: true
        },
        approuve: true
      }
    });

    // Calculer la note moyenne
    const avis = await prisma.avis.findMany({
      where: {
        entreprise: {
          categorie: {
            contains: categorieNormalisee,
            mode: 'insensitive'
          },
          // FILTRE : seulement les entreprises actives
          isOpen: true
        },
        approuve: true
      },
      select: {
        note: true
      }
    });

    const moyenneRating = avis.length > 0 
      ? parseFloat((avis.reduce((sum, avis) => sum + avis.note, 0) / avis.length).toFixed(1))
      : 0;

    return NextResponse.json({
      success: true,
      categorie: {
        originale: categorie,
        normalisee: categorieNormalisee
      },
      statistiques: {
        totalEntreprises: countEntreprises,
        totalAvis: countAvis,
        moyenneRating: moyenneRating,
        entreprisesAvecAvis: countAvis > 0 ? 'Oui' : 'Non'
      }
    });

  } catch (error) {
    console.error('❌ Erreur lors du calcul des statistiques:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Erreur lors du calcul des statistiques',
        details: error instanceof Error ? error.message : 'Erreur inconnue'
      },
      { status: 500 }
    );
  }
}

// OPTIONNEL: Endpoint pour récupérer toutes les catégories avec statistiques
export async function PUT(request: NextRequest) {
  try {
    // Récupérer le nombre d'entreprises ACTIVES par catégorie
    const categoriesAvecCount = await prisma.entreprise.groupBy({
      by: ['categorie'],
      _count: {
        id: true
      },
      where: {
        categorie: {
          not: null,
          not: ''
        },
        // FILTRE : seulement les entreprises actives
        isOpen: true
      },
      orderBy: {
        _count: {
          id: 'desc'
        }
      }
    });

    // Pour chaque catégorie, calculer les statistiques d'avis
    const categoriesAvecStats = await Promise.all(
      categoriesAvecCount.map(async (cat) => {
        const avis = await prisma.avis.findMany({
          where: {
            entreprise: {
              categorie: cat.categorie,
              // FILTRE : seulement les entreprises actives
              isOpen: true
            },
            approuve: true
          },
          select: {
            note: true
          }
        });

        const moyenneRating = avis.length > 0 
          ? parseFloat((avis.reduce((sum, avis) => sum + avis.note, 0) / avis.length).toFixed(1))
          : 0;

        return {
          nom: cat.categorie,
          countEntreprises: cat._count.id,
          countAvis: avis.length,
          moyenneRating: moyenneRating
        };
      })
    );

    return NextResponse.json({
      success: true,
      categories: categoriesAvecStats,
      totalCategories: categoriesAvecStats.length,
      totalEntreprises: categoriesAvecStats.reduce((sum, cat) => sum + cat.countEntreprises, 0),
      totalAvis: categoriesAvecStats.reduce((sum, cat) => sum + cat.countAvis, 0)
    });

  } catch (error) {
    console.error('❌ Erreur lors de la récupération des catégories avec statistiques:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Erreur lors de la récupération des catégories',
        details: error instanceof Error ? error.message : 'Erreur inconnue'
      },
      { status: 500 }
    );
  }
}

// Gestion des requêtes OPTIONS pour CORS
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}