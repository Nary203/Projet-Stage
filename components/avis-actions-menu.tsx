// components/avis-actions-menu.tsx (corrigé)
'use client';

import { useState } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, Flag, MessageSquare } from 'lucide-react';
import { SimpleSignalementModal} from '@/components/simple-signalement-modal';
import { ReponseModal } from '@/components/reponse-modal';
import { useToast } from '@/hooks/use-toast';

interface AvisActionsMenuProps {
  avisId: number;
  utilisateurId: number;
  onSignalement: () => void;
  onReponse: () => void;
}

export function AvisActionsMenu({ 
  avisId, 
  utilisateurId, 
  onSignalement, 
  onReponse 
}: AvisActionsMenuProps) {
  const [showSignalementModal, setShowSignalementModal] = useState(false);
  const [showReponseModal, setShowReponseModal] = useState(false);
  const { toast } = useToast();

  const handleSignalement = async (raison: string) => {
    try {
      // CORRECTION : ajouter un "s" à signalement
      const response = await fetch(`/api/avis/${avisId}/signalements`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ raison, utilisateurId }),
      });

      if (response.ok) {
        toast({
          title: 'Signalement envoyé',
          description: 'Votre signalement a été pris en compte.',
        });
        onSignalement();
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors du signalement');
      }
    } catch (error) {
      toast({
        title: 'Erreur',
        description: 'Une erreur est survenue lors du signalement.',
        variant: 'destructive',
      });
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Ouvrir le menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => setShowReponseModal(true)}>
            <MessageSquare className="mr-2 h-4 w-4" />
            Répondre
          </DropdownMenuItem>
          <DropdownMenuItem 
            onClick={() => setShowSignalementModal(true)}
            className="text-red-600"
          >
            <Flag className="mr-2 h-4 w-4" />
            Signaler
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <SimpleSignalementModal
        open={showSignalementModal}
        onOpenChange={setShowSignalementModal}
        onSubmit={handleSignalement}
      />

      <ReponseModal
        open={showReponseModal}
        onOpenChange={setShowReponseModal}
        avisId={avisId}
        utilisateurId={utilisateurId}
        onReponseSubmit={onReponse}
      />
    </>
  );
}