// app/api/newsletter/abonnement/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { randomBytes } from 'crypto';

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  console.log('📨 Début de la requête d\'abonnement');
  
  try {
    // Vérifier le content-type
    const contentType = request.headers.get('content-type');
    console.log('Content-Type:', contentType);
    
    if (!contentType || !contentType.includes('application/json')) {
      console.log('❌ Content-Type incorrect:', contentType);
      return NextResponse.json(
        { error: 'Content-Type must be application/json' },
        { status: 400 }
      );
    }

    let body;
    try {
      body = await request.json();
      console.log('📝 Corps de la requête reçu:', body);
    } catch (parseError) {
      console.log('❌ Erreur parsing JSON:', parseError);
      return NextResponse.json(
        { error: 'JSON invalide' },
        { status: 400 }
      );
    }

    const { email } = body;

    // Validation basique de l'email
    if (!email) {
      console.log('❌ Email manquant');
      return NextResponse.json(
        { error: 'L\'adresse email est obligatoire' },
        { status: 400 }
      );
    }

    if (typeof email !== 'string') {
      console.log('❌ Email n\'est pas une string:', typeof email);
      return NextResponse.json(
        { error: 'L\'email doit être une chaîne de caractères' },
        { status: 400 }
      );
    }

    const emailNormalise = email.toLowerCase().trim();
    console.log('📧 Email normalisé:', emailNormalise);

    // Validation du format email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailNormalise)) {
      console.log('❌ Format email invalide:', emailNormalise);
      return NextResponse.json(
        { error: 'Format d\'email invalide. Exemple: exemple@domaine.com' },
        { status: 400 }
      );
    }

    // Vérifier si l'email est déjà abonné
    console.log('🔍 Recherche de l\'abonné existant...');
    const existingAbonne = await prisma.newsletterAbonne.findUnique({
      where: { email: emailNormalise }
    });

    if (existingAbonne) {
      console.log('📋 Abonné existant trouvé:', existingAbonne);
      
      if (existingAbonne.estActif) {
        console.log('❌ Abonné déjà actif');
        return NextResponse.json(
          { 
            error: 'Cet email est déjà abonné à notre newsletter',
            code: 'ALREADY_SUBSCRIBED'
          },
          { status: 400 }
        );
      } else {
        // Réactiver l'abonnement
        console.log('🔄 Réactivation de l\'abonnement');
        const token = randomBytes(32).toString('hex');
        
        await prisma.newsletterAbonne.update({
          where: { email: emailNormalise },
          data: { 
            estActif: true,
            token: token,
            updatedAt: new Date()
          }
        });

        console.log('✅ Abonnement réactivé');
        
        return NextResponse.json({ 
          success: true,
          message: 'Abonnement réactivé avec succès !',
          email: emailNormalise,
          code: 'REACTIVATED'
        });
      }
    }

    // Créer un nouvel abonnement
    console.log('➕ Création d\'un nouvel abonnement');
    const token = randomBytes(32).toString('hex');
    
    const nouvelAbonne = await prisma.newsletterAbonne.create({
      data: {
        email: emailNormalise,
        token: token,
        estActif: true
      }
    });

    console.log('✅ Nouvel abonné créé:', nouvelAbonne);

    // Simuler l'envoi d'email (pour le moment)
    console.log('📤 Simulation d\'envoi d\'email de bienvenue');
    
    // TODO: Remplacer par l'envoi réel d'email
    const emailEnvoye = true; // Simulation

    return NextResponse.json({ 
      success: true,
      message: emailEnvoye 
        ? '🎉 Abonnement réussi ! Bienvenue chez MadaReviews.'
        : 'Abonnement créé avec succès.',
      email: nouvelAbonne.email,
      code: 'SUBSCRIBED'
    }, { status: 201 });

  } catch (error) {
    console.error('❌ Erreur critique lors de l\'abonnement:', error);
    
    // Log détaillé de l'erreur
    if (error instanceof Error) {
      console.error('Message d\'erreur:', error.message);
      console.error('Stack trace:', error.stack);
      
      if (error.message.includes('Unique constraint')) {
        return NextResponse.json(
          { 
            error: 'Cet email est déjà abonné',
            code: 'DUPLICATE_EMAIL'
          },
          { status: 400 }
        );
      }
      
      if (error.message.includes('Invalid `prisma`')) {
        console.error('Erreur Prisma détaillée:', error);
        return NextResponse.json(
          { 
            error: 'Erreur de base de données',
            code: 'DATABASE_ERROR',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
          },
          { status: 500 }
        );
      }
    }

    return NextResponse.json(
      { 
        error: 'Erreur interne du serveur',
        code: 'INTERNAL_ERROR'
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
    console.log('🔚 Fin de la requête d\'abonnement');
  }
}

// GET pour tester l'API
export async function GET() {
  try {
    const abonnes = await prisma.newsletterAbonne.findMany({
      select: {
        email: true,
        estActif: true,
        createdAt: true
      },
      orderBy: { createdAt: 'desc' },
      take: 10
    });

    return NextResponse.json({
      message: 'API Newsletter fonctionnelle',
      totalAbonnes: abonnes.length,
      derniersAbonnes: abonnes,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Erreur GET newsletter:', error);
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}