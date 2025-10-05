// lib/email-service.ts
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendWelcomeEmail(email: string, unsubscribeToken: string) {
  try {
    const unsubscribeLink = `${process.env.NEXTAUTH_URL}/api/newsletter/desabonnement?token=${unsubscribeToken}`;
    
    const { data, error } = await resend.emails.send({
      from: 'MadaReviews <notifications@madareviews.mg>',
      to: email,
      subject: '🎉 Bienvenue sur MadaReviews !',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>Bienvenue sur MadaReviews</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
          <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #2563eb;">MadaReviews</h1>
              <p style="color: #6b7280;">La plateforme des entreprises de Madagascar</p>
            </div>
            
            <div style="background: #f8fafc; padding: 30px; border-radius: 10px;">
              <h2 style="color: #1e293b; margin-bottom: 20px;">Bienvenue ! 🎉</h2>
              
              <p style="margin-bottom: 20px;">
                Merci de vous être abonné à la newsletter de MadaReviews. 
                Vous recevrez désormais :
              </p>
              
              <ul style="margin-bottom: 25px;">
                <li>📧 Les nouvelles entreprises de votre région</li>
                <li>⭐ Les entreprises les mieux notées</li>
                <li>🔔 Les promotions exclusives</li>
                <li>📊 Les tendances du marché</li>
              </ul>
              
              <p style="color: #64748b; font-size: 14px;">
                Nous sommes ravis de vous avoir à bord !
              </p>
            </div>
            
            <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e2e8f0;">
              <p style="color: #64748b; font-size: 12px;">
                Vous recevez cet email parce que vous vous êtes abonné à MadaReviews.
                <br>
                <a href="${unsubscribeLink}" style="color: #2563eb; text-decoration: none;">
                  Se désabonner
                </a>
              </p>
            </div>
          </div>
        </body>
        </html>
      `,
    });

    if (error) {
      console.error('❌ Erreur Resend:', error);
      return false;
    }

    console.log('✅ Email de bienvenue envoyé à:', email);
    return true;
  } catch (error) {
    console.error('❌ Erreur envoi email bienvenue:', error);
    return false;
  }
}

export async function sendNewBusinessNotification(
  email: string, 
  entreprise: any, 
  unsubscribeToken: string
) {
  try {
    const unsubscribeLink = `${process.env.NEXTAUTH_URL}/api/newsletter/desabonnement?token=${unsubscribeToken}`;
    const entrepriseLink = `${process.env.NEXTAUTH_URL}/entreprises/${entreprise.id}`;
    
    const { data, error } = await resend.emails.send({
      from: 'MadaReviews <nouvelles-entreprises@madareviews.mg>',
      to: email,
      subject: `🎉 Nouvelle entreprise : ${entreprise.nom} - ${entreprise.ville}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>Nouvelle entreprise sur MadaReviews</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
          <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #2563eb;">MadaReviews</h1>
              <p style="color: #6b7280;">Nouvelle entreprise à découvrir</p>
            </div>
            
            <div style="background: #f8fafc; padding: 30px; border-radius: 10px; margin-bottom: 20px;">
              <h2 style="color: #1e293b; margin-bottom: 10px;">${entreprise.nom}</h2>
              
              <div style="background: white; padding: 15px; border-radius: 8px; margin: 15px 0;">
                <p style="margin: 5px 0;"><strong>📍 Ville :</strong> ${entreprise.ville}</p>
                <p style="margin: 5px 0;"><strong>📂 Catégorie :</strong> ${entreprise.categorie}</p>
                ${entreprise.telephone ? `<p style="margin: 5px 0;"><strong>📞 Téléphone :</strong> ${entreprise.telephone}</p>` : ''}
                ${entreprise.description ? `<p style="margin: 10px 0; font-style: italic;">"${entreprise.description.substring(0, 150)}${entreprise.description.length > 150 ? '...' : ''}"</p>` : ''}
              </div>
              
              <a href="${entrepriseLink}" 
                 style="background: #2563eb; color: white; padding: 12px 30px; 
                        text-decoration: none; border-radius: 5px; display: inline-block;
                        font-weight: bold; margin-top: 10px;">
                👀 Voir l'entreprise
              </a>
            </div>
            
            <div style="background: #fff7ed; padding: 15px; border-radius: 8px; margin: 20px 0;">
              <p style="margin: 0; color: #ea580c; font-size: 14px;">
                💡 <strong>Conseil :</strong> Laissez un avis pour aider cette nouvelle entreprise !
              </p>
            </div>
            
            <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e2e8f0;">
              <p style="color: #64748b; font-size: 12px;">
                Vous recevez cet email parce que vous êtes abonné aux notifications de MadaReviews.
                <br>
                <a href="${unsubscribeLink}" style="color: #2563eb; text-decoration: none;">
                  Se désabonner
                </a>
              </p>
            </div>
          </div>
        </body>
        </html>
      `,
    });

    if (error) {
      console.error('❌ Erreur Resend notification:', error);
      return false;
    }

    console.log('✅ Notification nouvelle entreprise envoyée à:', email);
    return true;
  } catch (error) {
    console.error('❌ Erreur envoi notification:', error);
    return false;
  }
}