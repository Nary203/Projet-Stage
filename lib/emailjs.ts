// lib/emailjs.ts
import emailjs from '@emailjs/browser';

// Initialiser EmailJS avec votre clé publique
const EMAILJS_PUBLIC_KEY = process.env.EMAILJS_PUBLIC_KEY || 'CHh9ddSG1wFimcrte';

export interface EmailParams {
  to_name?: string;
  to_email: string;
  from_name?: string;
  from_email?: string;
  subject: string;
  message: string;
  user_name?: string;
  user_email?: string;
  reset_token?: string;
  expiration_date?: string;
}

export async function sendEmailJS(params: EmailParams): Promise<boolean> {
  try {
    if (!EMAILJS_PUBLIC_KEY) {
      console.error('EmailJS n\'est pas configuré');
      return false;
    }

    const serviceId = process.env.EMAILJS_SERVICE_ID || 'service_3neaagd';
    const templateId = process.env.EMAILJS_TEMPLATE_ID || 'template_x3h57uc';

    const templateParams = {
      to_name: params.to_name || 'Administrateur',
      to_email: params.to_email,
      from_name: params.from_name || 'MadaReviews',
      from_email: params.from_email || 'noreply@madareviews.com',
      subject: params.subject,
      message: params.message,
      user_name: params.user_name,
      user_email: params.user_email,
      reset_token: params.reset_token,
      expiration_date: params.expiration_date,
      reply_to: params.from_email || 'noreply@madareviews.com'
    };

    const response = await emailjs.send(
      serviceId,
      templateId,
      templateParams,
      EMAILJS_PUBLIC_KEY
    );

    console.log('✅ Email envoyé avec succès via EmailJS:', response);
    return true;

  } catch (error) {
    console.error('❌ Erreur EmailJS:', error);
    return false;
  }
}

// Fonction spécifique pour les demandes de réinitialisation
export async function sendPasswordResetRequestToAdmin(
  userEmail: string,
  userName: string,
  resetToken: string,
  expirationDate: Date
): Promise<boolean> {
  const adminEmail = process.env.EMAILJS_ADMIN_EMAIL || 'djaphardjascha2003@gmail.com';

  const htmlMessage = `
    <h2>Nouvelle demande de réinitialisation de mot de passe</h2>
    <p><strong>Utilisateur:</strong> ${userName} (${userEmail})</p>
    <p><strong>Date de la demande:</strong> ${new Date().toLocaleString('fr-FR')}</p>
    <p><strong>Expire le:</strong> ${expirationDate.toLocaleString('fr-FR')}</p>
    <p><strong>Token de sécurité:</strong> ${resetToken}</p>
    <p>Veuillez approuver ou rejeter cette demande en cliquant sur le lien ci-dessous :</p>
    <p>
      <a href="http://localhost:3000/admin/approve-reset?token=${resetToken}" 
         style="background: #4F46E5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
        👉 Approuver/Rejeter la demande
      </a>
    </p>
    <p><em>Ce lien expirera le ${expirationDate.toLocaleString('fr-FR')}</em></p>
  `;

  return await sendEmailJS({
    to_email: adminEmail,
    to_name: 'Administrateur MadaReviews',
    subject: 'Nouvelle demande de réinitialisation de mot de passe',
    message: htmlMessage,
    user_name: userName,
    user_email: userEmail,
    reset_token: resetToken,
    expiration_date: expirationDate.toLocaleString('fr-FR')
  });
}