// app/api/newsletter/desabonnement/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token');
    const email = searchParams.get('email');

    if (!token && !email) {
      return NextResponse.json(
        { error: 'Token ou email requis' },
        { status: 400 }
      );
    }

    const whereClause = token ? { token } : { email: email?.toLowerCase() };

    const abonne = await prisma.newsletterAbonne.findFirst({
      where: whereClause
    });

    if (!abonne) {
      return NextResponse.json(
        { error: 'Abonnement non trouvé' },
        { status: 404 }
      );
    }

    if (!abonne.estActif) {
      return NextResponse.json(
        { message: 'Vous êtes déjà désabonné' }
      );
    }

    // Désabonner
    await prisma.newsletterAbonne.update({
      where: { id: abonne.id },
      data: { 
        estActif: false,
        updatedAt: new Date()
      }
    });

    console.log(`❌ Désabonnement: ${abonne.email}`);

    // Rediriger vers une page de confirmation
    return new NextResponse(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Désabonnement réussi</title>
        <meta http-equiv="refresh" content="3;url=/">
      </head>
      <body style="font-family: Arial, sans-serif; text-align: center; padding: 50px;">
        <h1 style="color: #2563eb;">✅ Désabonnement réussi</h1>
        <p>Vous ne recevrez plus nos notifications.</p>
        <p>Redirection vers l'accueil dans 3 secondes...</p>
      </body>
      </html>
    `, {
      headers: { 'Content-Type': 'text/html' },
    });

  } catch (error) {
    console.error('❌ Erreur désabonnement:', error);
    return NextResponse.json(
      { error: 'Erreur lors du désabonnement' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}