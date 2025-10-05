"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Star, MapPin, Clock, Users, Image as ImageIcon } from "lucide-react"
import { useState, useEffect } from "react"
import Link from 'next/link'
import Image from 'next/image'

interface Business {
  id: number
  nom: string
  categorie: string
  ville: string
  rating: number
  reviewCount: number
  image: string
  description: string
  isOpen: boolean
}

export function FeaturedListings() {
  const [featuredBusinesses, setFeaturedBusinesses] = useState<Business[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [visibleCount, setVisibleCount] = useState(3)

  const isBase64Image = (str: string) => {
    return str && str.startsWith('data:image/')
  }

  const getImageSrc = (image: string) => {
    if (!image) return null
    if (isBase64Image(image)) {
      return image
    }
    return image
  }

  // Fonction pour calculer le rating à partir des avis
  const calculateRating = (entreprise: any): number => {
    if (!entreprise.avis || entreprise.avis.length === 0) return 0
    
    const total = entreprise.avis.reduce((sum: number, avis: any) => {
      return sum + (avis.note || 0)
    }, 0)
    
    return parseFloat((total / entreprise.avis.length).toFixed(1))
  }

  const fetchFeaturedBusinesses = async () => {
    try {
      setLoading(true)
      
      // D'abord, récupérer la liste de toutes les entreprises
      const listResponse = await fetch('/api/entreprises')
      
      if (!listResponse.ok) {
        throw new Error('Erreur lors de la récupération de la liste des entreprises')
      }
      
      const listData = await listResponse.json()
      // FILTRER : ne garder que les entreprises actives (isOpen: true)
      const entreprisesActives = (listData.entreprises || [])
        .filter((entreprise: any) => entreprise.isOpen === true)
      
      // Prendre les 6 premières entreprises actives (ou moins) comme "featured"
      const featuredIds = entreprisesActives.slice(0, 6).map((entreprise: any) => entreprise.id)
      
      // Récupérer les détails complets de chaque entreprise individuellement
      const entreprisesDetails = await Promise.all(
        featuredIds.map(async (id: number) => {
          try {
            const response = await fetch(`/api/entreprises/${id}`)
            if (!response.ok) {
              console.error(`Erreur pour l'entreprise ${id}:`, response.status)
              return null
            }
            const data = await response.json()
            return data.entreprise
          } catch (err) {
            console.error(`Erreur lors de la récupération de l'entreprise ${id}:`, err)
            return null
          }
        })
      )
      
      // Filtrer les entreprises valides et les transformer en format Business
      const validBusinesses = entreprisesDetails
        .filter(entreprise => entreprise !== null && entreprise.isOpen === true)
        .map(entreprise => ({
          id: entreprise.id,
          nom: entreprise.nom,
          categorie: entreprise.categorie || 'Non spécifié',
          ville: entreprise.ville || 'Non spécifié',
          rating: calculateRating(entreprise),
          reviewCount: entreprise.avis?.length || 0,
          image: entreprise.image || '',
          description: entreprise.description || 'Aucune description disponible.',
          isOpen: entreprise.isOpen
        }))
        .sort((a, b) => b.rating - a.rating) // Trier par rating décroissant
      
      setFeaturedBusinesses(validBusinesses)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue')
      console.error('Erreur:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchFeaturedBusinesses()
  }, [])

  const handleShowMore = () => {
    // Augmente le nombre d'entreprises visibles de 3
    setVisibleCount(prev => prev + 3)
  }

  const handleShowLess = () => {
    // Réduit à 3 entreprises visibles
    setVisibleCount(3)
  }

  // Prendre seulement le nombre d'entreprises visibles
  const visibleBusinesses = featuredBusinesses.slice(0, visibleCount)
  const hasMore = visibleCount < featuredBusinesses.length
  const hasLess = visibleCount > 3

  if (loading) {
    return (
      <section className="py-16 bg-muted/30">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center">
            <div className="flex justify-center items-center space-x-2">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
              <p className="text-muted-foreground">Chargement des services recommandés...</p>
            </div>
          </div>
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section className="py-16 bg-muted/30">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-red-100 mb-4">
              <span className="text-2xl">⚠️</span>
            </div>
            <p className="text-red-500 mb-4">Erreur: {error}</p>
            <Button onClick={fetchFeaturedBusinesses} className="mt-4">
              Réessayer
            </Button>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="py-16 bg-muted/30">
      <div className="max-w-6xl mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-foreground mb-4">Services Recommandés</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Découvrez les entreprises actives les mieux notées par notre communauté
          </p>
        </div>

        {featuredBusinesses.length === 0 ? (
          <div className="text-center py-12">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
              <Users className="w-8 h-8 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground">Aucun service actif recommandé pour le moment.</p>
          </div>
        ) : (
          <>
            {/* Affichage des entreprises visibles */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {visibleBusinesses.map((business) => {
                const imageSrc = getImageSrc(business.image)
                
                return (
                  <Link key={business.id} href={`/entreprises/${business.id}`}>
                    <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer h-full flex flex-col">
                      <div className="relative">
                        <div className="w-full h-48 relative overflow-hidden bg-gray-100">
                          {imageSrc ? (
                            <Image
                              src={imageSrc}
                              alt={business.nom}
                              fill
                              className="object-cover"
                              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                              onError={(e) => {
                                console.error('Erreur de chargement de l\'image:', business.nom)
                                const target = e.target as HTMLImageElement
                                target.style.display = 'none'
                                const parent = target.parentElement
                                if (parent) {
                                  const fallback = document.createElement('div')
                                  fallback.className = 'w-full h-full flex items-center justify-center'
                                  fallback.innerHTML = '<svg class="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>'
                                  parent.appendChild(fallback)
                                }
                              }}
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <ImageIcon className="w-12 h-12 text-gray-400" />
                            </div>
                          )}
                          <Badge variant="default" className="absolute top-2 right-2 bg-green-500">
                            <Clock className="h-3 w-3 mr-1" />
                            Ouvert
                          </Badge>
                        </div>
                      </div>

                      <CardHeader className="pb-2">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="font-semibold text-lg">{business.nom}</h3>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                              <MapPin className="h-3 w-3" />
                              {business.ville || 'Non spécifié'}
                              <Badge variant="secondary" className="text-xs">
                                {business.categorie}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </CardHeader>

                      <CardContent className="pt-0 flex-1">
                        <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                          {business.description || 'Aucune description disponible.'}
                        </p>
                        <div className="flex items-center gap-2 mt-auto">
                          <div className="flex items-center">
                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                            <span className="ml-1 font-medium">{business.rating}</span>
                          </div>
                          <span className="text-sm text-muted-foreground">
                            ({business.reviewCount} avis)
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                )
              })}
            </div>

            {/* Boutons de contrôle */}
            <div className="flex flex-col items-center justify-center mt-12 space-y-4">
              {/* Boutons d'action */}
              <div className="flex gap-4">
                {/* Bouton "Voir plus" */}
                {hasMore && (
                  <Button 
                    onClick={handleShowMore} 
                    variant="default" 
                    size="lg"
                  >
                    Voir de plus
                  </Button>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  )
}