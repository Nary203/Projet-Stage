// app/client/business/[id]/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Star, 
  MapPin, 
  ArrowLeft, 
  MessageCircle,
  ThumbsUp,
  ThumbsDown,
  Flag,
  Reply,
  Send,
  Eye,
  CheckCircle,
  XCircle,
  Filter,
  Search,
  MoreHorizontal
} from "lucide-react";
import Link from 'next/link';
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Swal from 'sweetalert2';

interface BusinessDetails {
  id: number;
  nom: string;
  categorie: string;
  ville: string;
  rating: number;
  reviewCount: number;
  image: string;
  description: string;
  telephone?: string;
  email?: string;
  siteWeb?: string;
  adresse?: string;
  avis?: Avis[];
}

interface Avis {
  id: number;
  note: number;
  commentaire: string;
  auteur: string;
  datePublication: string;
  signale: boolean;
  approuve: boolean;
  utilisateurId: number;
  entrepriseId: number;
  likes: number;
  dislikes: number;
  reponses: ReponseAvis[];
  userLiked?: boolean;
  userDisliked?: boolean;
  userReported?: boolean;
  showReponses?: boolean;
  nouvelleReponse?: string;
}

interface ReponseAvis {
  id: number;
  contenu: string;
  auteur: string;
  dateCreation: string;
  estAdmin: boolean;
  utilisateurId?: number;
}

