// app/profile/[id]/page.tsx
'use client';

import { useAuth } from '@/hooks/useAuth';
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import ProtectedRoute from "@/components/protected-route";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { User, Mail, MapPin, Calendar } from "lucide-react";

export default function UserProfilePage() {
  const { user } = useAuth();

  if (!user) {
    return null;
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="max-w-2xl mx-auto">
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl font-bold">Profil Utilisateur</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center space-x-4">
                  <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="w-10 h-10 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold">{user.nom}</h2>
                    <p className="text-muted-foreground">{user.email}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center space-x-2">
                    <Mail className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Email</p>
                      <p>{user.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <MapPin className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Ville</p>
                      <p>{user.ville || 'Non spécifiée'}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Calendar className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Membre depuis</p>
                      <p>{new Date(user.dateInscription).toLocaleDateString('fr-FR')}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <div className="w-5 h-5 flex items-center justify-center">
                      <span className="text-lg">👑</span>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Rôle</p>
                      <p className="capitalize">{user.role.toLowerCase()}</p>
                    </div>
                  </div>
                </div>

                {user.role === 'ADMIN' && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h3 className="font-semibold text-blue-800">Accès Administrateur</h3>
                    <p className="text-blue-600 text-sm">
                      Vous avez accès au tableau de bord d'administration.
                    </p>
                    <Button className="mt-2" onClick={() => window.location.href = '/admin'}>
                      Aller au Dashboard Admin
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
        <Footer />
      </div>
    </ProtectedRoute>
  );
}