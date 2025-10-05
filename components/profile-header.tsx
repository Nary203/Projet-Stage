// components/profile-header.tsx
'use client';

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { MapPin, Phone, Mail, Globe, Edit, Building } from "lucide-react"
import { useAuth } from '@/hooks/useAuth'
import { useEntreprises } from '@/app/context/EntrepriseContext'
import { useState } from 'react'
import { TemoignageModal } from "./temoignage-modal"
import Image from 'next/image'

export function ProfileHeader() {
  const { user } = useAuth()
  const { entreprises, loading } = useEntreprises()
  const [isTemoignageModalOpen, setIsTemoignageModalOpen] = useState(false)

  if (!user) {
    return (
      <section className="relative">
        <div className="h-64 bg-gradient-to-r from-primary to-secondary relative overflow-hidden">
          <div className="w-full h-full bg-primary/20 flex items-center justify-center">
            <div className="text-center">
              <div className="animate-pulse">
                <div className="h-8 bg-white/30 rounded w-48 mx-auto mb-4"></div>
                <div className="h-4 bg-white/30 rounded w-32 mx-auto"></div>
              </div>
            </div>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="relative">
      {/* Image de couverture */}
      <div className="h-40 md:h-70 bg-gradient-to-r from-primary to-secondary relative overflow-hidden">
        <div className="w-full h-full bg-primary/20 flex items-center justify-center">
          <div className="text-center text-white">
            <div className="flex flex-col md:flex-row items-center justify-center gap-3 mb-2">
              <h1 className="text-xl md:text-3xl text-black font-bold">{user.nom}</h1>
              <Badge className="bg-blue-100 text-blue-800 border-blue-200">
                {user.role}
              </Badge>
            </div>
            <p className="text-lg mb-20">Bienvenue sur votre espace personnel</p>
          </div>
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
      </div>

      {/* Contenu du profil */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-20 relative z-10">
        <div className="flex flex-col md:flex-row items-start gap-6">
          {/* Photo de profil */}
          <div className="flex-shrink-0">
            <div className="w-32 h-32 md:w-40 md:h-40 rounded-full border-4 border-white bg-white shadow-lg overflow-hidden">
              {user.photo && (
                <Image
                  src={user.photo}
                  alt={`Photo de ${user.nom}`}
                  width={160}
                  height={160}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
          </div>

          {/* Informations du profil */}
          <div className="flex-1 bg-white rounded-lg shadow-lg p-6">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div className="flex-1">
                <h1 className="text-2xl font-bold text-gray-900">{user.nom}</h1>
                <p className="text-gray-600 mt-1">{user.email}</p>
                
                {/* Badge du rôle */}
                <div className="mt-3">
                  <Badge variant="secondary" className="text-sm">
                    {user.role}
                  </Badge>
                </div>
              </div>

              {/* Bouton pour partager l'expérience */}
              <div className="flex flex-col items-start lg:items-end gap-3">
                <Button 
                  variant="outline" 
                  size="lg" 
                  className="w-full lg:w-auto"
                  onClick={() => setIsTemoignageModalOpen(true)}
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Partager mon expérience
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal de témoignage */}
      <TemoignageModal 
        isOpen={isTemoignageModalOpen}
        onOpenChange={setIsTemoignageModalOpen}
      />
    </section>
  )
}