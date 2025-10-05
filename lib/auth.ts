// lib/auth.ts
import { prisma } from './db'
import bcrypt from 'bcryptjs'

export async function authenticateUser(email: string, password: string) {
  try {
    // Trouver l'utilisateur par email
    const user = await prisma.user.findUnique({
      where: { email }
    })

    // Vérifier si l'utilisateur existe
    if (!user) {
      return { error: 'Aucun utilisateur trouvé avec cet email.' }
    }

    // Vérifier le mot de passe
    const isPasswordValid = await bcrypt.compare(password, user.motDePasse)
    
    if (!isPasswordValid) {
      return { error: 'Mot de passe incorrect.' }
    }

    // Retourner les informations utilisateur (sans le mot de passe)
    const { motDePasse, ...userWithoutPassword } = user
    return { user: userWithoutPassword }
  } catch (error) {
    console.error('Erreur lors de l\'authentification:', error)
    return { error: 'Une erreur est survenue lors de la connexion.' }
  }
}

export async function createUser(nom: string, email: string, password: string) {
  try {
    // Vérifier si l'utilisateur existe déjà
    const existingUser = await prisma.user.findUnique({
      where: { email }
    })

    if (existingUser) {
      return { error: 'Un utilisateur avec cet email existe déjà.' }
    }

    // Hasher le mot de passe
    const hashedPassword = await bcrypt.hash(password, 12)

    // Créer le nouvel utilisateur
    const user = await prisma.user.create({
      data: {
        nom,
        email,
        motDePasse: hashedPassword,
        role: 'UTILISATEUR'
      }
    })

    // Retourner les informations utilisateur (sans le mot de passe)
    const { motDePasse, ...userWithoutPassword } = user
    return { user: userWithoutPassword }
  } catch (error) {
    console.error('Erreur lors de la création du compte:', error)
    return { error: 'Une erreur est survenue lors de la création du compte.' }
  }
}