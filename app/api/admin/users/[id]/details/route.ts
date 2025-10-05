// app/api/admin/users/[id]/details/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const awaitedParams = await params;
    const userId = parseInt(awaitedParams.id);
    
    if (isNaN(userId)) {
      return NextResponse.json(
        { error: 'ID utilisateur invalide.' },
        { status: 400 }
      );
    }

    // Récupérer les détails de base de l'utilisateur
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        nom: true,
        email: true,
        //telephone: true,
        ville: true,
        role: true,
        estApprouve: true,
        estVerifie: true,
        dateInscription: true,
        //image: true,
      }
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Utilisateur non trouvé.' },
        { status: 404 }
      );
    }

    // Récupérer les entreprises PROPRIÉTAIRES de l'utilisateur
    const entreprisesProprietaires = await prisma.entreprise.findMany({
      where: {
        utilisateurId: userId // Les entreprises dont l'utilisateur est propriétaire
      },
      include: {
        avis: {
          select: {
            id: true,
            note: true
          }
        },
        _count: {
          select: {
            avis: true // Tous les avis de l'entreprise
          }
        }
      }
    });

    // Récupérer les entreprises où l'utilisateur a posté des avis (en tant que client)
    const entreprisesAvecAvis = await prisma.entreprise.findMany({
      where: {
        avis: {
          some: {
            utilisateurId: userId
          }
        }
      },
      include: {
        avis: {
          where: {
            utilisateurId: userId
          },
          select: {
            id: true,
            note: true
          }
        },
        _count: {
          select: {
            avis: {
              where: {
                utilisateurId: userId
              }
            }
          }
        }
      }
    });

    // Calculer les statistiques pour les entreprises PROPRIÉTAIRES
    const statsEntreprisesProprietaires = await Promise.all(
      entreprisesProprietaires.map(async (entreprise) => {
        // Compter les signalements pour tous les avis de cette entreprise
        const nombreSignalements = await prisma.signalement.count({
          where: {
            avis: {
              entrepriseId: entreprise.id
            }
          }
        });

        // Calculer la moyenne des notes de tous les avis de l'entreprise
        const moyenneNotes = entreprise.avis.length > 0 
          ? entreprise.avis.reduce((sum, avis) => sum + avis.note, 0) / entreprise.avis.length
          : 0;

        return {
          id: entreprise.id,
          nom: entreprise.nom,
          type: 'proprietaire', // Indique que l'utilisateur est propriétaire
          nombreAvis: entreprise._count.avis, // Tous les avis de l'entreprise
          nombreSignalements,
          moyenneNotes: parseFloat(moyenneNotes.toFixed(1))
        };
      })
    );

    // Calculer les statistiques pour les entreprises où l'utilisateur a posté des avis
    const statsEntreprisesAvecAvis = await Promise.all(
      entreprisesAvecAvis.map(async (entreprise) => {
        // Compter les signalements pour les avis de cet utilisateur sur cette entreprise
        const nombreSignalements = await prisma.signalement.count({
          where: {
            avis: {
              utilisateurId: userId,
              entrepriseId: entreprise.id
            }
          }
        });

        // Calculer la moyenne des notes des avis de l'utilisateur sur cette entreprise
        const moyenneNotes = entreprise.avis.length > 0 
          ? entreprise.avis.reduce((sum, avis) => sum + avis.note, 0) / entreprise.avis.length
          : 0;

        return {
          id: entreprise.id,
          nom: entreprise.nom,
          type: 'client', // Indique que l'utilisateur est client
          nombreAvis: entreprise._count.avis, // Seulement les avis de l'utilisateur
          nombreSignalements,
          moyenneNotes: parseFloat(moyenneNotes.toFixed(1))
        };
      })
    );

    // Combiner les deux listes
    const toutesLesEntreprises = [
      ...statsEntreprisesProprietaires,
      ...statsEntreprisesAvecAvis
    ];

    // Calculer les totaux globaux
    const totalAvisProprietaire = statsEntreprisesProprietaires.reduce((sum, entreprise) => sum + entreprise.nombreAvis, 0);
    const totalAvisClient = statsEntreprisesAvecAvis.reduce((sum, entreprise) => sum + entreprise.nombreAvis, 0);
    const totalAvis = totalAvisProprietaire + totalAvisClient;

    const totalSignalementsProprietaire = statsEntreprisesProprietaires.reduce((sum, entreprise) => sum + entreprise.nombreSignalements, 0);
    const totalSignalementsClient = statsEntreprisesAvecAvis.reduce((sum, entreprise) => sum + entreprise.nombreSignalements, 0);
    const totalSignalements = totalSignalementsProprietaire + totalSignalementsClient;

    // Calculer la moyenne globale
    const toutesNotes = [
      ...entreprisesProprietaires.flatMap(e => e.avis.map(a => a.note)),
      ...entreprisesAvecAvis.flatMap(e => e.avis.map(a => a.note))
    ];
    const moyenneGlobale = toutesNotes.length > 0 
      ? toutesNotes.reduce((sum, note) => sum + note, 0) / toutesNotes.length
      : 0;

    return NextResponse.json({
      ...user,
      nombreAvis: totalAvis,
      nombreSignalements: totalSignalements,
      moyenneNotes: parseFloat(moyenneGlobale.toFixed(1)),
      entreprises: toutesLesEntreprises,
      statistiques: {
        entreprisesProprietaires: statsEntreprisesProprietaires.length,
        entreprisesAvecAvis: statsEntreprisesAvecAvis.length,
        totalEntreprises: toutesLesEntreprises.length
      }
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des détails utilisateur:', error);
    return NextResponse.json(
      { error: 'Une erreur est survenue lors de la récupération des détails.' },
      { status: 500 }
    );
  }
}