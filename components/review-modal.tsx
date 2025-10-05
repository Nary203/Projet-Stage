// components/review-modal.tsx
'use client';

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { StarRatingInput } from "@/components/star-rating-input";
import { reviewFormSchema, type ReviewFormValues } from "@/lib/validations/review";
import { useToast } from "@/hooks/use-toast";

interface ReviewModalProps {
  businessId: number; // Ajoutez cette prop
  businessName: string; // Ajoutez cette prop pour afficher le nom
  onReviewSubmitted: () => void;
}

export function ReviewModal({ businessId, businessName, onReviewSubmitted }: ReviewModalProps) {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const form = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewFormSchema),
    defaultValues: {
      entrepriseId: businessId, // Utilisez la prop businessId
      note: 0,
      commentaire: "",
      auteur: "",
    },
  });

  async function onSubmit(values: ReviewFormValues) {
    setIsSubmitting(true);
    try {
      console.log('Submitting review:', values);
      
      const response = await fetch("/api/avis", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(values),
      });

      if (response.ok) {
        toast({
          title: "Avis soumis!",
          description: "Merci pour votre feedback. Votre avis a été ajouté.",
        });
        form.reset();
        setOpen(false);
        onReviewSubmitted();
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || "Une erreur est survenue");
      }
    } catch (error) {
      console.error('Error submitting review:', error);
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : "Une erreur est survenue",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>Laisser un avis</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Écrire un avis pour {businessName}</DialogTitle>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Champ caché pour l'ID de l'entreprise */}
            <input type="hidden" {...form.register('entrepriseId')} />

            <FormField
              control={form.control}
              name="note"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Votre note</FormLabel>
                  <FormControl>
                    <StarRatingInput 
                      value={field.value} 
                      onChange={field.onChange} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="commentaire"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Votre avis</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Décrivez votre expérience..."
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Décrivez votre expérience en détail. Qu'avez-vous aimé ou non?
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="auteur"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Votre nom</FormLabel>
                  <FormControl>
                    <Input placeholder="Votre nom" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Envoi en cours..." : "Soumettre l'avis"}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}