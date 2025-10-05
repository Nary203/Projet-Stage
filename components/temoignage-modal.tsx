// components/temoignage-modal.tsx
'use client'

import { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import { StarRatingInput } from "@/components/star-rating-input"
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle,
} from "@/components/ui/dialog"
import { X, Edit, Building } from "lucide-react"
import { useEntreprises } from '@/app/context/EntrepriseContext'
import Swal from 'sweetalert2'

interface TemoignageModalProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
}

export function TemoignageModal({ isOpen, onOpenChange }: TemoignageModalProps) {
  const [contenu, setContenu] = useState('')
  const [auteur, setAuteur] = useState('')
  const [note, setNote] = useState(5)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { toast } = useToast()
  const { entreprises } = useEntreprises()

  // Trouver l'entreprise de l'utilisateur connecté
  const userEntreprise = entreprises.length > 0 ? entreprises[0] : null

  // Pré-remplir les champs avec les données utilisateur
  useEffect(() => {
    if (isOpen) {
      const userData = localStorage.getItem('userData')
      if (userData) {
        try {
          const user = JSON.parse(userData)
          if (user.nom && !auteur) {
            setAuteur(user.nom)
          }
        } catch (error) {
          console.error('Erreur parsing user data:', error)
        }
      }
    }
  }, [isOpen, auteur])

  const showErrorAlert = (title: string, text: string) => {
    Swal.fire({
      icon: 'error',
      title,
      text,
      confirmButtonText: 'OK',
      confirmButtonColor: '#ef4444',
      background: '#fef2f2',
      iconColor: '#dc2626'
    })
  }

  const showSuccessAlert = (title: string, text: string) => {
    Swal.fire({
      icon: 'success',
      title,
      text,
      confirmButtonText: 'Super !',
      confirmButtonColor: '#10b981',
      background: '#f0fdf4',
      iconColor: '#059669',
      timer: 3000,
      timerProgressBar: true
    })
  }

  const showLoadingAlert = () => {
    Swal.fire({
      title: 'Soumission en cours...',
      text: 'Veuillez patienter',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading()
      }
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validation
    if (!contenu.trim()) {
      showErrorAlert("Contenu requis", "Veuillez rédiger votre témoignage.")
      return
    }

    if (!auteur.trim()) {
      showErrorAlert("Nom requis", "Veuillez indiquer votre nom.")
      return
    }

    if (contenu.trim().length < 10) {
      showErrorAlert("Témoignage trop court", "Votre témoignage doit contenir au moins 10 caractères.")
      return
    }

    setIsSubmitting(true)
    showLoadingAlert()

    try {
      // Récupérer l'utilisateur connecté
      const userData = localStorage.getItem('userData')
      let utilisateurId = null
      
      if (userData) {
        try {
          const user = JSON.parse(userData)
          utilisateurId = user.id
        } catch (error) {
          console.error('Erreur parsing user data:', error)
        }
      }

      const temoignageData = {
        contenu: contenu.trim(),
        auteur: auteur.trim(),
        entreprise: userEntreprise?.nom || "Mon entreprise",
        categorie: userEntreprise?.categorie || "Général",
        note: parseInt(note.toString()),
        utilisateurId: utilisateurId ? parseInt(utilisateurId) : null
      }

      console.log('Données envoyées:', temoignageData)

      const response = await fetch('/api/temoignages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(temoignageData),
      })

      const responseData = await response.json()

      if (response.ok) {
        Swal.close()
        showSuccessAlert(
          "🎉 Témoignage soumis !", 
          "Votre témoignage a été envoyé et sera publié après approbation."
        )
        
        // Réinitialiser le formulaire
        setContenu('')
        setAuteur('')
        setNote(5)
        
        // Fermer le modal après succès
        onOpenChange(false)
      } else {
        throw new Error(responseData.error || `Erreur ${response.status}: ${response.statusText}`)
      }
    } catch (error) {
      console.error('Erreur soumission témoignage:', error)
      Swal.close()
      showErrorAlert(
        "Erreur de soumission", 
        error instanceof Error ? error.message : "Une erreur est survenue lors de la soumission."
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleClose = () => {
    // Demander confirmation si des données sont saisies
    if (contenu.trim() || auteur.trim() || note !== 5) {
      Swal.fire({
        title: 'Annuler la saisie ?',
        text: 'Les données saisies seront perdues.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Oui, annuler',
        cancelButtonText: 'Continuer la saisie',
        confirmButtonColor: '#ef4444',
        cancelButtonColor: '#6b7280',
        background: '#fffbeb',
        iconColor: '#f59e0b'
      }).then((result) => {
        if (result.isConfirmed) {
          // Réinitialiser le formulaire à la fermeture
          setContenu('')
          setAuteur('')
          setNote(5)
          onOpenChange(false)
        }
      })
    } else {
      // Fermer directement si aucun changement
      setContenu('')
      setAuteur('')
      setNote(5)
      onOpenChange(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md md:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-xl flex items-center gap-2">
                <Edit className="w-5 h-5" />
                Partager votre expérience
              </DialogTitle>
              <DialogDescription>
                Votre témoignage inspire d'autres entrepreneurs malgaches
              </DialogDescription>
            </div>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={handleClose}
              className="h-8 w-8"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 py-4">
          {/* Informations de l'entreprise (affichage seulement) */}
          {userEntreprise && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-medium text-blue-900 mb-2 flex items-center gap-2">
                <Building className="w-4 h-4" />
                Votre entreprise
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-blue-800">
                <div>
                  <span className="font-medium">Nom :</span> {userEntreprise.nom}
                </div>
                <div>
                  <span className="font-medium">Catégorie :</span> {userEntreprise.categorie}
                </div>
                {userEntreprise.ville && (
                  <div>
                    <span className="font-medium">Ville :</span> {userEntreprise.ville}
                  </div>
                )}
              </div>
              <p className="text-xs text-blue-600 mt-2">
                Ces informations seront automatiquement associées à votre témoignage
              </p>
            </div>
          )}

          {/* Note */}
          <div className="space-y-3">
            <label className="block text-sm font-medium">Votre note globale *</label>
            <div className="flex items-center gap-4">
              <StarRatingInput value={note} onChange={setNote} />
              <span className="text-2xl font-bold text-primary">{note}/5</span>
            </div>
          </div>

          {/* Contenu */}
          <div className="space-y-3">
            <label htmlFor="contenu" className="block text-sm font-medium">
              Votre témoignage *
            </label>
            <Textarea
              id="contenu"
              placeholder="Décrivez comment MadaReviews a transformé votre entreprise... 
Parlez de votre expérience, des résultats obtenus, des fonctionnalités que vous appréciez..."
              value={contenu}
              onChange={(e) => setContenu(e.target.value)}
              required
              rows={5}
              className="resize-none"
              maxLength={500}
            />
            <p className="text-xs text-muted-foreground">
              {contenu.length}/500 caractères (minimum 10)
            </p>
          </div>

          {/* Auteur */}
          <div className="space-y-3">
            <label htmlFor="auteur" className="block text-sm font-medium">
              Votre nom *
            </label>
            <Input
              id="auteur"
              placeholder="Votre nom"
              value={auteur}
              onChange={(e) => setAuteur(e.target.value)}
              required
            />
          </div>

          {/* Conseils */}
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <h4 className="font-medium text-green-900 mb-2">💡 Conseils pour un bon témoignage :</h4>
            <ul className="text-sm text-green-800 space-y-1">
              <li>• Soyez authentique et spécifique</li>
              <li>• Partagez des résultats concrets</li>
              <li>• Mentionnez les fonctionnalités les plus utiles</li>
              <li>• Votre témoignage sera vérifié avant publication</li>
            </ul>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <Button 
              type="button" 
              variant="outline" 
              onClick={handleClose}
              className="flex-1"
              disabled={isSubmitting}
            >
              Annuler
            </Button>
            <Button 
              type="submit" 
              disabled={isSubmitting || contenu.length < 10 || !auteur.trim()}
              className="flex-1"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
                  Soumission...
                </>
              ) : (
                'Soumettre mon témoignage'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}