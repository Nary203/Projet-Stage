// app/api/auth/login/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import bcrypt from 'bcryptjs'

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()
    console.log('Tentative de connexion pour:', email)

    const user = await prisma.user.findUnique({
      where: { email }
    })

    if (!user) {
      console.log('Aucun utilisateur trouvé avec cet email:', email)
      return NextResponse.json(
        { error: 'Aucun utilisateur trouvé avec cet email.' },
        { status: 401 }
      )
    }

    const isPasswordValid = await bcrypt.compare(password, user.motDePasse)
    console.log('Mot de passe valide:', isPasswordValid)
    
    if (!isPasswordValid) {
      console.log('Mot de passe incorrect pour:', email)
      return NextResponse.json(
        { error: 'Mot de passe incorrect.' },
        { status: 401 }
      )
    }

    const { motDePasse, ...userWithoutPassword } = user
    console.log('Connexion réussie pour:', userWithoutPassword.email)

    return NextResponse.json({ user: userWithoutPassword })
  } catch (error) {
    console.error('Erreur lors de l\'authentification:', error)
    return NextResponse.json(
      { error: 'Une erreur est survenue lors de la connexion.' },
      { status: 500 }
    )
  }
}