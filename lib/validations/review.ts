// lib/validations/review.ts
import { z } from "zod"

export const reviewFormSchema = z.object({
  entrepriseId: z.number().min(1, "ID entreprise requis"),
  note: z.number().min(1, "La note est requise").max(5, "La note ne peut pas dépasser 5"),
  commentaire: z.string().min(10, "Le commentaire doit contenir au moins 10 caractères").max(1000, "Le commentaire est trop long"),
  auteur: z.string().min(2, "Le nom doit contenir au moins 2 caractères").max(50, "Le nom est trop long"),
  utilisateurId: z.number().optional(),
})

export type ReviewFormValues = z.infer<typeof reviewFormSchema>