// Composant Modal de Signalement avec Input Texte
function SignalementModal({ 
  avisId, 
  auteurAvis, 
  open, 
  onOpenChange, 
  onSignalementSubmitted 
}: {
  avisId: number;
  auteurAvis: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSignalementSubmitted: () => void;
}) {
  const [raison, setRaison] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async () => {
    if (!raison.trim()) {
      Swal.fire({
        title: 'Erreur',
        text: 'Veuillez saisir la raison du signalement',
        icon: 'error',
        confirmButtonText: 'OK'
      });
      return;
    }

    if (raison.trim().length < 10) {
      Swal.fire({
        title: 'Raison trop courte',
        text: 'Veuillez fournir une raison plus détaillée (au moins 10 caractères)',
        icon: 'warning',
        confirmButtonText: 'OK'
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const utilisateurId = 1;

      const response = await fetch(`/api/avis/${avisId}/signalement`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          raison: raison.trim(),
          utilisateurId: utilisateurId
        })
      });

      const data = await response.json();

      if (response.ok) {
        Swal.fire({
          title: 'Signalement envoyé',
          text: 'Merci pour votre vigilance. Notre équipe va examiner ce contenu.',
          icon: 'success',
          confirmButtonText: 'OK'
        });
        onSignalementSubmitted();
        onOpenChange(false);
        resetForm();
      } else {
        throw new Error(data.error || `Erreur ${response.status}`);
      }
    } catch (error) {
      console.error('Erreur signalement:', error);
      Swal.fire({
        title: 'Erreur',
        text: error instanceof Error ? error.message : "Impossible d'envoyer le signalement",
        icon: 'error',
        confirmButtonText: 'OK'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setRaison('');
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      resetForm();
    }
    onOpenChange(newOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Signaler cet avis</DialogTitle>
          <DialogDescription>
            Vous signalez l'avis de <strong>{auteurAvis}</strong>. Veuillez saisir la raison de votre signalement.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid gap-3">
            <div className="flex justify-between items-center">
              <Label htmlFor="raison" className="text-base font-medium">
                Raison du signalement *
              </Label>
              <span className={`text-sm ${raison.length < 10 ? 'text-red-500' : 'text-green-600'}`}>
                {raison.length}/10 caractères
              </span>
            </div>
            
            <Input
              id="raison"
              type="text"
              placeholder="Décrivez pourquoi vous signalez cet avis (ex: contenu inapproprié, information fausse, spam...)"
              value={raison}
              onChange={(e) => setRaison(e.target.value)}
              className="text-base h-12"
            />
          </div>

          <div className="p-3 bg-amber-50 rounded-lg border border-amber-200">
            <p className="text-sm text-amber-800">
              <strong>Important :</strong> Les signalements sont traités sous 24-48h. 
              Merci de fournir une description claire et précise.
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button 
            variant="outline" 
            onClick={() => handleOpenChange(false)}
            disabled={isSubmitting}
          >
            Annuler
          </Button>
          <Button 
            onClick={handleSubmit}
            disabled={!raison.trim() || raison.trim().length < 10 || isSubmitting}
            className="bg-red-600 hover:bg-red-700"
          >
            {isSubmitting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Envoi...
              </>
            ) : (
              "Envoyer le signalement"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Composant pour les avis avec fonctionnalités de modération
function BusinessReviewsManagement({ business }: { business: BusinessDetails }) {
  const { toast } = useToast();
  const [avis, setAvis] = useState<Avis[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'reported' | 'approved' | 'pending'>('all');
  
  // États pour le modal de signalement
  const [signalementModalOpen, setSignalementModalOpen] = useState(false);
  const [avisEnCoursDeSignalement, setAvisEnCoursDeSignalement] = useState<number | null>(null);

  useEffect(() => {
    if (business.avis) {
      setAvis(business.avis.map(avis => ({
        ...avis,
        userLiked: false,
        userDisliked: false,
        userReported: false,
        showReponses: false,
        nouvelleReponse: ''
      })));
    }
  }, [business.avis]);

  // Filtrer les avis
  const filteredAvis = avis.filter(avisItem => {
    const matchesSearch = avisItem.auteur.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         avisItem.commentaire.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = 
      filterStatus === 'all' ||
      (filterStatus === 'reported' && avisItem.signale) ||
      (filterStatus === 'approved' && avisItem.approuve) ||
      (filterStatus === 'pending' && !avisItem.approuve && !avisItem.signale);

    return matchesSearch && matchesFilter;
  });

  const handleLike = async (avisId: number) => {
    try {
      const response = await fetch(`/api/avis/${avisId}/interactions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          utilisateurId: 1,
          type: 'LIKE' 
        })
      });

      if (response.ok) {
        const data = await response.json();
        setAvis(prev => prev.map(a => 
          a.id === avisId 
            ? { 
                ...a, 
                likes: data.counts.likes,
                dislikes: data.counts.dislikes,
                userLiked: !a.userLiked,
                userDisliked: false
              }
            : a
        ));
        Swal.fire({
          title: 'Like ajouté',
          text: 'Merci pour votre feedback',
          icon: 'success',
          timer: 2000,
          showConfirmButton: false
        });
      }
    } catch (error) {
      Swal.fire({
        title: 'Erreur',
        text: "Impossible d'ajouter le like",
        icon: 'error',
        confirmButtonText: 'OK'
      });
    }
  };

  const handleDislike = async (avisId: number) => {
    try {
      const response = await fetch(`/api/avis/${avisId}/interactions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          utilisateurId: 1,
          type: 'DISLIKE' 
        })
      });

      if (response.ok) {
        const data = await response.json();
        setAvis(prev => prev.map(a => 
          a.id === avisId 
            ? { 
                ...a, 
                likes: data.counts.likes,
                dislikes: data.counts.dislikes,
                userDisliked: !a.userDisliked,
                userLiked: false
              }
            : a
        ));
        Swal.fire({
          title: 'Dislike ajouté',
          text: 'Merci pour votre feedback',
          icon: 'success',
          timer: 2000,
          showConfirmButton: false
        });
      }
    } catch (error) {
      Swal.fire({
        title: 'Erreur',
        text: "Impossible d'ajouter le dislike",
        icon: 'error',
        confirmButtonText: 'OK'
      });
    }
  };

  const handleApproveReview = async (avisId: number) => {
    try {
      const response = await fetch(`/api/avis/${avisId}/approve`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' }
      });

      if (response.ok) {
        setAvis(prev => prev.map(a => 
          a.id === avisId ? { ...a, approuve: true, signale: false } : a
        ));
        Swal.fire({
          title: 'Avis approuvé',
          text: "L'avis a été approuvé avec succès",
          icon: 'success',
          timer: 2000,
          showConfirmButton: false
        });
      }
    } catch (error) {
      Swal.fire({
        title: 'Erreur',
        text: "Impossible d'approuver l'avis",
        icon: 'error',
        confirmButtonText: 'OK'
      });
    }
  };

  const handleRejectReview = async (avisId: number) => {
    try {
      const response = await fetch(`/api/avis/${avisId}/reject`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' }
      });

      if (response.ok) {
        setAvis(prev => prev.map(a => 
          a.id === avisId ? { ...a, approuve: false } : a
        ));
        Swal.fire({
          title: 'Avis rejeté',
          text: "L'avis a été rejeté",
          icon: 'success',
          timer: 2000,
          showConfirmButton: false
        });
      }
    } catch (error) {
      Swal.fire({
        title: 'Erreur',
        text: "Impossible de rejeter l'avis",
        icon: 'error',
        confirmButtonText: 'OK'
      });
    }
  };

  const handleDeleteReview = async (avisId: number) => {
    const result = await Swal.fire({
      title: 'Êtes-vous sûr ?',
      text: "Cette action est irréversible !",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Oui, supprimer !',
      cancelButtonText: 'Annuler'
    });

    if (!result.isConfirmed) {
      return;
    }

    try {
      const response = await fetch(`/api/avis/${avisId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        setAvis(prev => prev.filter(a => a.id !== avisId));
        Swal.fire({
          title: 'Avis supprimé',
          text: "L'avis a été supprimé avec succès",
          icon: 'success',
          timer: 2000,
          showConfirmButton: false
        });
      }
    } catch (error) {
      Swal.fire({
        title: 'Erreur',
        text: "Impossible de supprimer l'avis",
        icon: 'error',
        confirmButtonText: 'OK'
      });
    }
  };

  const handleOpenSignalementModal = (avisId: number) => {
    setAvisEnCoursDeSignalement(avisId);
    setSignalementModalOpen(true);
  };

  const handleCloseSignalementModal = () => {
    setSignalementModalOpen(false);
    setAvisEnCoursDeSignalement(null);
  };

  const handleSignalementSubmitted = () => {
    if (avisEnCoursDeSignalement) {
      setAvis(prev => prev.map(a => 
        a.id === avisEnCoursDeSignalement ? { ...a, userReported: true, signale: true } : a
      ));
    }
  };

  const handleReport = async (avisId: number) => {
    handleOpenSignalementModal(avisId);
  };

  const toggleReponses = (avisId: number) => {
    setAvis(prev => prev.map(a => 
      a.id === avisId ? { ...a, showReponses: !a.showReponses } : a
    ));
  };

  const ajouterReponse = async (avisId: number) => {
    const avisCible = avis.find(a => a.id === avisId);
    
    if (!avisCible?.nouvelleReponse) {
      Swal.fire({
        title: 'Erreur', 
        text: "Veuillez écrire votre réponse", 
        icon: 'error',
        confirmButtonText: 'OK'
      });
      return;
    }

    try {
      const response = await fetch(`/api/avis/${avisId}/reponses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contenu: avisCible.nouvelleReponse,
          auteur: business.nom, // Utilise le nom de l'entreprise comme auteur
          utilisateurId: 1,
          estAdmin: true
        })
      });

      if (response.ok) {
        const data = await response.json();
        
        setAvis(prev => prev.map(a => 
          a.id === avisId 
            ? { 
                ...a, 
                reponses: [...a.reponses, data.reponse],
                nouvelleReponse: '',
                showReponses: true
              }
            : a
        ));
        
        Swal.fire({
          title: 'Réponse publiée', 
          text: `Votre réponse a été publiée au nom de ${business.nom}`,
          icon: 'success',
          timer: 2000,
          showConfirmButton: false
        });
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors de l\'ajout de la réponse');
      }
    } catch (error) {
      console.error('Erreur ajout réponse:', error);
      Swal.fire({
        title: 'Erreur', 
        text: "Impossible d'ajouter la réponse", 
        icon: 'error',
        confirmButtonText: 'OK'
      });
    }
  };

  const handleNouvelleReponseChange = (avisId: number, valeur: string) => {
    setAvis(prev => prev.map(a => 
      a.id === avisId ? { ...a, nouvelleReponse: valeur } : a
    ));
  };

  return (
    <>
      <div className="space-y-6">
        {/* Filtres et recherche */}
            <div className="flex justify-between ">
            {/* Navigation */}
                <div className="flex items-center gap-4 mb-8">
                    <Link href="/profile">
                    <Button variant="ghost" className="gap-2">
                        <ArrowLeft className="w-4 h-4" />
                        Retour au profil
                    </Button>
                    </Link>
                </div>
                <div className="flex flex-col md:flex-row gap-4 w-full">
                    <div className="relative flex-1">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                        type="search"
                        placeholder="Rechercher dans les avis..."
                        className="pl-8"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                        <Button variant="outline" className="flex items-center gap-2">
                            <Filter className="w-4 h-4" />
                            {filterStatus === 'all' ? 'Tous les avis' : 
                            filterStatus === 'reported' ? 'Signalés' :
                            filterStatus === 'approved' ? 'Approuvés' : 'En attente'}
                        </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                        <DropdownMenuItem onClick={() => setFilterStatus('all')}>
                            Tous les avis
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setFilterStatus('reported')}>
                            Avis signalés
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setFilterStatus('approved')}>
                            Avis approuvés
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setFilterStatus('pending')}>
                            En attente
                        </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>

        {/* Liste des avis */}
        <div className="">
          <div className="px-10 from-primary/5 to-accent/5">
            <CardTitle className="text-2xl">
              Avis clients ({filteredAvis.length})
            </CardTitle>
          </div>
          <CardContent className="p-6">
            {filteredAvis.length > 0 ? (
              <div className="space-y-8">
                {filteredAvis.map((avisItem) => (
                  <div key={avisItem.id} className="border-b last:border-b-0 pb-8 last:pb-0">
                    <div className="flex items-start gap-4">
                      <Avatar>
                        <AvatarFallback>
                          {avisItem.auteur?.charAt(0)?.toUpperCase() || 'A'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold">{avisItem.auteur || 'Anonyme'}</h4>
                            <span className="text-sm text-muted-foreground">•</span>
                            <span className="text-sm text-muted-foreground">
                              {new Date(avisItem.datePublication).toLocaleDateString('fr-FR')}
                            </span>
                            
                            {/* Badges de statut */}
                            {avisItem.signale && (
                              <Badge variant="destructive" className="text-xs">
                                <Flag className="h-3 w-3 mr-1" />
                                Signalé
                              </Badge>
                            )}
                            {avisItem.approuve && (
                              <Badge variant="default" className="text-xs bg-green-100 text-green-800">
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Approuvé
                              </Badge>
                            )}
                            {!avisItem.approuve && !avisItem.signale && (
                              <Badge variant="outline" className="text-xs">
                                En attente
                              </Badge>
                            )}
                          </div>

                          {/* Menu d'actions pour le propriétaire */}
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              {!avisItem.approuve && (
                                <DropdownMenuItem onClick={() => handleApproveReview(avisItem.id)}>
                                  <CheckCircle className="w-4 h-4 mr-2" />
                                  Approuver
                                </DropdownMenuItem>
                              )}
                              {avisItem.approuve && (
                                <DropdownMenuItem onClick={() => handleRejectReview(avisItem.id)}>
                                  <XCircle className="w-4 h-4 mr-2" />
                                  Désapprouver
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuItem onClick={() => handleReport(avisItem.id)}>
                                <Flag className="w-4 h-4 mr-2" />
                                Signaler
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem 
                                onClick={() => handleDeleteReview(avisItem.id)}
                                className="text-red-600"
                              >
                                <XCircle className="w-4 h-4 mr-2" />
                                Supprimer
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                        
                        <div className="flex items-center gap-1 mb-3">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`h-5 w-5 ${
                                i < avisItem.note 
                                  ? "fill-yellow-400 text-yellow-400" 
                                  : "text-gray-300"
                              }`}
                            />
                          ))}
                          <span className="ml-2 text-sm font-medium">{avisItem.note}/5</span>
                        </div>

                        <p className="text-muted-foreground mb-4 leading-relaxed">
                          {avisItem.commentaire}
                        </p>

                        {/* Actions d'interaction */}
                        <div className="flex items-center gap-6 text-sm text-muted-foreground mb-4">
                          <button 
                            onClick={() => handleLike(avisItem.id)}
                            className={`flex items-center gap-2 p-2 rounded-lg transition-colors ${
                              avisItem.userLiked 
                                ? 'text-blue-600 bg-blue-50' 
                                : 'hover:text-blue-600 hover:bg-blue-50'
                            }`}
                          >
                            <ThumbsUp className="h-4 w-4" />
                            <span>Utile ({avisItem.likes})</span>
                          </button>
                          
                          <button 
                            onClick={() => handleDislike(avisItem.id)}
                            className={`flex items-center gap-2 p-2 rounded-lg transition-colors ${
                              avisItem.userDisliked 
                                ? 'text-red-600 bg-red-50' 
                                : 'hover:text-red-600 hover:bg-red-50'
                            }`}
                          >
                            <ThumbsDown className="h-4 w-4" />
                            <span>Pas utile ({avisItem.dislikes})</span>
                          </button>

                          <button 
                            onClick={() => toggleReponses(avisItem.id)}
                            className="flex items-center gap-2 p-2 rounded-lg hover:text-primary hover:bg-primary/10 transition-colors"
                          >
                            <Reply className="h-4 w-4" />
                            <span>Répondre ({avisItem.reponses.length})</span>
                          </button>
                        </div>

                        {/* Réponses existantes */}
                        {avisItem.reponses.length > 0 && (
                          <div className="mt-4 space-y-3">
                            {avisItem.reponses.map((reponse) => (
                              <div key={reponse.id} className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg">
                                <Avatar className="h-8 w-8">
                                  <AvatarFallback className="text-xs">
                                    {reponse.auteur?.charAt(0)?.toUpperCase() || 'R'}
                                  </AvatarFallback>
                                </Avatar>
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-1">
                                    <span className="font-medium text-sm">{reponse.auteur}</span>
                                    {reponse.estAdmin && (
                                      <Badge variant="secondary" className="text-xs">Propriétaire</Badge>
                                    )}
                                    <span className="text-xs text-muted-foreground">
                                      {new Date(reponse.dateCreation).toLocaleDateString('fr-FR')}
                                    </span>
                                  </div>
                                  <p className="text-sm text-muted-foreground">{reponse.contenu}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Formulaire de réponse */}
                        {avisItem.showReponses && (
                          <div className="mt-4 p-4 bg-muted/20 rounded-lg">
                            <div className="space-y-3">
                              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                                <span>✅ Vous répondez en tant que : <strong>{business.nom}</strong></span>
                              </div>
                              <Textarea
                                placeholder={`Votre réponse en tant que propriétaire de ${business.nom}...`}
                                value={avisItem.nouvelleReponse || ''}
                                onChange={(e) => handleNouvelleReponseChange(avisItem.id, e.target.value)}
                                rows={3}
                              />
                              <div className="flex justify-end gap-2">
                                <Button 
                                  variant="outline" 
                                  onClick={() => toggleReponses(avisItem.id)}
                                >
                                  Annuler
                                </Button>
                                <Button 
                                  onClick={() => ajouterReponse(avisItem.id)}
                                  disabled={!avisItem.nouvelleReponse}
                                >
                                  <Send className="h-4 w-4 mr-2" />
                                  Publier la réponse
                                </Button>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <MessageCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
                <h3 className="text-2xl font-semibold mb-2">Aucun avis trouvé</h3>
                <p className="text-muted-foreground text-lg mb-6">
                  {searchTerm || filterStatus !== 'all' 
                    ? 'Aucun avis ne correspond à vos critères de recherche.'
                    : 'Aucun avis pour le moment.'
                  }
                </p>
              </div>
            )}
          </CardContent>
        </div>
      </div>

      {/* Modal de signalement */}
      <SignalementModal
        avisId={avisEnCoursDeSignalement || 0}
        auteurAvis={avis.find(a => a.id === avisEnCoursDeSignalement)?.auteur || 'Cet utilisateur'}
        open={signalementModalOpen}
        onOpenChange={setSignalementModalOpen}
        onSignalementSubmitted={handleSignalementSubmitted}
      />
    </>
  );
}

export default function BusinessReviewsManagementPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [business, setBusiness] = useState<BusinessDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBusinessDetails = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/entreprises/${id}`);
        
        if (!response.ok) {
          if (response.status === 404) {
            throw new Error('Entreprise non trouvée');
          }
          throw new Error(`Erreur ${response.status} lors du chargement`);
        }
        
        const data = await response.json();
        setBusiness(data.entreprise);
      } catch (err) {
        console.error('Error fetching business:', err);
        setError(err instanceof Error ? err.message : 'Une erreur est survenue');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchBusinessDetails();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-br from-background to-muted/20">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-8 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-lg text-muted-foreground">Chargement des avis...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !business) {
    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-br from-background to-muted/20">
        {/*<Header />*/}
        <main className="flex-1 container mx-auto px-4 py-8 flex flex-col items-center justify-center">
          <div className="text-center max-w-md">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-red-100 mb-6">
              <span className="text-3xl">⚠️</span>
            </div>
            <h2 className="text-2xl font-bold mb-2">Erreur</h2>
            <p className="text-red-500 mb-6 text-lg">{error || "Entreprise non trouvée"}</p>
            <Link href="/profile">
              <Button size="lg" className="gap-2">
                <ArrowLeft className="w-5 h-5" />
                Retour au profil
              </Button>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-background to-muted/20">
       {/*<Header />*/}
      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 py-8">
          {/* Contenu principal */}
          <BusinessReviewsManagement business={business} />
        </div>
      </main>
      <Footer />
    </div>
  );
}