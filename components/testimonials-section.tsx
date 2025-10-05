// components/testimonials-section.tsx
'use client'

import { Card, CardContent } from "@/components/ui/card"
import { Star, Quote, ThumbsUp, ThumbsDown, Flag, CheckCircle, Clock } from "lucide-react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { useToast } from "@/hooks/use-toast"

interface Temoignage {
  id: number
  contenu: string
  auteur: string
  entreprise: string
  categorie: string
  note: number
  date: string
  estApprouve?: boolean
  likes?: number
  dislikes?: number
  userLiked?: boolean
  userDisliked?: boolean
  userReported?: boolean
}

export function TestimonialsSection() {
  const [temoignages, setTemoignages] = useState<Temoignage[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    const fetchTemoignages = async () => {
      try {
        setLoading(true)
        setError(null)
        
        console.log('🔄 Chargement des témoignages...')
        
        // Pour le développement, on inclut les témoignages en attente
        const response = await fetch('/api/temoignages?includePending=true')
        
        if (!response.ok) {
          throw new Error(`Erreur ${response.status}: ${response.statusText}`)
        }
        
        const data = await response.json()
        console.log('📦 Données reçues:', data)
        
        if (!data.success) {
          throw new Error(data.error || 'Erreur serveur')
        }
        
        // Ajouter les interactions
        const temoignagesAvecInteractions = data.temoignages.map((temoignage: Temoignage) => ({
          ...temoignage,
          likes: Math.floor(Math.random() * 50),
          dislikes: Math.floor(Math.random() * 10),
          userLiked: false,
          userDisliked: false,
          userReported: false
        }))
        
        console.log('✅ Témoignages chargés:', temoignagesAvecInteractions)
        setTemoignages(temoignagesAvecInteractions)
        
      } catch (error) {
        console.error('❌ Erreur:', error)
        setError(error instanceof Error ? error.message : 'Erreur inconnue')
      } finally {
        setLoading(false)
      }
    }

    fetchTemoignages()
  }, [])

  const handleLike = (temoignageId: number) => {
    setTemoignages(prev => prev.map(t => 
      t.id === temoignageId 
        ? { 
            ...t, 
            likes: t.userLiked ? (t.likes || 0) - 1 : (t.likes || 0) + 1,
            userLiked: !t.userLiked,
            userDisliked: false
          }
        : t
    ))
    toast({ title: "Like ajouté", description: "Merci pour votre feedback" })
  }

  const handleDislike = (temoignageId: number) => {
    setTemoignages(prev => prev.map(t => 
      t.id === temoignageId 
        ? { 
            ...t, 
            dislikes: t.userDisliked ? (t.dislikes || 0) - 1 : (t.dislikes || 0) + 1,
            userDisliked: !t.userDisliked,
            userLiked: false
          }
        : t
    ))
    toast({ title: "Dislike ajouté", description: "Merci pour votre feedback" })
  }

  const handleReport = (temoignageId: number) => {
    setTemoignages(prev => prev.map(t => 
      t.id === temoignageId ? { ...t, userReported: true } : t
    ))
    toast({ title: "Signalement envoyé", description: "Merci pour votre vigilance" })
  }

  // Filtrer pour n'afficher que les témoignages approuvés en production
  const temoignagesApprouves = process.env.NODE_ENV === 'development' 
    ? temoignages 
    : temoignages.filter(t => t.estApprouve)

  if (loading) {
    return (
      <section className="py-16 bg-gradient-to-br from-primary/5 to-accent/5">
        <div className="container mx-auto px-4 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground mt-2">Chargement des témoignages...</p>
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section className="py-16 bg-gradient-to-br from-primary/5 to-accent/5">
        <div className="container mx-auto px-4 text-center">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md mx-auto">
            <p className="text-red-600 mb-2">Erreur lors du chargement</p>
            <p className="text-sm text-red-600 mb-4">{error}</p>
            <Button variant="outline" className="mt-2" onClick={() => window.location.reload()}>
              Réessayer
            </Button>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="py-16 bg-gradient-to-br from-primary/5 to-accent/5">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Témoignages d'entrepreneurs
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Découvrez les expériences authentiques de nos entrepreneurs
          </p>
        </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {temoignagesApprouves.map((temoignage) => (
              <Card key={temoignage.id} className="relative hover:shadow-lg transition-shadow duration-300">
                <CardContent className="p-6">
                  <div className="absolute -top-3 left-6">
                    <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                      <Quote className="w-4 h-4 text-primary-foreground" />
                    </div>
                  </div>

                  

                  <div className="pt-4">
                    <div className="flex items-center mb-3">
                      {[...Array(5)].map((_, i) => (
                        <Star 
                          key={i} 
                          className={`w-4 h-4 ${
                            i < temoignage.note 
                              ? "text-yellow-400 fill-current" 
                              : "text-gray-300"
                          }`} 
                        />
                      ))}
                    </div>

                    <p className="text-muted-foreground mb-4 italic line-clamp-5">
                      " {temoignage.contenu} "
                    </p>

                    <div className="">
                      <div className="flex items-center gap-2 ">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="text-xs">
                            {temoignage.auteur.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="mt-5">
                          <p className="font-medium text-sm">{temoignage.auteur}</p>
                          <div className="flex gap-2 mt-2">
                            <p className="text-xs text-muted-foreground">{temoignage.entreprise}</p>
                            <Badge variant="secondary" className="text-xs">{temoignage.categorie}</Badge>
                          </div>
                        </div>
                      </div>
                      
                    </div>

                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

        <div className="text-center mt-12">
          <Button variant="outline" size="lg">
            Voir plus de témoignages
          </Button>
        </div>
      </div>
    </section>
  )
}