// app/admin/approve-reset/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

export default function ApproveReset() {
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [demandeInfo, setDemandeInfo] = useState<any>(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  useEffect(() => {
    if (token) {
      fetchDemandeInfo(token);
    }
  }, [token]);

  const fetchDemandeInfo = async (token: string) => {
    try {
      const response = await fetch(`/api/auth/demande-info?token=${token}`);
      const data = await response.json();
      
      if (response.ok) {
        setDemandeInfo(data.demande);
      } else {
        setError(data.error || 'Erreur lors de la récupération des informations');
      }
    } catch (err) {
      setError('Erreur de connexion');
    }
  };

  const handleApprove = async () => {
    if (!token) return;

    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/approve-reset', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          token,
          approve: true 
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Une erreur est survenue');
        return;
      }

      setMessage('Demande approuvée. Un nouveau mot de passe a été envoyé à l\'utilisateur.');
      
    } catch (err) {
      setError('Une erreur est survenue. Veuillez réessayer.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReject = async () => {
    if (!token) return;

    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/approve-reset', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          token,
          approve: false 
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Une erreur est survenue');
        return;
      }

      setMessage('Demande rejetée.');
      router.push('/admin');
      
    } catch (err) {
      setError('Une erreur est survenue. Veuillez réessayer.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="max-w-md w-full text-center">
          <h2 className="text-2xl font-bold text-destructive">Token manquant</h2>
          <p>Le lien est invalide ou a expiré.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="text-center text-3xl font-extrabold text-foreground">
            Approuver la demande
          </h2>
          
          {demandeInfo && (
            <div className="mt-4 bg-blue-50 p-4 rounded-md">
              <h3 className="font-semibold">Informations de la demande:</h3>
              <p><strong>Utilisateur:</strong> {demandeInfo.utilisateur.nom}</p>
              <p><strong>Email:</strong> {demandeInfo.utilisateur.email}</p>
              <p><strong>Date de la demande:</strong> {new Date(demandeInfo.createdAt).toLocaleString('fr-FR')}</p>
            </div>
          )}
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-md">
            {error}
          </div>
        )}

        {message && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-md">
            {message}
          </div>
        )}

        <div className="flex space-x-4">
          <button
            onClick={handleApprove}
            disabled={isLoading}
            className="flex-1 bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:opacity-50"
          >
            {isLoading ? 'Traitement...' : 'Approuver'}
          </button>
          
          <button
            onClick={handleReject}
            disabled={isLoading}
            className="flex-1 bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700 disabled:opacity-50"
          >
            {isLoading ? 'Traitement...' : 'Rejeter'}
          </button>
        </div>

        <div className="text-center">
          <button 
            onClick={() => router.push('/admin')}
            className="text-blue-600 hover:text-blue-800"
          >
            ← Retour au tableau de bord
          </button>
        </div>
      </div>
    </div>
  );
}