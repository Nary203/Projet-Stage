// components/simple-signalement-modal.tsx
'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

interface SimpleSignalementModalProps {
  children: React.ReactNode;
  avisId: number;
  onSignalementSubmit: (avisId: number, raison: string) => Promise<void>;
}

export function SimpleSignalementModal({ 
  children, 
  avisId, 
  onSignalementSubmit 
}: SimpleSignalementModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [raison, setRaison] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async () => {
    if (!raison.trim()) {
      toast({
        title: "Erreur",
        description: "Veuillez saisir une raison pour votre signalement.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      console.log('🔄 Envoi du signalement...', { avisId, raison });
      await onSignalementSubmit(avisId, raison);
      setRaison('');
      setIsOpen(false);
      toast({
        title: "✅ Signalement envoyé",
        description: `Votre signalement a été pris en compte: "${raison}"`,
      });
    } catch (error: any) {
      console.error('❌ Erreur détaillée:', error);
      toast({
        title: "Erreur",
        description: error.message || "Une erreur est survenue lors du signalement.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (!open) {
      setRaison(''); // Réinitialiser le formulaire quand le modal se ferme
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Signaler cet avis</DialogTitle>
          <DialogDescription>
            Veuillez expliquer pourquoi vous signalez cet avis. Votre signalement sera examiné par notre équipe.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <Textarea
            placeholder="Ex: Contenu inapproprié, information erronée, spam, publicité..."
            value={raison}
            onChange={(e) => setRaison(e.target.value)}
            rows={4}
            disabled={isSubmitting}
            className="resize-none"
          />
          
          <div className="flex justify-end space-x-2">
            <Button 
              variant="outline" 
              onClick={() => setIsOpen(false)}
              disabled={isSubmitting}
            >
              Annuler
            </Button>
            <Button 
              onClick={handleSubmit}
              disabled={isSubmitting || !raison.trim()}
            >
              {isSubmitting ? "Envoi en cours..." : "Signaler"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}