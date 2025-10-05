// app/context/EntrepriseContext.tsx
'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';

interface Entreprise {
  id: number;
  nom: string;
  categorie: string;
  description?: string;
  adresse?: string;
  siteWeb?: string;
  telephone?: string;
  ville?: string;
  utilisateurId: number;
}

interface EntrepriseContextType {
  entreprises: Entreprise[];
  loading: boolean;
  refreshEntreprises: () => void;
}

const EntrepriseContext = createContext<EntrepriseContextType | undefined>(undefined);

export function EntrepriseProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [entreprises, setEntreprises] = useState<Entreprise[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchEntreprises = async () => {
    if (!user) {
      setEntreprises([]);
      setLoading(false);
      return;
    }
    
    try {
      setLoading(true);
      const response = await fetch(`/api/entreprises/user/${user.id}`);
      
      if (response.ok) {
        const data = await response.json();
        setEntreprises(data.entreprises || []);
      } else {
        console.error('Erreur lors du chargement des entreprises');
        setEntreprises([]);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des entreprises:', error);
      setEntreprises([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEntreprises();
  }, [user]);

  const refreshEntreprises = () => {
    fetchEntreprises();
  };

  const value: EntrepriseContextType = {
    entreprises,
    loading,
    refreshEntreprises
  };

  return (
    <EntrepriseContext.Provider value={value}>
      {children}
    </EntrepriseContext.Provider>
  );
}

export function useEntreprises() {
  const context = useContext(EntrepriseContext);
  
  if (context === undefined) {
    throw new Error('useEntreprises must be used within an EntrepriseProvider');
  }
  
  return context;
}