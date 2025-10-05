// components/reponse-modal.tsx
'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';

interface ReponseModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (contenu: string, auteur: string) => Promise<void>;
  isLoading?: boolean;
}

export function ReponseModal({ open, onOpenChange, onSubmit, isLoading = false }: ReponseModalProps) {
  const [contenu, setContenu] = useState('');
  const [auteur, setAuteur] = useState('');

  const handleSubmit = async () => {
    if (contenu.trim() && auteur.trim()) {
      try {
        await onSubmit(contenu, auteur);
        setContenu('');
        setAuteur('');
        onOpenChange(false);
      } catch (error) {
        console.error('Erreur lors de l\'envoi de la réponse:', error);
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Répondre à cet avis</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <Input
            placeholder="Votre nom"
            value={auteur}
            onChange={(e) => setAuteur(e.target.value)}
            disabled={isLoading}
          />
          <Textarea
            placeholder="Votre réponse..."
            value={contenu}
            onChange={(e) => setContenu(e.target.value)}
            rows={4}
            disabled={isLoading}
          />
          <div className="flex justify-end space-x-2">
            <Button 
              variant="outline" 
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              Annuler
            </Button>
            <Button 
              onClick={handleSubmit}
              disabled={isLoading || !contenu.trim() || !auteur.trim()}
            >
              {isLoading ? 'Envoi...' : 'Publier'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}