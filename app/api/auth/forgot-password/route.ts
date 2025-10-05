// app/api/auth/forgot-password/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import crypto from 'crypto'
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json()

    if (!email) {
      return NextResponse.json(
        { error: 'Email est requis.' },
        { status: 400 }
      )
    }

    // Vérifier si l'utilisateur existe
    const user = await prisma.user.findUnique({
      where: { email }
    })

    if (!user) {
      // Pour des raisons de sécurité, on ne révèle pas si l'email existe ou non
      return NextResponse.json({
        message: 'Si un compte avec cet email existe, un lien de réinitialisation a été envoyé.'
      })
    }

    // Générer un token unique
    const token = crypto.randomBytes(32).toString('hex')
    const expiresAt = new Date(Date.now() + 3600000) // 1 heure

    // Supprimer toute demande existante pour cet utilisateur
    await prisma.demandeReinitialisation.deleteMany({
      where: { utilisateurId: user.id }
    })

    // Créer la demande de réinitialisation
    await prisma.demandeReinitialisation.create({
      data: {
        token,
        expiresAt,
        utilisateurId: user.id
      }
    })

    // En mode développement, afficher le lien dans la console
    if (process.env.NODE_ENV === 'development') {
      const resetLink = `http://localhost:3000/reset-password?token=${token}`
      console.log('Lien de réinitialisation (DEV):', resetLink)
      
      return NextResponse.json({
        message: 'Lien de réinitialisation généré (mode développement)',
        resetLink: resetLink // Optionnel: renvoyer le lien dans la réponse pour le développement
      })
    }

    // En production, envoyer l'email
    const resetLink = `${process.env.NEXTAUTH_URL}/reset-password?token=${token}`

    // Envoyer l'email avec Resend
    const { data, error } = await resend.emails.send({
      from: 'noreply@votre-domaine.com',
      to: email,
      subject: 'Réinitialisation de votre mot de passe',
      html: `
        <h2>Réinitialisation de mot de passe</h2>
        <p>Bonjour ${user.nom},</p>
        <p>Vous avez demandé la réinitialisation de votre mot de passe.</p>
        <p>Cliquez sur le lien suivant pour réinitialiser votre mot de passe :</p>
        <a href="${resetLink}" style="display: inline-block; padding: 10px 20px; background-color: #0070f3; color: white; text-decoration: none; border-radius: 5px;">
          Réinitialiser mon mot de passe
        </a>
        <p>Ce lien expirera dans 1 heure.</p>
        <p>Si vous n'avez pas demandé cette réinitialisation, veuillez ignorer cet email.</p>
      `
    })

    if (error) {
      console.error('Erreur lors de l\'envoi de l\'email:', error)
      
      // En cas d'erreur d'envoi d'email, retourner le lien dans la réponse
      return NextResponse.json({
        message: 'Erreur lors de l\'envoi de l\'email. Utilisez ce lien pour réinitialiser:',
        resetLink: resetLink
      }, { status: 200 })
    }

    return NextResponse.json({
      message: 'Si un compte avec cet email existe, un lien de réinitialisation a été envoyé.'
    })

  } catch (error) {
    console.error('Erreur lors de la demande de réinitialisation:', error)
    return NextResponse.json(
      { error: 'Une erreur est survenue.' },
      { status: 500 }
    )
  }
}// app/api/auth/forgot-password/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import crypto from 'crypto'
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json()

    if (!email) {
      return NextResponse.json(
        { error: 'Email est requis.' },
        { status: 400 }
      )
    }

    // Vérifier si l'utilisateur existe
    const user = await prisma.user.findUnique({
      where: { email }
    })

    if (!user) {
      // Pour des raisons de sécurité, on ne révèle pas si l'email existe ou non
      return NextResponse.json({
        message: 'Si un compte avec cet email existe, un lien de réinitialisation a été envoyé.'
      })
    }

    // Générer un token unique
    const token = crypto.randomBytes(32).toString('hex')
    const expiresAt = new Date(Date.now() + 3600000) // 1 heure

    // Supprimer toute demande existante pour cet utilisateur
    await prisma.demandeReinitialisation.deleteMany({
      where: { utilisateurId: user.id }
    })

    // Créer la demande de réinitialisation
    await prisma.demandeReinitialisation.create({
      data: {
        token,
        expiresAt,
        utilisateurId: user.id
      }
    })

    // En mode développement, afficher le lien dans la console
    if (process.env.NODE_ENV === 'development') {
      const resetLink = `http://localhost:3000/reset-password?token=${token}`
      console.log('Lien de réinitialisation (DEV):', resetLink)
      
      return NextResponse.json({
        message: 'Lien de réinitialisation généré (mode développement)',
        resetLink: resetLink // Optionnel: renvoyer le lien dans la réponse pour le développement
      })
    }

    // En production, envoyer l'email
    const resetLink = `${process.env.NEXTAUTH_URL}/reset-password?token=${token}`

    // Envoyer l'email avec Resend
    const { data, error } = await resend.emails.send({
      from: 'noreply@votre-domaine.com',
      to: email,
      subject: 'Réinitialisation de votre mot de passe',
      html: `
        <h2>Réinitialisation de mot de passe</h2>
        <p>Bonjour ${user.nom},</p>
        <p>Vous avez demandé la réinitialisation de votre mot de passe.</p>
        <p>Cliquez sur le lien suivant pour réinitialiser votre mot de passe :</p>
        <a href="${resetLink}" style="display: inline-block; padding: 10px 20px; background-color: #0070f3; color: white; text-decoration: none; border-radius: 5px;">
          Réinitialiser mon mot de passe
        </a>
        <p>Ce lien expirera dans 1 heure.</p>
        <p>Si vous n'avez pas demandé cette réinitialisation, veuillez ignorer cet email.</p>
      `
    })

    if (error) {
      console.error('Erreur lors de l\'envoi de l\'email:', error)
      
      // En cas d'erreur d'envoi d'email, retourner le lien dans la réponse
      return NextResponse.json({
        message: 'Erreur lors de l\'envoi de l\'email. Utilisez ce lien pour réinitialiser:',
        resetLink: resetLink
      }, { status: 200 })
    }

    return NextResponse.json({
      message: 'Si un compte avec cet email existe, un lien de réinitialisation a été envoyé.'
    })

  } catch (error) {
    console.error('Erreur lors de la demande de réinitialisation:', error)
    return NextResponse.json(
      { error: 'Une erreur est survenue.' },
      { status: 500 }
    )
  }
}