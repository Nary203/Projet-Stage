// components/simple-reponse-modal.tsx
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { z } from 'zod';

// Schéma de validation
const reponseFormSchema = z.object({
  contenu: z.string().min(1, "La réponse est requise").max(1000, "La réponse ne peut pas dépasser 1000 caractères"),
  utilisateurId: z.number(),
  estAdmin: z.boolean().default(false),
  avisId: z.number(),
});

type ReponseFormValues = z.infer<typeof reponseFormSchema>;

interface SimpleReponseModalProps {
  children: React.ReactNode;
  avisId: number;
  onReponseSubmit: (avisId: number, contenu: string) => Promise<void>;
  user: any;
}

export function SimpleReponseModal({ children, avisId, onReponseSubmit, user }: SimpleReponseModalProps) {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const form = useForm<ReponseFormValues>({
    resolver: zodResolver(reponseFormSchema),
    defaultValues: {
      contenu: "",
      utilisateurId: user?.id || 0,
      estAdmin: user?.role === 'ADMIN' || false,
      avisId: avisId,
    },
  });

  // Mettre à jour les valeurs par défaut quand user change
  if (user && form.getValues('utilisateurId') !== user.id) {
    form.setValue('utilisateurId', user.id);
    form.setValue('estAdmin', user.role === 'ADMIN');
  }

  const handleOpenChange = (isOpen: boolean) => {
    if (!isSubmitting) {
      // Vérifier si l'utilisateur est connecté avant d'ouvrir le modal
      if (isOpen && !user) {
        toast({
          title: "Connexion requise",
          description: "Veuillez vous connecter pour répondre.",
          variant: "destructive",
        });
        return;
      }
      setOpen(isOpen);
    }
  };

  async function onSubmit(values: ReponseFormValues) {
    setIsSubmitting(true);
    try {
      console.log('Submitting response:', values);
      
      await onReponseSubmit(values.avisId, values.contenu);
      
      form.reset();
      setOpen(false);
      
      toast({
        title: "Réponse envoyée!",
        description: "Votre réponse a été publiée avec succès.",
      });
    } catch (error) {
      console.error('Error submitting response:', error);
      // L'erreur est déjà gérée dans onReponseSubmit
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Répondre à cet avis</DialogTitle>
          <DialogDescription>
            Partagez votre réponse ou votre expérience.
          </DialogDescription>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Champs cachés */}
            <input type="hidden" {...form.register('utilisateurId')} />
            <input type="hidden" {...form.register('estAdmin')} />
            <input type="hidden" {...form.register('avisId')} />

            <FormField
              control={form.control}
              name="contenu"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Votre réponse</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Écrivez votre réponse ici..."
                      {...field}
                      rows={4}
                      disabled={isSubmitting}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="flex justify-end space-x-2">
              <Button 
                variant="outline" 
                onClick={() => setOpen(false)}
                disabled={isSubmitting}
                type="button"
              >
                Annuler
              </Button>
              <Button 
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <span className="animate-spin mr-2">⏳</span>
                    Publication...
                  </>
                ) : "Publier"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}