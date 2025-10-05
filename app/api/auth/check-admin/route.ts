// app/api/auth/check-admin/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
  try {
    const adminCount = await prisma.user.count({
      where: { 
        role: 'ADMIN',
        estApprouve: true 
      }
    });
    
    return NextResponse.json({ 
      adminExists: adminCount > 0,
      adminCount 
    });
  } catch (error) {
    console.error('Erreur lors de la vérification des admins:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la vérification' },
      { status: 500 }
    );
  }
}