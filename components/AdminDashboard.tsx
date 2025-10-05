// components/AdminDashboard.tsx
'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { MoreHorizontal, User, Check, Trash2, Settings, Shield, Eye, ArrowLeft, AlertCircle, Bell, Star, Mail, Phone, MapPin, Calendar, Building, Store } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import Link from 'next/link';
import Swal from 'sweetalert2';

interface Review {
  id: number;
  note: number;
  commentaire: string;
  auteur: string;
  datePublication: string;
  signale: boolean;
  approuve: boolean;
  entreprise: {
    id: number;
    nom: string;
  };
  utilisateur: {
    id: number;
    nom: string;
    email: string;
  };
}

// Interface pour les entreprises basée sur votre schema Prisma
interface Business {
  id: number;
  nom: string;
  categorie: string;
  description?: string;
  adresse?: string;
  siteWeb?: string;
  telephone?: string;
  ville?: string;
  codePostal?: string;
  email?: string;
  rating?: number;
  reviewCount?: number;
  image?: string;
  isOpen?: boolean;
  dateAjout: string;
  createdAt: string;
  updatedAt: string;
  utilisateur: {
    id: number;
    nom: string;
    email: string;
  };
  avis: {
    id: number;
  }[];
  nombreAvis: number;
  moyenneNotes: number;
  statut: 'ACTIF' | 'INACTIF';
}

interface EntrepriseStats {
  id: number;
  nom: string;
  type: 'proprietaire' | 'client';
  nombreAvis: number;
  nombreSignalements: number;
  moyenneNotes: number;
}

interface User {
  id: number;
  nom: string;
  email: string;
  telephone?: string;
  ville?: string;
  role: string;
  estApprouve: boolean;
  estVerifie: boolean;
  dateInscription: string;
  image?: string;
  nombreAvis: number;
  nombreSignalements: number;
  moyenneNotes: number;
  entreprises?: EntrepriseStats[];
  statistiques?: {
    entreprisesProprietaires: number;
    entreprisesAvecAvis: number;
    totalEntreprises: number;
  };
}

interface Signalement {
  id: number;
  raison: string;
  date: string;
  traite: boolean;
  avis: {
    id: number;
    commentaire: string;
    auteur: string;
    note: number;
    datePublication: string;
    entreprise: {
      id: number;
      nom: string;
    };
    utilisateur: {
      nom: string;
      email: string;
    };
  };
  utilisateur?: {
    id: number;
    nom: string;
    email: string;
  };
}

