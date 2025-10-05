// components/CategoriesSection.tsx
'use client';

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import {
  Utensils, Code, Scissors, Camera, Shirt, Car, 
  Home, Briefcase, Palette, Wrench, Heart, GraduationCap,
  Building, Store, Coffee, Car as CarIcon, Home as HomeIcon,
  Smartphone, Zap, Heart as HeartIcon, BookOpen
} from "lucide-react";

// Mapping des icônes par catégorie
const categoryIcons: { [key: string]: any } = {
  'Restauration': Utensils,
  'Restaurants': Utensils,
  'Commerce': Store,
  'Services': Briefcase,
  'Industrie': Building,
  'Artisanat': Palette,
  'Technologie': Smartphone,
  'Santé': HeartIcon,
  'Éducation': BookOpen,
  'Automobile': CarIcon,
  'Immobilier': HomeIcon,
  'Beauté': Scissors,
  'Mode': Shirt,
  'Autre': Zap
};

// Couleurs et backgrounds pour chaque catégorie
const categoryStyles: { [key: string]: { color: string; bgColor: string } } = {
  'Restauration': { color: 'text-red-500', bgColor: 'bg-red-100' },
  'Restaurants': { color: 'text-red-500', bgColor: 'bg-red-100' },
  'Commerce': { color: 'text-blue-500', bgColor: 'bg-blue-100' },
  'Services': { color: 'text-green-500', bgColor: 'bg-green-100' },
  'Industrie': { color: 'text-gray-500', bgColor: 'bg-gray-100' },
  'Artisanat': { color: 'text-yellow-500', bgColor: 'bg-yellow-100' },
  'Technologie': { color: 'text-purple-500', bgColor: 'bg-purple-100' },
  'Santé': { color: 'text-pink-500', bgColor: 'bg-pink-100' },
  'Éducation': { color: 'text-indigo-500', bgColor: 'bg-indigo-100' },
  'Automobile': { color: 'text-orange-500', bgColor: 'bg-orange-100' },
  'Immobilier': { color: 'text-teal-500', bgColor: 'bg-teal-100' },
  'Beauté': { color: 'text-rose-500', bgColor: 'bg-rose-100' },
  'Mode': { color: 'text-cyan-500', bgColor: 'bg-cyan-100' },
  'Autre': { color: 'text-gray-600', bgColor: 'bg-gray-100' }
};

interface Category {
  name: string;
  count: number;
  avisCount: number;
  averageRating: number;
}

export function CategoriesSection() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/categories');
      if (response.ok) {
        const data = await response.json();
        setCategories(data);
      }
    } catch (error) {
      console.error('Erreur:', error);
      // Fallback avec des catégories par défaut si l'API échoue
      setCategories([
        { name: 'Restauration', count: 0, avisCount: 0, averageRating: 0 },
        { name: 'Commerce', count: 0, avisCount: 0, averageRating: 0 },
        { name: 'Services', count: 0, avisCount: 0, averageRating: 0 },
        { name: 'Industrie', count: 0, avisCount: 0, averageRating: 0 },
        { name: 'Artisanat', count: 0, avisCount: 0, averageRating: 0 },
        { name: 'Technologie', count: 0, avisCount: 0, averageRating: 0 }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <section className="py-16 px-4 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Explorez par Catégorie</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Chargement des catégories...
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {[...Array(8)].map((_, index) => (
              <Card key={index} className="animate-pulse border-2">
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 bg-gray-200 rounded-full mx-auto mb-4"></div>
                  <div className="h-6 bg-gray-200 rounded w-3/4 mx-auto mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 px-4 bg-muted/30">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Explorez par Catégorie</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Découvrez les meilleures entreprises actives de Madagascar organisées par secteur d'activité
          </p>
        </div>

        {categories.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">Aucune catégorie disponible pour le moment.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {categories.map((category) => {
              const IconComponent = categoryIcons[category.name] || Building;
              const styles = categoryStyles[category.name] || { color: 'text-gray-500', bgColor: 'bg-gray-100' };
              
              return (
                <Link 
                  key={category.name} 
                  href={`/entreprises/categorie/${encodeURIComponent(category.name)}`}
                >
                  <Card className="group hover:shadow-lg transition-all duration-300 cursor-pointer border-2 hover:border-primary/20">
                    <CardContent className="p-6 text-center">
                      <div
                        className={`w-16 h-16 mx-auto mb-4 rounded-full ${styles.bgColor} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}
                      >
                        <IconComponent className={`h-8 w-8 ${styles.color}`} />
                      </div>
                      <h3 className="font-semibold text-lg mb-2 group-hover:text-primary transition-colors">
                        {category.name}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {category.count} entreprise{category.count !== 1 ? 's' : ''} active{category.count !== 1 ? 's' : ''}
                      </p>
                      {category.avisCount > 0 && (
                        <p className="text-xs text-muted-foreground mt-1">
                          {category.avisCount} avis • ⭐ {category.averageRating}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}

        <div className="text-center mt-12">
          <Link href="/search">
            <Button variant="outline" size="lg" className="bg-transparent">
              Voir toutes les catégories
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}