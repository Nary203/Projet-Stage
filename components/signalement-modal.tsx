// components/signalement-modal.tsx (version un seul champ)
'use client';

import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle 
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

interface SignalementModalProps {
  avisId: number;
  auteurAvis: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSignalementSubmitted: () => void;
}

export function SignalementModal({ 
  avisId, 
  auteurAvis, 
  open, 
  onOpenChange, 
  onSignalementSubmitted 
}: SignalementModalProps) {
  const [raison, setRaison] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async () => {
    if (!raison.trim()) {
      toast({
        title: "Erreur",
        description: "Veuillez saisir la raison du signalement",
        variant: "destructive"
      });
      return;
    }

    if (raison.trim().length < 10) {
      toast({
        title: "Raison trop courte",
        description: "Veuillez fournir une raison plus détaillée (au moins 10 caractères)",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const utilisateurId = 1; // À remplacer par l'ID de l'utilisateur connecté

      const response = await fetch(`/api/avis/${avisId}/signalement`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          utilisateurId: utilisateurId,
          raison: raison.trim()
        })
      });

      const data = await response.json();

      if (response.ok) {
        toast({
          title: "Signalement envoyé",
          description: "Merci pour votre vigilance. Notre équipe va examiner ce contenu."
        });
        onSignalementSubmitted();
        onOpenChange(false);
        resetForm();
      } else {
        throw new Error(data.error || `Erreur ${response.status}`);
      }
    } catch (error) {
      console.error('Erreur signalement:', error);
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : "Impossible d'envoyer le signalement",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setRaison('');
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      resetForm();
    }
    onOpenChange(newOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">Signaler cet avis</DialogTitle>
          <DialogDescription className="text-base">
            Vous signalez l'avis de <strong>{auteurAvis}</strong>
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          {/* Champ texte unique */}
          <div className="grid gap-3">
            <div className="flex justify-between items-center">
              <Label htmlFor="raison" className="text-base font-medium">
                Raison du signalement *
              </Label>
              <span className={`text-sm ${raison.length < 10 ? 'text-red-500' : 'text-green-600'}`}>
                {raison.length}/10 caractères
              </span>
            </div>
            
            <Input
              id="raison"
              type="text"
              placeholder="Décrivez pourquoi vous signalez cet avis..."
              value={raison}
              onChange={(e) => setRaison(e.target.value)}
              className="text-base h-12"
            />
          </div>

          <div className="p-3 bg-amber-50 rounded-lg border border-amber-200">
            <p className="text-sm text-amber-800">
              <strong>Important :</strong> Les signalements sont traités sous 24-48h. 
              Merci de fournir une description claire.
            </p>
          </div>
        </div>

        <DialogFooter className="flex flex-col sm:flex-row gap-2">
          <Button 
            variant="outline" 
            onClick={() => handleOpenChange(false)}
            disabled={isSubmitting}
            className="w-full sm:w-auto"
          >
            Annuler
          </Button>
          <Button 
            onClick={handleSubmit}
            disabled={!raison.trim() || raison.trim().length < 10 || isSubmitting}
            className="w-full sm:w-auto bg-red-600 hover:bg-red-700"
          >
            {isSubmitting ? "Envoi..." : "Envoyer le signalement"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}