export default function AdminDashboard() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [signalements, setSignalements] = useState<Signalement[]>([]);
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('reviews');
  const [signalementsCount, setSignalementsCount] = useState(0);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [userDetailModalOpen, setUserDetailModalOpen] = useState(false);

  useEffect(() => {
    const userData = localStorage.getItem('userData');
    if (userData) {
      const user = JSON.parse(userData);
      setCurrentUser(user);
      if (user.role !== 'ADMIN') {
        window.location.href = '/';
        return;
      }
    } else {
      window.location.href = '/login';
      return;
    }

    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      
      if (activeTab === 'reviews') {
        const reviewsResponse = await fetch('/api/admin/reviews');
        if (reviewsResponse.ok) {
          const reviewsData = await reviewsResponse.json();
          setReviews(reviewsData);
        }
      } else if (activeTab === 'users') {
        const usersResponse = await fetch('/api/admin/users');
        if (usersResponse.ok) {
          const usersData = await usersResponse.json();
          setUsers(usersData);
        }
      } else if (activeTab === 'signalements') {
        const signalementsResponse = await fetch('/api/admin/signalements');
        if (signalementsResponse.ok) {
          const signalementsData = await signalementsResponse.json();
          setSignalements(signalementsData);
        }
      } else if (activeTab === 'businesses') {
        const businessesResponse = await fetch('/api/admin/entreprises');
        if (businessesResponse.ok) {
          const businessesData = await businessesResponse.json();
          // Transformer les données pour correspondre à l'interface Business
          const transformedBusinesses = businessesData.entreprises.map((entreprise: any) => ({
            ...entreprise,
            nombreAvis: entreprise.avis.length,
            moyenneNotes: entreprise.rating || 0,
            statut: entreprise.isOpen ? 'ACTIF' : 'INACTIF'
          }));
          setBusinesses(transformedBusinesses);
        } else {
          console.error('Error fetching businesses:', await businessesResponse.text());
          Swal.fire({
            icon: 'error',
            title: 'Erreur',
            text: 'Erreur lors du chargement des entreprises',
            timer: 3000,
            showConfirmButton: false
          });
        }
      }

      const countResponse = await fetch('/api/admin/signalements/count');
      if (countResponse.ok) {
        const countData = await countResponse.json();
        setSignalementsCount(countData.count);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des données:', error);
      Swal.fire({
        icon: 'error',
        title: 'Erreur',
        text: 'Erreur lors du chargement des données',
        timer: 3000,
        showConfirmButton: false
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewUserDetails = async (user: User) => {
    try {
      const response = await fetch(`/api/admin/users/${user.id}/details`);
      if (response.ok) {
        const userData = await response.json();
        setSelectedUser(userData);
      } else {
        setSelectedUser({
          ...user,
          entreprises: []
        });
      }
    } catch (error) {
      console.error('Erreur lors du chargement des détails utilisateur:', error);
      setSelectedUser({
        ...user,
        entreprises: []
      });
    }
    setUserDetailModalOpen(true);
  };

  const handleProcessSignalement = async (signalementId: number, traite: boolean) => {
    try {
      const response = await fetch(`/api/admin/signalements/${signalementId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ traite }),
      });
      
      if (response.ok) {
        Swal.fire({
          icon: 'success',
          title: 'Succès',
          text: traite ? 'Signalement traité' : 'Signalement réactivé',
          timer: 2000,
          showConfirmButton: false
        });
        fetchData();
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Erreur',
          text: 'Erreur lors du traitement du signalement',
          timer: 3000
        });
      }
    } catch (error) {
      console.error('Erreur:', error);
      Swal.fire({
        icon: 'error',
        title: 'Erreur',
        text: 'Erreur lors du traitement du signalement',
        timer: 3000
      });
    }
  }; 

  const handleApproveReview = async (reviewId: number) => {
    try {
      const response = await fetch(`/api/admin/reviews/${reviewId}/approve`, {
        method: 'PUT',
      });
      
      if (response.ok) {
        Swal.fire({
          icon: 'success',
          title: 'Succès',
          text: 'Avis approuvé avec succès',
          timer: 2000,
          showConfirmButton: false
        });
        setReviews(reviews.map(review => 
          review.id === reviewId ? { ...review, approuve: true, signale: false } : review
        ));
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Erreur',
          text: 'Erreur lors de l\'approbation de l\'avis',
          timer: 3000
        });
      }
    } catch (error) {
      console.error('Erreur:', error);
      Swal.fire({
        icon: 'error',
        title: 'Erreur',
        text: 'Erreur lors de l\'approbation de l\'avis',
        timer: 3000
      });
    }
  };

  const handleToggleReviewStatus = async (reviewId: number, newStatus: boolean) => {
    try {
      const response = await fetch(`/api/admin/reviews/${reviewId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ approuve: newStatus }),
      });
      
      if (response.ok) {
        Swal.fire({
          icon: 'success',
          title: 'Succès',
          text: newStatus ? 'Avis activé' : 'Avis désactivé',
          timer: 2000,
          showConfirmButton: false
        });
        setReviews(reviews.map(review => 
          review.id === reviewId ? { ...review, approuve: newStatus } : review
        ));
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Erreur',
          text: 'Erreur lors de la modification du statut',
          timer: 3000
        });
      }
    } catch (error) {
      console.error('Erreur:', error);
      Swal.fire({
        icon: 'error',
        title: 'Erreur',
        text: 'Erreur lors de la modification du statut',
        timer: 3000
      });
    }
  };

  const handleApproveUser = async (userId: number) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}/approve`, {
        method: 'PUT',
      });
      
      if (response.ok) {
        Swal.fire({
          icon: 'success',
          title: 'Succès',
          text: 'Utilisateur approuvé avec succès',
          timer: 2000,
          showConfirmButton: false
        });
        setUsers(users.map(user => 
          user.id === userId ? { ...user, estApprouve: true } : user
        ));
        if (selectedUser) {
          setSelectedUser({ ...selectedUser, estApprouve: true });
        }
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Erreur',
          text: 'Erreur lors de l\'approbation de l\'utilisateur',
          timer: 3000
        });
      }
    } catch (error) {
      console.error('Erreur:', error);
      Swal.fire({
        icon: 'error',
        title: 'Erreur',
        text: 'Erreur lors de l\'approbation de l\'utilisateur',
        timer: 3000
      });
    }
  };

  const handleToggleUserRole = async (userId: number, currentRole: string) => {
    try {
      const newRole = currentRole === 'ADMIN' ? 'UTILISATEUR' : 'ADMIN';
      const response = await fetch(`/api/admin/users/${userId}/role`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ role: newRole }),
      });
      
      if (response.ok) {
        Swal.fire({
          icon: 'success',
          title: 'Succès',
          text: `Rôle utilisateur modifié avec succès`,
          timer: 2000,
          showConfirmButton: false
        });
        setUsers(users.map(user => 
          user.id === userId ? { ...user, role: newRole } : user
        ));
        if (selectedUser) {
          setSelectedUser({ ...selectedUser, role: newRole });
        }
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Erreur',
          text: 'Erreur lors de la modification du rôle',
          timer: 3000
        });
      }
    } catch (error) {
      console.error('Erreur:', error);
      Swal.fire({
        icon: 'error',
        title: 'Erreur',
        text: 'Erreur lors de la modification du rôle',
        timer: 3000
      });
    }
  };

  const handleDeleteUser = async (userId: number) => {
    const result = await Swal.fire({
      title: 'Êtes-vous sûr ?',
      text: "Cette action est irréversible !",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Oui, supprimer !',
      cancelButtonText: 'Annuler',
      reverseButtons: true
    });

    if (!result.isConfirmed) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        Swal.fire({
          icon: 'success',
          title: 'Supprimé !',
          text: 'Utilisateur supprimé avec succès',
          timer: 2000,
          showConfirmButton: false
        });
        setUsers(users.filter(user => user.id !== userId));
        setUserDetailModalOpen(false);
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Erreur',
          text: 'Erreur lors de la suppression de l\'utilisateur',
          timer: 3000
        });
      }
    } catch (error) {
      console.error('Erreur:', error);
      Swal.fire({
        icon: 'error',
        title: 'Erreur',
        text: 'Erreur lors de la suppression de l\'utilisateur',
        timer: 3000
      });
    }
  };

  // Fonctions pour gérer les entreprises
  const handleUpdateBusinessStatus = async (businessId: number, newStatus: Business['statut']) => {
    try {
      const isOpen = newStatus === 'ACTIF';
      const response = await fetch(`/api/admin/entreprises/${businessId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isOpen }),
      });
      
      if (response.ok) {
        Swal.fire({
          icon: 'success',
          title: 'Succès',
          text: `Statut de l'entreprise modifié avec succès`,
          timer: 2000,
          showConfirmButton: false
        });
        setBusinesses(businesses.map(business => 
          business.id === businessId ? { 
            ...business, 
            statut: newStatus,
            isOpen 
          } : business
        ));
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Erreur',
          text: 'Erreur lors de la modification du statut',
          timer: 3000
        });
      }
    } catch (error) {
      console.error('Erreur:', error);
      Swal.fire({
        icon: 'error',
        title: 'Erreur',
        text: 'Erreur lors de la modification du statut',
        timer: 3000
      });
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatShortDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const viewAvisDetails = (avisId: number, entrepriseId: number) => {
    window.open(`/entreprise/${entrepriseId}?avis=${avisId}`, '_blank');
  };

  const viewBusinessDetails = (businessId: number) => {
    window.open(`/entreprise/${businessId}`, '_blank');
  };

  const renderStars = (rating: number) => {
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
      <div className="flex items-center gap-1">
        {stars}
        <span className="ml-2 text-sm font-medium">({normalizedRating.toFixed(1)})</span>
      </div>
    );
  };

  const getStatusBadge = (statut: Business['statut']) => {
    const statusConfig = {
      ACTIF: { variant: 'default' as const, label: 'Actif' },
      INACTIF: { variant: 'secondary' as const, label: 'Inactif' }
    };
    
    const config = statusConfig[statut];
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  return (
    <div className="container mx-auto px-4 py-10">
      <header className="mb-8 flex justify-between items-center">
        <div>
          <Link href="/">
            <Button variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Retour à l'accueil
            </Button>
          </Link>
          <h1 className="text-3xl font-headline font-bold mt-4">Admin Dashboard</h1>
          <p className="text-muted-foreground">Gérez les avis, utilisateurs, entreprises et signalements de la plateforme.</p>
        </div>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-10 w-10 p-0">
              <Bell className="h-5 w-5" />
              {signalementsCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {signalementsCount}
                </span>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>
              {signalementsCount} signalement(s) en attente
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => setActiveTab('signalements')}>
              Voir les signalements
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>
      
      <Tabs defaultValue="reviews" value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4 md:w-[600px]">
          <TabsTrigger value="reviews"><Shield className="mr-2 h-4 w-4" />Avis</TabsTrigger>
          <TabsTrigger value="users"><User className="mr-2 h-4 w-4" />Utilisateurs</TabsTrigger>
          <TabsTrigger value="businesses"><Store className="mr-2 h-4 w-4" />Entreprises</TabsTrigger>
          <TabsTrigger value="signalements">
            <AlertCircle className="mr-2 h-4 w-4" />
            Signalements {signalementsCount > 0 && `(${signalementsCount})`}
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="reviews">
          <Card>
            <CardHeader>
              <CardTitle>Modération des Avis</CardTitle>
              <CardDescription>Activez ou désactivez les avis soumis par les utilisateurs.</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : reviews.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  Aucun avis à modérer
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Auteur</TableHead>
                      <TableHead>Entreprise</TableHead>
                      <TableHead>Note</TableHead>
                      <TableHead>Commentaire</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead><span className="sr-only">Actions</span></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {reviews.map((review) => (
                      <TableRow key={review.id}>
                        <TableCell className="font-medium">{review.auteur}</TableCell>
                        <TableCell>{review.entreprise.nom}</TableCell>
                        <TableCell>
                          <Badge variant={review.note > 3 ? "default" : "destructive"}>
                            {review.note} ★
                          </Badge>
                        </TableCell>
                        <TableCell className="max-w-xs truncate">{review.commentaire}</TableCell>
                        <TableCell>{formatShortDate(review.datePublication)}</TableCell>
                        <TableCell>
                          {review.signale ? (
                            <Badge variant="destructive" className="flex items-center gap-1">
                              <AlertCircle className="h-3 w-3" /> Signalé
                            </Badge>
                          ) : review.approuve ? (
                            <Badge variant="default" className="flex items-center gap-1">
                              <Check className="h-3 w-3" /> Actif
                            </Badge>
                          ) : (
                            <Badge variant="secondary">Inactif</Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Ouvrir le menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuItem onClick={() => handleToggleReviewStatus(review.id, !review.approuve)}>
                                {review.approuve ? (
                                  <>
                                    <Settings className="mr-2 h-4 w-4 text-orange-500" />Désactiver
                                  </>
                                ) : (
                                  <>
                                    <Check className="mr-2 h-4 w-4 text-green-500" />Activer
                                  </>
                                )}
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem onClick={() => viewAvisDetails(review.id, review.entreprise.id)}>
                                <Eye className="mr-2 h-4 w-4" />Voir les détails
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="users">
          <Card>
            <CardHeader>
              <CardTitle>Gestion des Utilisateurs</CardTitle>
              <CardDescription>Consultez et gérez les utilisateurs de la plateforme.</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : users.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  Aucun utilisateur trouvé
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Utilisateur</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Rôle</TableHead>
                      <TableHead>Inscription</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead><span className="sr-only">Actions</span></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map(user => (
                      <TableRow key={user.id}>
                        <TableCell className="font-medium">{user.nom}</TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>
                          <Badge variant={user.role === 'ADMIN' ? 'default' : 'secondary'}>
                            {user.role}
                          </Badge>
                        </TableCell>
                        <TableCell>{formatShortDate(user.dateInscription)}</TableCell>
                        <TableCell>
                          <Badge variant={user.estApprouve ? 'default' : 'outline'}>
                            {user.estApprouve ? 'Approuvé' : 'En attente'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Ouvrir le menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuItem onClick={() => handleViewUserDetails(user)}>
                                <Eye className="mr-2 h-4 w-4" />Voir plus de détails
                              </DropdownMenuItem>
                              {!user.estApprouve && (
                                <DropdownMenuItem onClick={() => handleApproveUser(user.id)}>
                                  <Check className="mr-2 h-4 w-4 text-green-500" />Approuver
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuItem onClick={() => handleToggleUserRole(user.id, user.role)}>
                                {user.role === 'ADMIN' ? (
                                  <>Rétrograder en Utilisateur</>
                                ) : (
                                  <>Promouvoir en Admin</>
                                )}
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem 
                                className="text-red-600"
                                onClick={() => handleDeleteUser(user.id)}
                              >
                                <Trash2 className="mr-2 h-4 w-4" />Supprimer
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="businesses">
          <Card>
            <CardHeader>
              <CardTitle>Gestion des Entreprises</CardTitle>
              <CardDescription>Consultez et gérez les entreprises créées par les utilisateurs.</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : businesses.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  Aucune entreprise trouvée
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Entreprise</TableHead>
                        <TableHead>Propriétaire</TableHead>
                        <TableHead>Catégorie</TableHead>
                        <TableHead>Ville</TableHead>
                        <TableHead>Avis</TableHead>
                        <TableHead>Statut</TableHead>
                        <TableHead>Création</TableHead>
                        <TableHead><span className="sr-only">Actions</span></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {businesses.map((business) => (
                        <TableRow key={business.id}>
                          <TableCell className="font-medium">
                            <div className="flex items-center gap-3">
                              {business.image && (
                                <img 
                                  src={business.image} 
                                  alt={business.nom}
                                  className="w-8 h-8 rounded-full object-cover"
                                />
                              )}
                              <div>
                                <div>{business.nom}</div>
                                {business.telephone && (
                                  <div className="text-sm text-muted-foreground">{business.telephone}</div>
                                )}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div>
                              <div className="font-medium">{business.utilisateur.nom}</div>
                              <div className="text-sm text-muted-foreground">{business.utilisateur.email}</div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{business.categorie}</Badge>
                          </TableCell>
                          <TableCell>{business.ville || 'Non spécifiée'}</TableCell>
                          <TableCell>
                            <div className='flex items-center '>
                            {business.moyenneNotes} <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />

                             </div>

                            <p>{business.nombreAvis} avis</p>
                          </TableCell>
                          <TableCell>
                            {getStatusBadge(business.statut)}
                          </TableCell>
                          <TableCell>
                            {formatShortDate(business.dateAjout)}
                          </TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0">
                                  <span className="sr-only">Ouvrir le menu</span>
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                <DropdownMenuItem onClick={() => viewBusinessDetails(business.id)}>
                                  <Eye className="mr-2 h-4 w-4" />Voir les détails
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuLabel>Changer le statut</DropdownMenuLabel>
                                <DropdownMenuItem onClick={() => handleUpdateBusinessStatus(business.id, 'ACTIF')}>
                                  <Check className="mr-2 h-4 w-4 text-green-500" />Activer
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleUpdateBusinessStatus(business.id, 'INACTIF')}>
                                  <Settings className="mr-2 h-4 w-4 text-orange-500" />Désactiver
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="signalements">
          <Card>
            <CardHeader>
              <CardTitle>Signalements</CardTitle>
              <CardDescription>Gérez les avis signalés par les utilisateurs.</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : signalements.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  Aucun signalement en attente
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Utilisateur</TableHead>
                        <TableHead>Entreprise</TableHead>
                        <TableHead>Avis</TableHead>
                        <TableHead>Note</TableHead>
                        <TableHead>Raison du signalement</TableHead>
                        <TableHead>Date du signalement</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {signalements.map((signalement) => (
                        <TableRow key={signalement.id}>
                          <TableCell className="font-medium">
                            {signalement.utilisateur?.nom || 'Anonyme'}
                            {signalement.utilisateur?.email && (
                              <div className="text-sm text-muted-foreground">
                                {signalement.utilisateur.email}
                              </div>
                            )}
                          </TableCell>
                          <TableCell>
                            {signalement.avis.entreprise.nom}
                          </TableCell>
                          <TableCell className="max-w-xs">
                            <div className="line-clamp-2">{signalement.avis.commentaire}</div>
                            <div className="text-sm text-muted-foreground mt-1">
                              Par: {signalement.avis.auteur}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant={signalement.avis.note > 3 ? "default" : "destructive"}>
                              {signalement.avis.note} ★
                            </Badge>
                          </TableCell>
                          <TableCell className="max-w-xs">
                            <div className="line-clamp-3">{signalement.raison}</div>
                          </TableCell>
                          <TableCell>
                            {formatDate(signalement.date)}
                          </TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0">
                                  <span className="sr-only">Ouvrir le menu</span>
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                <DropdownMenuItem onClick={() => handleProcessSignalement(signalement.id, true)}>
                                  <Check className="mr-2 h-4 w-4 text-green-500" />
                                  Marquer comme traité
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => viewAvisDetails(signalement.avis.id, signalement.avis.entreprise.id)}>
                                  <Eye className="mr-2 h-4 w-4" />
                                  Voir l'avis
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={() => handleToggleReviewStatus(signalement.avis.id, false)}>
                                  <Settings className="mr-2 h-4 w-4 text-orange-500" />
                                  Désactiver l'avis
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Modal de détail utilisateur */}
      <Dialog open={userDetailModalOpen} onOpenChange={setUserDetailModalOpen}>
        <DialogContent className="sm:max-w-md md:max-w-xl max-h-[90vh] overflow-y-auto">
          {selectedUser && (
            <div className="space-y-6">
              {/* Photo de profil ou initiale */}
              <div className="mx-35">
                <div className="w-30 h-30 rounded-full  mx-15 bg-primary/20 flex items-center justify-center text-3xl font-bold text-primary">
                  {selectedUser.image ? (
                    <img 
                      src={selectedUser.image} 
                      alt={selectedUser.nom}
                      className="w-full h-full rounded-full object-cover "
                    />
                  ) : (
                    selectedUser.nom.charAt(0).toUpperCase()
                  )}
                </div>
                <div className="flex-1 text-center">
                  <h3 className="text-2xl font-semibold">{selectedUser.nom}</h3>
                  <p className="text-muted-foreground">{selectedUser.email}</p>
                  <div className="flex gap-2 mt-2 justify-center">
                    <Badge variant={selectedUser.estApprouve ? 'default' : 'outline'}>
                      {selectedUser.estApprouve ? 'Compte vérifié' : 'En attente'}
                    </Badge>
                    <Badge variant={selectedUser.role === 'ADMIN' ? 'default' : 'secondary'}>
                      {selectedUser.role}
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Informations de contact */}
              <div className="grid grid-cols-1 gap-3 p-4 bg-muted rounded-lg">
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm">{renderStars(selectedUser.moyenneNotes || 0)}</span>
                </div>
                {selectedUser.telephone && (
                  <div className="flex items-center gap-3">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm">{selectedUser.telephone}</span>
                  </div>
                )}
                {selectedUser.ville && (
                  <div className="flex items-center gap-3">
                    <MapPin className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm">{selectedUser.ville}</span>
                  </div>
                )}
                <div className="flex items-center gap-3">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm">Inscrit le {formatDate(selectedUser.dateInscription)}</span>
                </div>
              </div>
              {/* Statistiques */}
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-primary/10 rounded-lg">
                  <div className="text-3xl font-bold text-primary">{selectedUser.nombreAvis || 0}</div>
                  <div className="text-sm text-muted-foreground mt-1">Avis publiés</div>
                </div>
                <div className="text-center p-4 bg-primary/10 rounded-lg">
                  <div className="text-3xl font-bold text-primary">{selectedUser.nombreSignalements || 0}</div>
                  <div className="text-sm text-muted-foreground mt-1">Signalements</div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}