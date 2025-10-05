// app/api/categories/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
  try {
    // Récupérer toutes les catégories distinctes depuis la base de données
    const categoriesDistinctes = await prisma.entreprise.findMany({
      select: {
        categorie: true
      },
      distinct: ['categorie'],
      where: {
        categorie: {
          not: null,
          not: ''
        },
        // FILTRE IMPORTANT : seulement les entreprises actives
        isOpen: true
      },
      orderBy: {
        categorie: 'asc'
      }
    });

    // Compter le nombre d'entreprises ACTIVES par catégorie
    const categoriesAvecStats = await Promise.all(
      categoriesDistinctes.map(async (cat) => {
        const count = await prisma.entreprise.count({
          where: {
            categorie: cat.categorie,
            // FILTRE : seulement les entreprises actives
            isOpen: true
          }
        });

        // Compter les avis approuvés pour cette catégorie (uniquement pour les entreprises actives)
        const avisCount = await prisma.avis.count({
          where: {
            entreprise: {
              categorie: cat.categorie,
              // FILTRE : seulement les entreprises actives
              isOpen: true
            },
            approuve: true
          }
        });

        // Calculer la note moyenne de la catégorie (uniquement pour les entreprises actives)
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

        const moyenneNotes = avis.length > 0 
          ? parseFloat((avis.reduce((sum, avis) => sum + avis.note, 0) / avis.length).toFixed(1))
          : 0;

        return {
          name: cat.categorie,
          count: count,
          avisCount: avisCount,
          averageRating: moyenneNotes
        };
      })
    );

    // Filtrer les catégories qui ont au moins une entreprise ACTIVE
    const categoriesFiltrees = categoriesAvecStats.filter(cat => cat.count > 0);

    // Trier par nombre d'entreprises (décroissant)
    categoriesFiltrees.sort((a, b) => b.count - a.count);

    return NextResponse.json(categoriesFiltrees);
  } catch (error) {
    console.error('Erreur lors de la récupération des catégories:', error);
    
    // Fallback avec des catégories par défaut
    const categoriesParDefaut = [
      { name: 'Restauration', count: 0, avisCount: 0, averageRating: 0 },
      { name: 'Commerce', count: 0, avisCount: 0, averageRating: 0 },
      { name: 'Services', count: 0, avisCount: 0, averageRating: 0 },
      { name: 'Industrie', count: 0, avisCount: 0, averageRating: 0 },
      { name: 'Artisanat', count: 0, avisCount: 0, averageRating: 0 },
      { name: 'Technologie', count: 0, avisCount: 0, averageRating: 0 }
    ];

    return NextResponse.json(categoriesParDefaut);
  }
}