// components/header.tsx
'use client';

import { Button } from "@/components/ui/button"
import { MapPin, User, Menu, LogOut, Shield, Home, Building, Users, Star } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import { useAuth } from "@/hooks/useAuth"
import { usePathname } from "next/navigation"

export function Header() {
  const { isAuthenticated, user, logout } = useAuth()
  const [mounted, setMounted] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleLogout = () => {
    logout()
    window.location.href = '/'
  }

  // Fonction pour déterminer si un lien est actif
  const isActiveLink = (path: string) => {
    return pathname === path
  }

  if (!mounted) {
    return (
      <header className="bg-card  border-border sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {/* Squelette de chargement */}
            <div className="h-8 w-32 bg-muted rounded animate-pulse"></div>
            <div className="h-10 w-24 bg-muted rounded animate-pulse"></div>
          </div>
        </div>
      </header>
    )
  }

  return (
    <header className="bg-card border-border sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between ">
          {/* Logo et nom du site */}
          <div className="flex items-center space-x-2">
            <div className="rounded-lg flex items-center justify-center">
              <img
                src="/racing-studio-codi.jpeg"
                className="w-10 h-10 rounded-lg object-cover group-hover:scale-105 transition-transform duration-300"
                alt="Rising Connect Studio Logo"
              />
            </div>
            <Link href="/" className="text-xl font-bold text-card-foreground">
              Rising Connect Studio
            </Link>
          </div>

          {/* Navigation principale */}
          <nav className="hidden md:flex items-center space-x-6">
            <Link 
              href="/" 
              className={`flex items-center space-x-1 px-3 py-2 rounded-md transition-colors ${
                isActiveLink('/') 
                  ? 'bg-primary text-primary-foreground' 
                  : 'text-muted-foreground hover:text-card-foreground hover:bg-accent'
              }`}
            >
              <span>Accueil</span>
            </Link>

            <Link 
              href="/entreprises" 
              className={`flex items-center space-x-1 px-3 py-2 rounded-md transition-colors ${
                isActiveLink('/entreprises') 
                  ? 'bg-primary text-primary-foreground' 
                  : 'text-muted-foreground hover:text-primary-foreground hover:bg-card-foreground'
              }`}
            >
              <span>Entreprises</span>
            </Link>

            <Link 
              href="/categories" 
              className={`flex items-center space-x-1 px-3 py-2 rounded-md transition-colors ${
                isActiveLink('/categories') 
                  ? 'bg-primary text-primary-foreground' 
                  : 'text-muted-foreground hover:text-primary-foreground hover:bg-card-foreground'
              }`}
            >
              <span>Catégories</span>
            </Link>

            <Link 
              href="/temoignages" 
              className={`flex items-center space-x-1 px-3 py-2 rounded-md transition-colors ${
                isActiveLink('/temoignages') 
                  ? 'bg-primary text-primary-foreground' 
                  : 'text-muted-foreground hover:text-primary-foreground hover:bg-card-foreground'
              }`}
            >
              <span>Témoignages</span>
            </Link>

            <Link 
              href="/about" 
              className={`flex items-center space-x-1 px-3 py-2 rounded-md transition-colors ${
                isActiveLink('/about') 
                  ? 'bg-primary text-primary-foreground' 
                  : 'text-muted-foreground hover:text-primary-foreground hover:bg-card-foreground'
              }`}
            >
              <span>À propos</span>
            </Link>
          </nav>

          {/* Actions utilisateur */}
          <div className="flex items-center space-x-3">
            {isAuthenticated ? (
              <>
                {/* Lien vers le profil */}
                <Link href="/profile">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className={`hidden md:flex items-center space-x-2 ${
                      pathname.startsWith('/profile') 
                        ? 'bg-primary text-primary-foreground border-primary' 
                        : 'bg-transparent'
                    }`}
                  >
                    <User className="w-4 h-4" />
                    <span>Mon compte</span>
                  </Button>
                </Link>

                {/* Lien vers l'admin si l'utilisateur est admin */}
                {user?.role === 'ADMIN' && (
                  <Link href="/admin">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className={`hidden md:flex items-center space-x-2 ${
                        pathname.startsWith('/admin') 
                          ? 'bg-primary text-primary-foreground border-primary' 
                          : 'bg-transparent'
                      }`}
                    >
                      <Shield className="w-4 h-4" />
                      <span>Admin</span>
                    </Button>
                  </Link>
                )}

                {/* Bouton de déconnexion */}
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleLogout}
                  className="hidden md:flex items-center space-x-2 bg-transparent hover:bg-destructive hover:text-destructive-foreground"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Déconnexion</span>
                </Button>

                {/* Menu mobile */}
                <div className="md:hidden">
                  <Button variant="ghost" size="sm">
                    <Menu className="w-5 h-5" />
                  </Button>
                </div>
              </>
            ) : (
              /* Utilisateur non connecté */
              <>
                <Link href="/login">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="hidden md:flex items-center space-x-2 bg-transparent hover:text-primary-foreground hover:bg-card-foreground"
                  >
                    <User className="w-4 h-4" />
                    <span>Connexion</span>
                  </Button>
                </Link>
                
                

                {/* Menu mobile */}
                <div className="md:hidden">
                  <Button variant="ghost" size="sm">
                    <Menu className="w-5 h-5" />
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Menu mobile déroulant */}
        {isAuthenticated && (
          <div className="md:hidden mt-4 border-t pt-4">
            <div className="grid grid-cols-2 gap-2">
              <Link href="/profile">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full justify-start"
                >
                  <User className="w-4 h-4 mr-2" />
                  Profil
                </Button>
              </Link>

              {user?.role === 'ADMIN' && (
                <Link href="/admin">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full justify-start"
                  >
                    <Shield className="w-4 h-4 mr-2" />
                    Admin
                  </Button>
                </Link>
              )}

              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleLogout}
                className="w-full justify-start col-span-2 hover:bg-destructive hover:text-destructive-foreground"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Déconnexion
              </Button>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}