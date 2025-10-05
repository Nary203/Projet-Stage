// app/api/auth/register/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import bcrypt from 'bcryptjs'

export async function POST(request: NextRequest) {
  try {
    const { nom, email, password, role } = await request.json()

    // Validation des données
    if (!nom || !email || !password) {
      return NextResponse.json(
        { error: 'Tous les champs sont obligatoires.' },
        { status: 400 }
      )
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Le mot de passe doit contenir au moins 6 caractères.' },
        { status: 400 }
      )
    }

    // Vérifier si l'utilisateur existe déjà
    const existingUser = await prisma.user.findUnique({
      where: { email }
    })

    if (existingUser) {
      return NextResponse.json(
        { error: 'Un utilisateur avec cet email existe déjà.' },
        { status: 409 }
      )
    }

    // Vérifier si un admin existe déjà
    const adminExists = await prisma.user.findFirst({
      where: { role: 'ADMIN' }
    })

    // Validation du rôle
    if (role === 'ADMIN' && adminExists) {
      return NextResponse.json(
        { error: 'Un administrateur existe déjà. Vous ne pouvez pas créer un compte administrateur.' },
        { status: 403 }
      )
    }

    // Déterminer le rôle et l'état d'approbation
    const userRole = adminExists ? 'UTILISATEUR' : (role || 'UTILISATEUR');
    
    // Le premier admin est automatiquement approuvé, les autres admins ont besoin d'approbation
    const estApprouve = userRole === 'UTILISATEUR' || !adminExists;

    // Hasher le mot de passe
    const hashedPassword = await bcrypt.hash(password, 12)

    // Créer le nouvel utilisateur
    const user = await prisma.user.create({
      data: {
        nom,
        email,
        motDePasse: hashedPassword,
        role: userRole,
        estApprouve,
        estVerifie: true
      }
    })

    // Retourner les informations utilisateur (sans le mot de passe)
    const { motDePasse, ...userWithoutPassword } = user

    return NextResponse.json(
      { 
        user: userWithoutPassword,
        message: userRole === 'ADMIN' && !estApprouve 
          ? 'Compte administrateur créé. En attente d\'approbation.' 
          : 'Compte créé avec succès.' 
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Erreur lors de la création du compte:', error)
    return NextResponse.json(
      { error: 'Une erreur est survenue lors de la création du compte.' },
      { status: 500 }
    )
  }
}