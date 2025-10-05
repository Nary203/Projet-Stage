// app/waiting-approval/page.tsx
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function WaitingApproval() {
  const router = useRouter();

  useEffect(() => {
    // Vérifier périodiquement si le compte a été approuvé
    const interval = setInterval(async () => {
      const userData = localStorage.getItem('userData');
      if (userData) {
        const user = JSON.parse(userData);
        
        try {
          const response = await fetch(`/api/auth/check-approval?userId=${user.id}`);
          const data = await response.json();
          
          if (data.estApprouve) {
            localStorage.setItem('userData', JSON.stringify({ ...user, estApprouve: true }));
            router.push('/admin');
          }
        } catch (error) {
          console.error('Erreur lors de la vérification de l\'approbation:', error);
        }
      }
    }, 30000); // Vérifier toutes les 30 secondes

    return () => clearInterval(interval);
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 text-center">
        <div>
          <h2 className="mt-6 text-3xl font-extrabold text-foreground">
            En attente d'approbation
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Votre compte administrateur est en attente d'approbation par un administrateur existant.
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Vous recevrez un email une fois votre compte approuvé.
          </p>
        </div>
        
        <div className="animate-pulse">
          <div className="h-12 w-12 bg-primary rounded-full mx-auto mb-4"></div>
          <p className="text-sm text-muted-foreground">En attente d'approbation...</p>
        </div>

        <div className="text-sm">
          <Link href="/login" className="font-medium text-primary hover:text-primary/80">
            Retour à la connexion
          </Link>
        </div>
      </div>
    </div>
  );
}