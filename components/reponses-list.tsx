// components/reponses-list.tsx
'use client';

import { useState, useEffect } from 'react';

interface Reponse {
  id: number;
  contenu: string;
  dateCreation: string;
  auteur: string; // Utilisez auteur au lieu de utilisateur.nom
  estAdmin: boolean;
}

interface ReponsesListProps {
  avisId: number;
}

export function ReponsesList({ avisId }: ReponsesListProps) {
  const [reponses, setReponses] = useState<Reponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReponses = async () => {
      try {
        const response = await fetch(`/api/avis/${avisId}/reponses`);
        if (response.ok) {
          const data = await response.json();
          setReponses(data.reponses || []);
        }
      } catch (error) {
        console.error('Erreur lors du chargement des réponses:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchReponses();
  }, [avisId]);

  if (loading) return <div className="text-sm text-muted-foreground">Chargement des réponses...</div>;
  if (reponses.length === 0) return null;

  return (
    <div className="ml-10 border-t">
      <div className="space-y-3">
        {reponses.map((reponse) => ( 
          <div key={reponse.id} className="p-3 rounded-lg">
            <div className="flex justify-between items-start mb-1">
              <h4 className="font-medium mb-2"><span className="font-medium">{reponse.auteur}</span>:</h4>
            </div>
            <p className="text-sm">" {reponse.contenu} "</p>
          </div>
        ))}
      </div>
    </div>
  );
}