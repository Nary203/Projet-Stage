// app/api/newsletter/notifications/nouvelle-entreprise/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const { entrepriseId } = await request.json();

    if (!entrepriseId) {
      return NextResponse.json(
        { error: 'ID entreprise manquant' },
        { status: 400 }
      );
    }

    // Récupérer les détails complets de l'entreprise
    const entreprise = await prisma.entreprise.findUnique({
      where: { id: parseInt(entrepriseId) },
      include: {
        utilisateur: {
          select: { 
            nom: true,
            email: true 
          }
        }
      }
    });

    if (!entreprise) {
      return NextResponse.json(
        { error: 'Entreprise non trouvée' },
        { status: 404 }
      );
    }

    // Récupérer tous les abonnés actifs
    const abonnes = await prisma.newsletterAbonne.findMany({
      where: { estActif: true }
    });

    console.log(`📧 Envoi de notification à ${abonnes.length} abonnés pour: ${entreprise.nom}`);

    // Créer une notification en base de données (sans metadata ou avec JSON stringify)
    const notification = await prisma.notification.create({
      data: {
        type: 'NOUVELLE_ENTREPRISE',
        titre: `🎉 Nouvelle entreprise : ${entreprise.nom}`,
        contenu: `Une nouvelle entreprise "${entreprise.nom}" vient d'être ajoutée dans la catégorie ${entreprise.categorie} à ${entreprise.ville}.`,
        lien: `/entreprises/${entreprise.id}`,
        estEnvoyee: false,
        // Stocker les métadonnées en JSON stringifié si le champ existe
        // metadata: JSON.stringify({
        //   entrepriseId: entreprise.id,
        //   entrepriseNom: entreprise.nom,
        //   categorie: entreprise.categorie,
        //   ville: entreprise.ville
        // })
      }
    });

    console.log('✅ Notification créée en base de données');

    // Envoyer les notifications (simulation pour le moment)
    let emailsEnvoyes = 0;
    const emailsEnErreur = [];

    for (const abonne of abonnes) {
      try {
        // Simulation d'envoi d'email
        console.log(`📨 Simulation envoi à: ${abonne.email}`);
        
        // TODO: Remplacer par l'envoi réel
        await new Promise(resolve => setTimeout(resolve, 50)); // Simulation délai
        
        emailsEnvoyes++;
        console.log(`✅ Notification simulée pour: ${abonne.email}`);
        
      } catch (error) {
        console.error(`❌ Erreur avec ${abonne.email}:`, error);
        emailsEnErreur.push(abonne.email);
      }
    }

    // Marquer la notification comme envoyée
    await prisma.notification.update({
      where: { id: notification.id },
      data: {
        estEnvoyee: true,
        dateEnvoi: new Date()
      }
    });

    console.log(`✅ Notification marquée comme envoyée. ${emailsEnvoyes} emails traités.`);

    return NextResponse.json({
      success: true,
      message: `Notifications traitées pour ${emailsEnvoyes} abonnés`,
      details: {
        entreprise: entreprise.nom,
        categorie: entreprise.categorie,
        ville: entreprise.ville,
        totalAbonnes: abonnes.length,
        emailsEnvoyes: emailsEnvoyes,
        emailsEnErreur: emailsEnErreur.length
      }
    });

  } catch (error) {
    console.error('❌ Erreur lors de l\'envoi des notifications:', error);
    
    // Log détaillé pour le débogage
    if (error instanceof Error) {
      console.error('Message d\'erreur:', error.message);
      console.error('Stack trace:', error.stack);
    }

    return NextResponse.json(
      { 
        success: false,
        error: 'Erreur lors de l\'envoi des notifications',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// Version alternative si vous voulez utiliser les métadonnées
async function createNotificationWithMetadata(entreprise: any) {
  try {
    // Vérifier si le champ metadata existe dans le modèle
    const notificationData: any = {
      type: 'NOUVELLE_ENTREPRISE',
      titre: `🎉 Nouvelle entreprise : ${entreprise.nom}`,
      contenu: `Nouvelle entreprise "${entreprise.nom}" (${entreprise.categorie}) à ${entreprise.ville}`,
      lien: `/entreprises/${entreprise.id}`,
      estEnvoyee: false,
    };

    // Ajouter metadata seulement si le champ existe
    // Vous pouvez vérifier votre schéma Prisma pour confirmer
    // notificationData.metadata = JSON.stringify({
    //   entrepriseId: entreprise.id,
    //   entrepriseNom: entreprise.nom,
    //   categorie: entreprise.categorie,
    //   ville: entreprise.ville,
    //   timestamp: new Date().toISOString()
    // });

    return await prisma.notification.create({
      data: notificationData
    });
  } catch (error) {
    console.error('Erreur création notification:', error);
    throw error;
  }
}