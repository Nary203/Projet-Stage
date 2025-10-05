// components/business-reviews.tsx
'use client';

import { useState, useEffect } from 'react';
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Star, ThumbsUp, ThumbsDown, Flag, Reply, MessageCircle, Send } from "lucide-react";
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

interface BusinessReviewsProps {
  business: {
    id: number;
    nom: string;
    reviewCount: number;
    avis?: Avis[];
  };
}

// Composant Modal de Signalement avec Input Texte
function SimpleSignalementModal({ 
  avisId, 
  auteurAvis,
  onSignalementSubmit,
  children 
}: { 
  avisId: number;
  auteurAvis: string;
  onSignalementSubmit: (avisId: number) => void;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [raison, setRaison] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async () => {
    if (!raison.trim()) {
      toast({
        title: "Erreur",
        description: "Veuillez saisir la raison du signalement",
        variant: "destructive"
      });
      return;
    }

    if (raison.trim().length < 10) {
      toast({
        title: "Raison trop courte",
        description: "Veuillez fournir une raison plus détaillée (au moins 10 caractères)",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/avis/${avisId}/signalement`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          raison: raison.trim(),
          utilisateurId: 1 // À remplacer par l'ID utilisateur connecté
        })
      });

      const data = await response.json();

      if (response.ok) {
        toast({
          title: "Signalement envoyé",
          description: "Merci pour votre vigilance. Notre équipe va examiner ce contenu."
        });
        onSignalementSubmit(avisId);
        setOpen(false);
        setRaison('');
      } else {
        throw new Error(data.error || `Erreur ${response.status}`);
      }
    } catch (error) {
      console.error('Erreur signalement:', error);
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : "Impossible d'envoyer le signalement",
        variant: "destructive"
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
    setOpen(newOpen);
  };

  return (
    <>
      <div onClick={() => setOpen(true)}>
        {children}
      </div>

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
    </>
  );
}

// Composant Modal de Réponse
function ReponseModal({
  open,
  onOpenChange,
  onSubmit,
  isLoading
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (contenu: string, auteur: string) => Promise<void>;
  isLoading: boolean;
}) {
  const [contenu, setContenu] = useState('');
  const [auteur, setAuteur] = useState('');
  const { toast } = useToast();

  const handleSubmit = async () => {
    if (!contenu.trim() || !auteur.trim()) {
      toast({
        title: "Erreur",
        description: "Veuillez remplir tous les champs",
        variant: "destructive"
      });
      return;
    }

    try {
      await onSubmit(contenu, auteur);
      setContenu('');
      setAuteur('');
      onOpenChange(false);
    } catch (error) {
      // L'erreur est déjà gérée dans le composant parent
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      setContenu('');
      setAuteur('');
    }
    onOpenChange(newOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle>Répondre à l'avis</DialogTitle>
          <DialogDescription>
            Partagez votre réponse à cet avis. Votre message sera visible par tous les visiteurs.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="auteur">Votre nom *</Label>
            <Input
              id="auteur"
              placeholder="Entrez votre nom"
              value={auteur}
              onChange={(e) => setAuteur(e.target.value)}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="contenu">Votre réponse *</Label>
            <Textarea
              id="contenu"
              placeholder="Écrivez votre réponse ici..."
              value={contenu}
              onChange={(e) => setContenu(e.target.value)}
              rows={4}
              className="resize-y"
            />
          </div>
        </div>

        <DialogFooter>
          <Button 
            variant="outline" 
            onClick={() => handleOpenChange(false)}
            disabled={isLoading}
          >
            Annuler
          </Button>
          <Button 
            onClick={handleSubmit}
            disabled={!contenu.trim() || !auteur.trim() || isLoading}
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Publication...
              </>
            ) : (
              <>
                <Send className="h-4 w-4 mr-2" />
                Publier la réponse
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Composant Liste des Réponses
function ReponsesList({ avisId }: { avisId: number }) {
  const [reponses, setReponses] = useState<ReponseAvis[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchReponses = async () => {
      try {
        const response = await fetch(`/api/avis/${avisId}/reponses`);
        if (response.ok) {
          const data = await response.json();
          setReponses(data.reponses || []);
        }
      } catch (error) {
        console.error('Erreur chargement réponses:', error);
        toast({
          title: "Erreur",
          description: "Impossible de charger les réponses",
          variant: "destructive"
        });
      } finally {
        setLoading(false);
      }
    };

    fetchReponses();
  }, [avisId, toast]);

  if (loading) {
    return (
      <div className="flex justify-center py-4">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (reponses.length === 0) {
    return (
      <div className="text-center py-4 text-muted-foreground">
        Aucune réponse pour le moment
      </div>
    );
  }

  return (
    <div className="mt-4 space-y-3">
      {reponses.map((reponse) => (
        <div key={reponse.id} className="flex items-start gap-3 p-4 bg-muted/30 rounded-lg">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="text-xs">
              {reponse.auteur?.charAt(0)?.toUpperCase() || 'R'}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="font-medium text-sm">{reponse.auteur}</span>
              {reponse.estAdmin && (
                <Badge variant="secondary" className="text-xs">Admin</Badge>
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
  );
}

export function BusinessReviews({ business }: BusinessReviewsProps) {
  const { toast } = useToast();
  const [avis, setAvis] = useState<Avis[]>([]);
  const [selectedAvisId, setSelectedAvisId] = useState<number | null>(null);
  const [isReponseModalOpen, setIsReponseModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [reponseAuteur, setReponseAuteur] = useState('');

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

  const handleLike = async (avisId: number) => {
    try {
      const response = await fetch(`/api/avis/${avisId}/interactions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          utilisateurId: 1, // À remplacer par l'ID de l'utilisateur connecté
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
        toast({ 
          title: "Like ajouté", 
          description: "Merci pour votre feedback" 
        });
      }
    } catch (error) {
      toast({ 
        title: "Erreur", 
        description: "Impossible d'ajouter le like", 
        variant: "destructive" 
      });
    }
  };

  const handleDislike = async (avisId: number) => {
    try {
      const response = await fetch(`/api/avis/${avisId}/interactions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          utilisateurId: 1, // À remplacer par l'ID de l'utilisateur connecté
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
        toast({ 
          title: "Dislike ajouté", 
          description: "Merci pour votre feedback" 
        });
      }
    } catch (error) {
      toast({ 
        title: "Erreur", 
        description: "Impossible d'ajouter le dislike", 
        variant: "destructive" 
      });
    }
  };

  const handleReport = async (avisId: number) => {
    // Cette fonction est appelée après un signalement réussi
    setAvis(prev => prev.map(a => 
      a.id === avisId ? { ...a, userReported: true } : a
    ));
  };

  const handleOpenReponseModal = (avisId: number) => {
    setSelectedAvisId(avisId);
    setIsReponseModalOpen(true);
  };

  const handleSubmitReponse = async (contenu: string, auteur: string) => {
    if (!selectedAvisId) return;

    try {
      setIsLoading(true);
      const response = await fetch(`/api/avis/${selectedAvisId}/reponses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contenu,
          auteur,
          utilisateurId: 1 // À remplacer par l'ID utilisateur connecté
        })
      });

      if (response.ok) {
        const data = await response.json();
        
        setAvis(prev => prev.map(a => 
          a.id === selectedAvisId 
            ? { 
                ...a, 
                reponses: [...a.reponses, data.reponse],
                showReponses: true
              }
            : a
        ));
        
        toast({ 
          title: "Réponse ajoutée", 
          description: "Votre réponse a été publiée" 
        });
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors de l\'ajout de la réponse');
      }
    } catch (error: any) {
      toast({ 
        title: "Erreur", 
        description: error.message || "Impossible d'ajouter la réponse", 
        variant: "destructive" 
      });
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const toggleReponses = (avisId: number) => {
    setAvis(prev => prev.map(a => 
      a.id === avisId ? { ...a, showReponses: !a.showReponses } : a
    ));
  };

  const renderStars = (note: number) => {
    return (
      <div className="flex items-center gap-1">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className={`w-4 h-4 ${
              i < note 
                ? "fill-yellow-400 text-yellow-400" 
                : "text-gray-300"
            }`}
          />
        ))}
        <span className="ml-2 text-sm font-medium">{note}/5</span>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Avis clients ({business.reviewCount})</CardTitle>
        </CardHeader>
        <CardContent>
          {avis.length > 0 ? (
            <div className="space-y-8">
              {avis.map((avisItem) => (
                <div key={avisItem.id} className="border-b last:border-b-0 pb-8 last:pb-0">
                  <div className="flex items-start gap-4">
                    <Avatar>
                      <AvatarFallback>
                        {avisItem.auteur?.charAt(0)?.toUpperCase() || 'A'}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-semibold">{avisItem.auteur || 'Anonyme'}</h4>
                        <span className="text-sm text-muted-foreground">•</span>
                        <span className="text-sm text-muted-foreground">
                          {new Date(avisItem.datePublication).toLocaleDateString('fr-FR')}
                        </span>
                        {avisItem.signale && (
                          <Badge variant="destructive" className="text-xs">
                            Signalé
                          </Badge>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-1 mb-3">
                        {renderStars(avisItem.note)}
                      </div>

                      <p className="text-muted-foreground mb-4 leading-relaxed">
                        {avisItem.commentaire}
                      </p>

                      {/* Actions d'interaction */}
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                        <button 
                          onClick={() => handleLike(avisItem.id)}
                          className={`flex items-center gap-2 p-2 rounded-lg transition-colors ${
                            avisItem.userLiked 
                              ? 'text-blue-600 bg-blue-50' 
                              : 'hover:text-blue-600 hover:bg-blue-50'
                          }`}
                        >
                          <ThumbsUp className="h-4 w-4" />
                          <span>Utile ({avisItem.likes || 0})</span>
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
                          <span>Pas utile ({avisItem.dislikes || 0})</span>
                        </button>
                        
                        <SimpleSignalementModal
                          avisId={avisItem.id}
                          auteurAvis={avisItem.auteur || 'Anonyme'}
                          onSignalementSubmit={handleReport}
                        >
                          <button 
                            className={`flex items-center gap-2 p-2 rounded-lg transition-colors ${
                              avisItem.userReported 
                                ? 'text-orange-600 bg-orange-50 cursor-not-allowed' 
                                : 'hover:text-orange-600 hover:bg-orange-50'
                            }`}
                          >
                            <Flag className="h-4 w-4" />
                            <span>{avisItem.userReported ? 'Signalé' : 'Signaler'}</span>
                          </button>
                        </SimpleSignalementModal>

                        <button 
                          onClick={() => handleOpenReponseModal(avisItem.id)}
                          className="flex items-center gap-2 p-2 rounded-lg hover:text-primary hover:bg-primary/10 transition-colors"
                        >
                          <Reply className="h-4 w-4" />
                          <span>Répondre ({avisItem.reponses.length})</span>
                        </button>

                        {avisItem.reponses.length > 0 && (
                          <button 
                            onClick={() => toggleReponses(avisItem.id)}
                            className="flex items-center gap-2 p-2 rounded-lg hover:text-primary hover:bg-primary/10 transition-colors"
                          >
                            <MessageCircle className="h-4 w-4" />
                            <span>{avisItem.showReponses ? 'Masquer' : 'Voir'} les réponses</span>
                          </button>
                        )}
                      </div>

                      {/* Réponses */}
                      {avisItem.showReponses && (
                        <ReponsesList avisId={avisItem.id} />
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <MessageCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
              <h3 className="text-2xl font-semibold mb-2">Aucun avis pour le moment</h3>
              <p className="text-muted-foreground text-lg mb-6">
                Soyez le premier à partager votre expérience avec {business.nom} !
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal de réponse */}
      <ReponseModal
        open={isReponseModalOpen}
        onOpenChange={setIsReponseModalOpen}
        onSubmit={handleSubmitReponse}
        isLoading={isLoading}
      />
    </div>
  );
}