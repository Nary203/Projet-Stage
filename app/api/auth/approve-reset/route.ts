// app/api/auth/approve-reset/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { Resend } from 'resend'
import bcrypt from 'bcryptjs'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function POST(request: NextRequest) {
  try {
    const { token, approve } = await request.json()

    if (!token) {
      return NextResponse.json(
        { error: 'Token manquant.' },
        { status: 400 }
      )
    }

    // Trouver la demande de réinitialisation
    const demande = await prisma.demandeReinitialisation.findUnique({
      where: { token },
      include: { utilisateur: true }
    })

    if (!demande) {
      return NextResponse.json(
        { error: 'Demande non trouvée ou token invalide.' },
        { status: 404 }
      )
    }

    if (new Date() > demande.expiresAt) {
      return NextResponse.json(
        { error: 'Le token a expiré.' },
        { status: 400 }
      )
    }

    if (demande.estUtilise) {
      return NextResponse.json(
        { error: 'Ce token a déjà été utilisé.' },
        { status: 400 }
      )
    }

    if (approve) {
      // RÉGÉNÉRER UN NOUVEAU MOT DE PASSE TEMPORAIRE
      const newTempPassword = generateTempPassword();
      const hashedNewTempPassword = await bcrypt.hash(newTempPassword, 12);

      // Mettre à jour le mot de passe de l'utilisateur
      await prisma.user.update({
        where: { id: demande.utilisateurId },
        data: { motDePasse: hashedNewTempPassword }
      })

      // ENVOYER LE NOUVEAU MOT DE PASSE À L'UTILISATEUR
      try {
        await resend.emails.send({
          from: 'MadaReviews <onboarding@resend.dev>',
          to: demande.utilisateur.email,
          subject: 'Votre mot de passe a été réinitialisé',
          html: `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Mot de passe réinitialisé - MadaReviews</title>
                <style>
                    body { 
                        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
                        line-height: 1.6; 
                        color: #333; 
                        margin: 0;
                        padding: 0;
                        background-color: #f9f9f9;
                    }
                    .container { 
                        max-width: 600px; 
                        margin: 0 auto; 
                        padding: 20px;
                        background-color: #ffffff;
                    }
                    .header { 
                        background: linear-gradient(135deg, #4F46E5, #7C3AED);
                        color: white; 
                        padding: 30px 20px; 
                        text-align: center; 
                        border-radius: 10px 10px 0 0;
                    }
                    .header h1 {
                        margin: 0;
                        font-size: 28px;
                        font-weight: bold;
                    }
                    .content { 
                        padding: 30px 20px; 
                        background: #ffffff;
                    }
                    .password-box { 
                        background: #e8f5e8; 
                        padding: 25px; 
                        border-radius: 10px; 
                        margin: 25px 0; 
                        text-align: center;
                        border: 3px solid #4CAF50;
                        box-shadow: 0 4px 15px rgba(76, 175, 80, 0.2);
                    }
                    .password-value {
                        font-size: 28px;
                        font-weight: bold;
                        color: #2ecc71;
                        background: #ffffff;
                        padding: 20px;
                        border-radius: 8px;
                        margin: 15px 0;
                        border: 2px dashed #27ae60;
                        letter-spacing: 2px;
                    }
                    .button { 
                        background: linear-gradient(135deg, #4F46E5, #7C3AED);
                        color: white; 
                        padding: 18px 35px; 
                        text-decoration: none; 
                        border-radius: 10px; 
                        display: inline-block;
                        font-weight: bold;
                        font-size: 18px;
                        margin: 20px 0;
                        transition: all 0.3s ease;
                    }
                    .button:hover {
                        transform: translateY(-2px);
                        box-shadow: 0 6px 20px rgba(79, 70, 229, 0.4);
                    }
                    .instructions {
                        background: #fff3cd;
                        padding: 20px;
                        border-radius: 8px;
                        margin: 20px 0;
                        border-left: 4px solid #ffc107;
                    }
                    .footer { 
                        text-align: center; 
                        margin-top: 30px; 
                        color: #666; 
                        font-size: 14px;
                        padding: 20px;
                        background: #f8f9fa;
                        border-radius: 0 0 10px 10px;
                    }
                    .warning {
                        color: #e74c3c;
                        font-weight: bold;
                        text-align: center;
                        margin: 15px 0;
                    }
                    .user-info {
                        background: #e3f2fd;
                        padding: 15px;
                        border-radius: 6px;
                        margin: 15px 0;
                        border-left: 4px solid #2196f3;
                    }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>MadaReviews</h1>
                        <p>Réinitialisation de mot de passe</p>
                    </div>
                    
                    <div class="content">
                        <h2>🎉 Votre mot de passe a été réinitialisé</h2>
                        
                        <div class="user-info">
                            <h3>Informations du compte :</h3>
                            <p><strong>👤 Nom :</strong> ${demande.utilisateur.nom}</p>
                            <p><strong>📧 Email :</strong> ${demande.utilisateur.email}</p>
                            <p><strong>📅 Date de réinitialisation :</strong> ${new Date().toLocaleString('fr-FR')}</p>
                        </div>

                        <div class="password-box">
                            <h3>🔐 Votre nouveau mot de passe :</h3>
                            <div class="password-value">
                                ${newTempPassword}
                            </div>
                            <p class="warning">
                                ⚠️ Pour des raisons de sécurité, changez ce mot de passe après votre première connexion.
                            </p>
                        </div>

                        <div style="text-align: center; margin: 30px 0;">
                            <a href="http://localhost:3000/login" class="button">
                                🔐 Se connecter maintenant
                            </a>
                        </div>

                        <div class="instructions">
                            <h4>📋 Instructions importantes :</h4>
                            <p>• Utilisez le mot de passe ci-dessus pour vous connecter</p>
                            <p>• Après connexion, allez dans vos paramètres de profil</p>
                            <p>• Changez immédiatement votre mot de passe</p>
                            <p>• Ne partagez jamais votre mot de passe avec qui que ce soit</p>
                            <p>• Ce mot de passe est temporaire et doit être changé rapidement</p>
                        </div>

                        <div style="background: #f8f9fa; padding: 15px; border-radius: 6px; margin: 20px 0;">
                            <h4>🛡️ Sécurité du compte :</h4>
                            <p>• Votre mot de passe a été généré aléatoirement pour plus de sécurité</p>
                            <p>• Il contient des lettres majuscules, minuscules, chiffres et caractères spéciaux</p>
                            <p>• Il est valable pour une seule connexion</p>
                        </div>
                    </div>

                    <div class="footer">
                        <p>© 2024 MadaReviews. Tous droits réservés.</p>
                        <p>Cet email a été envoyé automatiquement, merci de ne pas y répondre.</p>
                    </div>
                </div>
            </body>
            </html>
          `
        })

        console.log(`✅ Nouveau mot de passe envoyé à l'utilisateur: ${demande.utilisateur.email}`)
        console.log(`🔐 Mot de passe: ${newTempPassword}`)

      } catch (emailError) {
        console.error('❌ Erreur email utilisateur:', emailError)
        console.log('🔑 MOT DE PASSE TEMPORAIRE POUR L\'UTILISATEUR:')
        console.log(`📧 Email: ${demande.utilisateur.email}`)
        console.log(`🔐 Mot de passe: ${newTempPassword}`)
        console.log('⚠️ Envoyez ce mot de passe manuellement à l\'utilisateur!')
      }

      // Notifier l'admin de la réussite
      try {
        const admin = await prisma.user.findFirst({
          where: { role: 'ADMIN', estApprouve: true }
        })

        if (admin) {
          await resend.emails.send({
            from: 'MadaReviews <onboarding@resend.dev>',
            to: admin.email,
            subject: '✅ Demande de réinitialisation traitée avec succès',
            html: `
              <!DOCTYPE html>
              <html>
              <head>
                  <meta charset="utf-8">
                  <style>
                      body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                      .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                      .header { background: #4CAF50; color: white; padding: 20px; text-align: center; }
                      .content { background: #f9f9f9; padding: 20px; }
                      .success-box { background: #e8f5e8; padding: 15px; border-radius: 5px; margin: 15px 0; }
                      .footer { text-align: center; margin-top: 20px; color: #666; font-size: 14px; }
                  </style>
              </head>
              <body>
                  <div class="container">
                      <div class="header">
                          <h1>MadaReviews - Administration</h1>
                      </div>
                      <div class="content">
                          <h2>✅ Demande traitée avec succès</h2>
                          
                          <div class="success-box">
                              <h3>Utilisateur concerné :</h3>
                              <p><strong>👤 Nom :</strong> ${demande.utilisateur.nom}</p>
                              <p><strong>📧 Email :</strong> ${demande.utilisateur.email}</p>
                              <p><strong>🕐 Traitement :</strong> ${new Date().toLocaleString('fr-FR')}</p>
                          </div>
                          
                          <p>Le nouveau mot de passe temporaire a été envoyé à l'utilisateur avec succès.</p>
                          <p>L'utilisateur peut maintenant se connecter avec le mot de passe temporaire.</p>
                          
                          <div style="background: #fff3cd; padding: 15px; border-radius: 5px; margin: 15px 0;">
                              <h4>📋 Suivi :</h4>
                              <p>• Mot de passe temporaire généré et envoyé</p>
                              <p>• Utilisateur notifié par email</p>
                              <p>• Mot de passe en base de données mis à jour</p>
                          </div>
                      </div>
                      <div class="footer">
                          <p>© 2024 MadaReviews. Tous droits réservés.</p>
                      </div>
                  </div>
              </body>
              </html>
            `
          })
        }
      } catch (adminEmailError) {
        console.error('Erreur email admin:', adminEmailError)
      }

    } else {
      // Si la demande est rejetée
      try {
        const admin = await prisma.user.findFirst({
          where: { role: 'ADMIN', estApprouve: true }
        })

        if (admin) {
          await resend.emails.send({
            from: 'MadaReviews <onboarding@resend.dev>',
            to: admin.email,
            subject: '❌ Demande de réinitialisation rejetée',
            html: `
              <!DOCTYPE html>
              <html>
              <head>
                  <meta charset="utf-8">
                  <style>
                      body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                      .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                      .header { background: #e74c3c; color: white; padding: 20px; text-align: center; }
                      .content { background: #f9f9f9; padding: 20px; }
                      .reject-box { background: #ffeaa7; padding: 15px; border-radius: 5px; margin: 15px 0; }
                      .footer { text-align: center; margin-top: 20px; color: #666; font-size: 14px; }
                  </style>
              </head>
              <body>
                  <div class="container">
                      <div class="header">
                          <h1>MadaReviews - Administration</h1>
                      </div>
                      <div class="content">
                          <h2>❌ Demande rejetée</h2>
                          
                          <div class="reject-box">
                              <h3>Utilisateur concerné :</h3>
                              <p><strong>👤 Nom :</strong> ${demande.utilisateur.nom}</p>
                              <p><strong>📧 Email :</strong> ${demande.utilisateur.email}</p>
                              <p><strong>🕐 Traitement :</strong> ${new Date().toLocaleString('fr-FR')}</p>
                          </div>
                          
                          <p>La demande de réinitialisation a été rejetée.</p>
                          <p>L'utilisateur devra faire une nouvelle demande si nécessaire.</p>
                          
                          <div style="background: #f8f9fa; padding: 15px; border-radius: 5px; margin: 15px 0;">
                              <h4>ℹ️ Information :</h4>
                              <p>• Aucun changement n'a été effectué sur le compte</p>
                              <p>• Le mot de passe actuel reste inchangé</p>
                              <p>• L'utilisateur n'a pas été notifié du rejet</p>
                          </div>
                      </div>
                      <div class="footer">
                          <p>© 2024 MadaReviews. Tous droits réservés.</p>
                      </div>
                  </div>
              </body>
              </html>
            `
          })
        }
      } catch (adminEmailError) {
        console.error('Erreur email admin (rejet):', adminEmailError)
      }
    }

    // Marquer la demande comme traitée
    await prisma.demandeReinitialisation.update({
      where: { id: demande.id },
      data: { 
        estUtilise: true,
        // Nettoyer les données sensibles
        nouveauMotDePasse: null,
        motDePasseEnClair: null
      }
    })

    return NextResponse.json({
      message: approve 
        ? 'Mot de passe réinitialisé et envoyé à l\'utilisateur.' 
        : 'Demande rejetée.'
    })

  } catch (error) {
    console.error('Erreur lors de l\'approbation:', error)
    return NextResponse.json(
      { error: 'Une erreur est survenue lors du traitement de la demande.' },
      { status: 500 }
    )
  }
}

// Fonction pour générer un mot de passe temporaire
function generateTempPassword(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%&*';
  let password = '';
  for (let i = 0; i < 12; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
}