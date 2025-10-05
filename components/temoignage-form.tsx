// components/temoignage-form.tsx
'use client'

import { useState } from 'react'
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import { StarRatingInput } from "@/components/star-rating-input"

export function TemoignageForm() {
  const [note, setNote] = useState(5)
  const [commentaire, setCommentaire] = useState('')
  const [auteur, setAuteur] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const response = await fetch('/api/avis', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          note,
          commentaire,
          auteur,
          entrepriseId: 1, // ID d'une entreprise générale pour les témoignages
          utilisateurId: 1 // ID d'un utilisateur général pour les témoignages
        }),
      })

      if (response.ok) {
        toast({
          title: "Merci pour votre témoignage !",
          description: "Votre expérience inspire d'autres entrepreneurs.",
        })
        setNote(5)
        setCommentaire('')
        setAuteur('')
      } else {
        throw new Error('Erreur lors de la soumission')
      }
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de la soumission.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-6 bg-muted rounded-lg">
      <h3 className="text-lg font-semibold">Partagez votre expérience</h3>
      
      <div>
        <label className="block text-sm font-medium mb-2">Votre note</label>
        <StarRatingInput value={note} onChange={setNote} />
      </div>

      <Textarea
        placeholder="Décrivez comment MadaReviews a aidé votre entreprise..."
        value={commentaire}
        onChange={(e) => setCommentaire(e.target.value)}
        required
        rows={4}
      />
      
      <Input
        placeholder="Votre nom"
        value={auteur}
        onChange={(e) => setAuteur(e.target.value)}
        required
      />
      
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Envoi en cours...' : 'Partager mon expérience'}
      </Button>
    </form>
  )
}