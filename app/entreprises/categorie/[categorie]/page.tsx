// app/entreprises/categorie/[categorie]/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Star, MapPin, Filter, ArrowLeft, Search, Loader, Eye, Image as ImageIcon } from "lucide-react";
import Image from 'next/image';
import Link from 'next/link';

interface Entreprise {
  id: number;
  nom: string;
  categorie: string;
  description: string;
  adresse: string;
  ville: string;
  rating: number;
  reviewCount: number;
  image: string;
  isOpen: boolean;
  telephone?: string;
  email?: string;
  siteWeb?: string;
}

// Fonction pour déterminer si l'image est base64
const isBase64Image = (str: string) => {
  return str && str.startsWith('data:image/');
}

// Fonction pour calculer le rating à partir des avis
const calculateRating = (entreprise: any): number => {
  if (!entreprise.avis || entreprise.avis.length === 0) return 0
  
  const total = entreprise.avis.reduce((sum: number, avis: any) => {
    return sum + (avis.note || 0)
  }, 0)
  
  return parseFloat((total / entreprise.avis.length).toFixed(1))
}

export default function CategoriePage() {
  const params = useParams();
  const router = useRouter();
  const categorie = decodeURIComponent(params.categorie as string);
  
  const [entreprises, setEntreprises] = useState<Entreprise[]>([]);
  const [filteredEntreprises, setFilteredEntreprises] = useState<Entreprise[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isPageLoaded, setIsPageLoaded] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'rating' | 'reviewCount' | 'nom'>('rating');

  useEffect(() => {
    setIsPageLoaded(true);
    fetchEntreprises();
  }, [categorie]);

  useEffect(() => {
    filterAndSortEntreprises();
  }, [searchTerm, sortBy, entreprises]);

  const fetchEntreprises = async () => {
    try {
      setIsLoading(true);
      
      // D'abord, récupérer toutes les entreprises
      const response = await fetch('/api/entreprises');
      
      if (!response.ok) {
        throw new Error('Erreur lors de la récupération des entreprises');
      }
      
      const data = await response.json();
      const toutesEntreprises = data.entreprises || [];
      
      // Filtrer par catégorie
      const entreprisesFiltrees = toutesEntreprises
        .filter((entreprise: any) => 
          entreprise.categorie?.toLowerCase() === categorie.toLowerCase()
        );
      
      // Récupérer les détails complets de chaque entreprise
      const entreprisesAvecDetails = await Promise.all(
        entreprisesFiltrees.map(async (entreprise: any) => {
          try {
            const detailResponse = await fetch(`/api/entreprises/${entreprise.id}`);
            if (!detailResponse.ok) return null;
            
            const detailData = await detailResponse.json();
            return detailData.entreprise;
          } catch (err) {
            console.error(`Erreur pour l'entreprise ${entreprise.id}:`, err);
            return null;
          }
        })
      );
      
      // Transformer les données en format Entreprise
      const entreprisesFormatees = entreprisesAvecDetails
        .filter(entreprise => entreprise !== null)
        .map(entreprise => ({
          id: entreprise.id,
          nom: entreprise.nom,
          categorie: entreprise.categorie || 'Non spécifié',
          description: entreprise.description || 'Aucune description disponible.',
          adresse: entreprise.adresse || '',
          ville: entreprise.ville || 'Non spécifié',
          rating: calculateRating(entreprise),
          reviewCount: entreprise.avis?.length || 0,
          image: entreprise.image || '',
          isOpen: true, // Vous pouvez adapter cette logique selon vos besoins
          telephone: entreprise.telephone || '',
          email: entreprise.email || '',
          siteWeb: entreprise.siteWeb || ''
        }));
      
      setEntreprises(entreprisesFormatees);
      
      setTimeout(() => {
        setIsLoading(false);
      }, 500);
    } catch (error) {
      console.error('Erreur:', error);
      setIsLoading(false);
    }
  };

  const filterAndSortEntreprises = () => {
    let filtered = entreprises.filter(entreprise =>
      entreprise.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entreprise.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entreprise.ville.toLowerCase().includes(searchTerm.toLowerCase())
    );

    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'rating':
          return b.rating - a.rating;
        case 'reviewCount':
          return b.reviewCount - a.reviewCount;
        case 'nom':
          return a.nom.localeCompare(b.nom);
        default:
          return 0;
      }
    });

    setFilteredEntreprises(filtered);
  };

  const getImageSrc = (image: string) => {
    if (!image) return null;
    if (isBase64Image(image)) {
      return image;
    }
    return image;
  };

  const renderStars = (rating: number, reviewCount: number) => {
    const stars = [];
    const maxStars = 5;
    const normalizedRating = Math.min(Math.max(rating, 0), maxStars);
    
    for (let i = 1; i <= maxStars; i++) {
      stars.push(
        <Star
          key={i}
          className={`w-4 h-4 ${
            i <= normalizedRating 
              ? 'text-yellow-400 fill-current' 
              : 'text-gray-300'
          }`}
        />
      );
    }
    
    return (
      <div className="flex items-center gap-1 flex-wrap">
        {stars}
        <span className="ml-2 text-sm font-medium">{normalizedRating.toFixed(1)}</span>
        <span className="text-xs text-gray-500">({reviewCount} avis)</span>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center animate-pulse">
          <Loader className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Chargement des entreprises...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header avec animation */}
      <header className={`bg-white shadow-sm sticky top-0 z-10 transition-all duration-700 ${
        isPageLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-10'
      }`}>
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-4 mb-6">
            <Link href="/">
              <Button 
                variant="ghost" 
                className="transition-all duration-300 hover:scale-105"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Retour aux catégories
              </Button>
            </Link>
            <Badge variant="secondary" className="animate-pulse">
              {filteredEntreprises.length} entreprise{filteredEntreprises.length !== 1 ? 's' : ''}
            </Badge>
          </div>
          
          <div className="transition-all duration-700 delay-300">
            <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              {categorie}
            </h1>
            <p className="text-muted-foreground">
              Découvrez les meilleures entreprises de cette catégorie
            </p>
          </div>
        </div>
      </header>

      {/* Barre de recherche et filtres */}
      <div className="container mx-auto px-4 py-6">
        <div className={`flex flex-col md:flex-row gap-4 mb-8 transition-all duration-500 delay-500 ${
          isPageLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        }`}>
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder={`Rechercher dans ${categorie.toLowerCase()}...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 transition-all duration-300 focus:scale-105"
            />
          </div>
          
          <select 
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-3 py-2 border rounded-md transition-all duration-300 hover:scale-105 focus:scale-105"
          >
            <option value="rating">⭐ Meilleures notes</option>
            <option value="reviewCount">🔥 Plus populaires</option>
            <option value="nom">🔤 Ordre alphabétique</option>
          </select>
        </div>

        {/* Liste des entreprises avec animations */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEntreprises.map((entreprise, index) => {
            const imageSrc = getImageSrc(entreprise.image);
            
            return (
              <div
                key={entreprise.id}
                className={`transition-all duration-500 transform hover:scale-105 ${
                  isPageLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                }`}
                style={{ transitionDelay: `${index * 100}ms` }}
              >
                <Card 
                  className="group cursor-pointer hover:shadow-xl transition-all duration-300 border-2 hover:border-primary h-full flex flex-col"
                >
                  <CardContent className="p-0 overflow-hidden flex flex-col h-full">
                    {/* Image avec effet de zoom */}
                    <div className="relative h-48 overflow-hidden bg-gray-100">
                      {imageSrc ? (
                        <Image
                          src={imageSrc}
                          alt={entreprise.nom}
                          fill
                          className="object-cover transition-transform duration-500 group-hover:scale-110"
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <ImageIcon className="w-12 h-12 text-gray-400" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors duration-300" />
                      <div className="absolute top-3 right-3">
                        <Badge variant={entreprise.isOpen ? "default" : "destructive"} className="animate-bounce">
                          {entreprise.isOpen ? '🟢 Ouvert' : '🔴 Fermé'}
                        </Badge>
                      </div>
                    </div>

                    {/* Contenu */}
                    <div className="p-4 flex flex-col flex-grow">
                      <h3 className="font-semibold text-lg mb-2 group-hover:text-primary transition-colors duration-300 line-clamp-1">
                        {entreprise.nom}
                      </h3>
                      
                      <div className="flex items-center gap-2 mb-3">
                        <MapPin className="w-4 h-4 text-gray-500 flex-shrink-0" />
                        <span className="text-sm text-gray-600 line-clamp-1">
                          {entreprise.ville || 'Non spécifié'}
                        </span>
                      </div>

                      <div className="flex justify-between items-center mb-3 flex-wrap gap-2">
                        {renderStars(entreprise.rating, entreprise.reviewCount)}
                        <Badge variant="secondary" className="animate-pulse text-xs">
                          {entreprise.categorie}
                        </Badge>
                      </div>

                      <p className="text-sm text-gray-600 line-clamp-3 transition-all duration-300 group-hover:text-gray-800 mb-4 flex-grow">
                        {entreprise.description}
                      </p>

                      {/* Bouton "Voir plus" qui redirige vers la page de détail */}
                      <Link href={`/entreprises/${entreprise.id}`} className="mt-auto">
                        <Button className="w-full bg-transparent text-muted-foreground hover:text-primary-foreground hover:bg-card-foreground transition-all duration-300 transform translate-y-0 group-hover:translate-y-0 flex items-center justify-center gap-2">
                          <Eye className="w-4 h-4" />
                          Voir le profil
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              </div>
            );
          })}
        </div>

        {/* Message si aucun résultat */}
        {filteredEntreprises.length === 0 && !isLoading && (
          <div className={`text-center py-16 transition-all duration-700 ${
            isPageLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
          }`}>
            <div className="text-6xl mb-4 animate-bounce">🔍</div>
            <h3 className="text-xl font-semibold mb-2">Aucune entreprise trouvée</h3>
            <p className="text-muted-foreground mb-6">
              Aucune entreprise ne correspond à votre recherche dans "{categorie}"
            </p>
            <Button 
              onClick={() => {
                setSearchTerm('');
                setSortBy('rating');
              }}
              className="animate-pulse"
            >
              🔄 Réinitialiser les filtres
            </Button>
          </div>
        )}

        {/* Loading skeleton pour le chargement progressif */}
        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, index) => (
              <Card key={index} className="animate-pulse">
                <CardContent className="p-0">
                  <div className="h-48 bg-gray-200"></div>
                  <div className="p-4 space-y-3">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                    <div className="h-10 bg-gray-200 rounded mt-2"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}