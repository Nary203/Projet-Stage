//app/entreprises/[id]/page.tsx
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
  Clock, 
  Phone, 
  Mail, 
  Globe, 
  ArrowLeft, 
  MessageCircle,
  Share2,
  ThumbsUp,
  ThumbsDown,
  Flag,
  Reply,
  Send,
  Copy,
  Check,
  Heart,Link as LinkIcon
} from "lucide-react";
import Link from 'next/link';
import { ReviewModal } from "@/components/review-modal";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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

interface BusinessDetails {
  id: number;
  nom: string;
  categorie: string;
  ville: string;
  rating: number;
  reviewCount: number;
  image: string;
  description: string;
  isOpen: boolean;
  telephone?: string;
  email?: string;
  siteWeb?: string;
  adresse?: string;
  horaires?: { [key: string]: string };
  avis?: Avis[];
  features?: string[];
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

const days = [
  { key: 'lundi', label: 'Lundi' },
  { key: 'mardi', label: 'Mardi' },
  { key: 'mercredi', label: 'Mercredi' },
  { key: 'jeudi', label: 'Jeudi' },
  { key: 'vendredi', label: 'Vendredi' },
  { key: 'samedi', label: 'Samedi' },
  { key: 'dimanche', label: 'Dimanche' }
];

// Fonction pour déterminer si l'image est base64
const isBase64Image = (str: string) => {
  return str && str.startsWith('data:image/');
}

// Fonction pour générer le message de partage personnalisé
const generateShareMessage = (business: BusinessDetails): string => {
  const baseUrl = typeof window !== 'undefined' 
    ? `${window.location.origin}/entreprises/${business.id}`
    : '';

  // Déterminer le type de service basé sur la catégorie
  let serviceDescription = '';
  
  switch (business.categorie.toLowerCase()) {
    case 'restauration':
      serviceDescription = 'vous offre une expérience culinaire exceptionnelle avec des plats délicieux et un service de qualité';
      break;
    case 'commerce':
      serviceDescription = 'vous propose une large gamme de produits de qualité avec des prix compétitifs';
      break;
    case 'services':
      serviceDescription = 'vous offre des services professionnels de haute qualité adaptés à vos besoins';
      break;
    case 'industrie':
      serviceDescription = 'vous propose des solutions industrielles innovantes et fiables';
      break;
    case 'artisanat':
      serviceDescription = 'vous offre des créations artisanales uniques et de qualité';
      break;
    case 'technologie':
      serviceDescription = 'vous propose des services technologiques avancés et des solutions innovantes';
      break;
    case 'santé':
      serviceDescription = 'vous offre des soins de santé de qualité avec un personnel professionnel';
      break;
    case 'éducation':
      serviceDescription = 'vous propose des services éducatifs de qualité pour votre développement';
      break;
    case 'automobile':
      serviceDescription = 'vous offre des services automobiles complets avec des offres attractives';
      break;
    case 'immobilier':
      serviceDescription = 'vous propose des solutions immobilières adaptées à vos besoins';
      break;
    case 'beauté & coiffure':
      serviceDescription = 'vous offre des services de beauté et coiffure pour sublimer votre apparence';
      break;
    case 'mode & vêtements':
      serviceDescription = 'vous propose les dernières tendances mode avec des collections exclusives';
      break;
    default:
      serviceDescription = `vous offre des services de ${business.categorie.toLowerCase()} de qualité avec des offres avantageuses`;
  }

  const ratingText = business.rating > 0 
    ? ` ⭐ Note: ${business.rating}/5 (${business.reviewCount} avis) - Fortement recommandé !`
    : ' - Nouvelle entreprise prometteuse !';

  const addressText = business.adresse 
    ? `📍 ${business.adresse}, ${business.ville}`
    : `📍 ${business.ville}`;

  return `🌟 *Nous sommes heureux de partager avec vous !* 🌟

🏢 *${business.nom}*
${addressText}

${business.description || serviceDescription}

${ratingText}

💫 *Découvrez leurs services exceptionnels :*
${business.features && business.features.length > 0 
  ? business.features.map(feature => `✅ ${feature}`).join('\n')
  : '✨ Service personnalisé de qualité\n✨ Professionnalisme garantie\n✨ Satisfaction client assurée'
}

📞 *Contactez-les dès maintenant :*
${business.telephone ? `Téléphone: ${business.telephone}\n` : ''}${business.siteWeb ? `Site web: ${business.siteWeb}` : ''}

🔗 *Visitez leur page pour plus d'informations :*
${baseUrl}

*Recommandé avec ❤️ par notre communauté*`;
};

// Composant de partage
function ShareButton({ business }: { business: BusinessDetails }) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  // URL de partage
  const shareUrl = typeof window !== 'undefined' 
    ? `${window.location.origin}/entreprises/${business.id}`
    : '';

  // Texte de partage personnalisé
  const shareText = generateShareMessage(business);

  // Fonction pour partager sur WhatsApp
  const shareOnWhatsApp = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
    window.open(url, '_blank');
    toast({
      title: "Partage WhatsApp",
      description: "Ouverture de WhatsApp...",
    });
  };

  // Fonction pour partager sur Facebook
  const shareOnFacebook = () => {
    const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(shareText)}`;
    window.open(url, '_blank');
    toast({
      title: "Partage Facebook",
      description: "Ouverture de Facebook...",
    });
  };

  // Fonction pour partager sur Twitter
  const shareOnTwitter = () => {
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;
    window.open(url, '_blank');
    toast({
      title: "Partage Twitter",
      description: "Ouverture de Twitter...",
    });
  };

  // Fonction pour partager sur LinkedIn
  const shareOnLinkedIn = () => {
    const url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`;
    window.open(url, '_blank');
    toast({
      title: "Partage LinkedIn",
      description: "Ouverture de LinkedIn...",
    });
  };

  // Fonction pour partager par email
  const shareByEmail = () => {
    const subject = `Découvrez ${business.nom} - ${business.categorie} à ${business.ville}`;
    const body = shareText;
    const url = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = url;
  };

  // Fonction pour copier le message de partage
  const copyShareMessage = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      toast({
        title: "Message copié !",
        description: "Le message de partage a été copié dans le presse-papier",
      });
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast({
        title: "Erreur",
        description: "Impossible de copier le message",
        variant: "destructive"
      });
    }
  };

  // Fonction pour copier le lien
  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast({
        title: "Lien copié !",
        description: "Le lien a été copié dans le presse-papier",
      });
    } catch (err) {
      toast({
        title: "Erreur",
        description: "Impossible de copier le lien",
        variant: "destructive"
      });
    }
  };

  // Fonction pour partager via l'API Web Share (mobile)
  const shareNative = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${business.nom} - ${business.categorie}`,
          text: shareText,
          url: shareUrl,
        });
      } catch (err) {
        // L'utilisateur a annulé le partage
        console.log('Partage annulé');
      }
    } else {
      // Fallback: ouvrir le modal de partage
      document.getElementById('share-modal')?.click();
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="secondary" size="sm" id="share-modal" className="bg-blue-600 hover:bg-blue-700 text-white">
            <Share2 className="h-4 w-4 mr-2" />
            Partager
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64">
          <DropdownMenuItem onClick={shareNative} className="cursor-pointer flex items-center gap-2">
            <Share2 className="h-4 w-4" />
            <div>
              <div className="font-medium">Partager via...</div>
              <div className="text-xs text-muted-foreground">Options natives du système</div>
            </div>
          </DropdownMenuItem>
          
          <DropdownMenuItem onClick={shareOnWhatsApp} className="cursor-pointer flex items-center gap-2">
            <div className="w-6 h-6 bg-green-500 rounded flex items-center justify-center">
              <span className="text-white text-xs font-bold">W</span>
            </div>
            <div>
              <div className="font-medium">WhatsApp</div>
              <div className="text-xs text-muted-foreground">Partager avec contacts</div>
            </div>
          </DropdownMenuItem>
          
          <DropdownMenuItem onClick={shareOnFacebook} className="cursor-pointer flex items-center gap-2">
            <div className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center">
              <span className="text-white text-xs font-bold">f</span>
            </div>
            <div>
              <div className="font-medium">Facebook</div>
              <div className="text-xs text-muted-foreground">Partager sur votre profil</div>
            </div>
          </DropdownMenuItem>
          
          <DropdownMenuItem onClick={shareOnTwitter} className="cursor-pointer flex items-center gap-2">
            <div className="w-6 h-6 bg-blue-400 rounded flex items-center justify-center">
              <span className="text-white text-xs font-bold">𝕏</span>
            </div>
            <div>
              <div className="font-medium">Twitter</div>
              <div className="text-xs text-muted-foreground">Partager dans un tweet</div>
            </div>
          </DropdownMenuItem>
          
          <DropdownMenuItem onClick={shareOnLinkedIn} className="cursor-pointer flex items-center gap-2">
            <div className="w-6 h-6 bg-blue-700 rounded flex items-center justify-center">
              <span className="text-white text-xs font-bold">in</span>
            </div>
            <div>
              <div className="font-medium">LinkedIn</div>
              <div className="text-xs text-muted-foreground">Partager professionnellement</div>
            </div>
          </DropdownMenuItem>
          
          <DropdownMenuItem onClick={shareByEmail} className="cursor-pointer flex items-center gap-2">
            <Mail className="h-4 w-4" />
            <div>
              <div className="font-medium">Email</div>
              <div className="text-xs text-muted-foreground">Envoyer par email</div>
            </div>
          </DropdownMenuItem>

          <DropdownMenuItem onClick={copyShareMessage} className="cursor-pointer flex items-center gap-2">
            {copied ? (
              <Check className="h-4 w-4 text-green-600" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
            <div>
              <div className="font-medium">{copied ? 'Message copié !' : 'Copier le message'}</div>
              <div className="text-xs text-muted-foreground">Texte complet de partage</div>
            </div>
          </DropdownMenuItem>

          <DropdownMenuItem onClick={copyToClipboard} className="cursor-pointer flex items-center gap-2">
              <LinkIcon className="h-4 w-4" />
            <div>
              <div className="font-medium">Copier le lien</div>
              <div className="text-xs text-muted-foreground">Lien vers cette page</div>
            </div>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}

// Composant pour l'en-tête de l'entreprise
function BusinessHeader({ business }: { business: BusinessDetails }) {
  const imageSrc = business.image
    ? business.image 
    : null;

  const headerStyle = imageSrc 
    ? {
        backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)), url(${imageSrc})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }
    : {
        background: 'linear-gradient(to right, hsl(var(--primary) / 0.1), hsl(var(--accent) / 0.1))',
      };

  return (
    <div 
      className="relative border-b min-h-[400px] flex items-center"
      style={headerStyle}
    >
      {imageSrc && <div className="absolute inset-0 bg-black/20"></div>}
      
      <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                  {business.categorie}
                </Badge>
                <Badge variant={business.isOpen ? "default" : "secondary"} className="bg-green-600">
                  <Clock className="h-3 w-3 mr-1" />
                  {business.isOpen ? 'Ouvert' : 'Fermé'}
                </Badge>
              </div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2">{business.nom}</h1>
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400"/>
                  <span className="font-medium">{business.rating || 0}</span>
                  <span>({business.reviewCount} avis)</span>
                </div>
                <div className="flex items-center gap-1">
                  <MapPin className="h-4 w-4"/>
                  <span>{business.ville}</span>
                </div>
              </div>

              {business.features && business.features.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-6">
                  {business.features.map((feature) => (
                    <Badge key={feature} variant="outline" className="bg-white/20 border-white/30 text-white">
                      {feature}
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <div className="flex gap-2">
              <ShareButton business={business} />
              <ReviewModal 
                businessId={business.id}
                businessName={business.nom}
                onReviewSubmitted={() => window.location.reload()}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Composant pour les informations de l'entreprise
function BusinessInfo({ business }: { business: BusinessDetails }) {
  return (
    <div className="space-y-6">
      <Card className="shadow-lg border-0">
        <div className="px-10">
          <CardTitle className="text-2xl">Informations</CardTitle>
        </div>
        <CardContent className="p-6 space-y-4">
          {business.adresse && (
            <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
              <MapPin className="h-5 w-5 mt-1 text-primary flex-shrink-0" />
              <div>
                <span className="font-medium block">Adresse</span>
                <span className="text-sm text-muted-foreground">{business.adresse}, {business.ville}</span>
              </div>
            </div>
          )}

          {business.telephone && (
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <Phone className="h-5 w-5 text-primary flex-shrink-0" />
              <div>
                <span className="font-medium block">Téléphone</span>
                <a href={`tel:${business.telephone}`} className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  {business.telephone}
                </a>
              </div>
            </div>
          )}

          {business.email && (
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <Mail className="h-5 w-5 text-primary flex-shrink-0" />
              <div>
                <span className="font-medium block">Email</span>
                <a href={`mailto:${business.email}`} className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  {business.email}
                </a>
              </div>
            </div>
          )}

          {business.siteWeb && (
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <Globe className="h-5 w-5 text-primary flex-shrink-0" />
              <div>
                <span className="font-medium block">Site Web</span>
                <a 
                  href={business.siteWeb.startsWith('http') ? business.siteWeb : `https://${business.siteWeb}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-primary hover:underline"
                >
                  {business.siteWeb}
                </a>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {business.horaires && (
        <Card className="shadow-lg border-0">
          <CardHeader className="bg-gradient-to-r from-primary/5 to-accent/5">
            <CardTitle className="flex items-center gap-2 text-2xl">
              <Clock className="h-5 w-5" />
              Horaires d'ouverture
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-3">
              {days.map((day) => (
                business.horaires && business.horaires[day.key] && (
                  <div key={day.key} className="flex justify-between items-center p-2 rounded-lg even:bg-muted/30">
                    <span className="font-medium text-muted-foreground">{day.label}</span>
                    <span className="font-semibold">{business.horaires[day.key]}</span>
                  </div>
                )
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="shadow-lg border-0">
        <div className="px-10">
          <CardTitle className="text-2xl">À propos</CardTitle>
        </div>
        <CardContent className="p-6">
          <p className="text-muted-foreground mb-6 leading-relaxed">{business.description}</p>
          
          {business.features && business.features.length > 0 && (
            <div>
              <h4 className="font-semibold mb-3">Services & Équipements</h4>
              <div className="flex flex-wrap gap-2">
                {business.features.map((feature) => (
                  <Badge key={feature} variant="secondary" className="text-sm px-3 py-1 bg-primary/10 text-primary">
                    {feature}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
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
      const utilisateurId = 1; // À remplacer par l'ID utilisateur connecté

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
        toast({
          title: "Signalement envoyé",
          description: "Merci pour votre vigilance. Notre équipe va examiner ce contenu."
        });
        onSignalementSubmitted();
        onOpenChange(false);
        resetForm();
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

// Composant pour les avis avec interactions
function BusinessReviews({ business }: { business: BusinessDetails }) {
  const { toast } = useToast();
  const [avis, setAvis] = useState<Avis[]>([]);
  const [reponseAuteur, setReponseAuteur] = useState('');
  
  // États pour le modal de signalement
  const [signalementModalOpen, setSignalementModalOpen] = useState(false);
  const [avisEnCoursDeSignalement, setAvisEnCoursDeSignalement] = useState<number | null>(null);

  useEffect(() => {
    if (business.avis) {
      // FILTRER : ne garder que les avis approuvés (approuve: true)
      const avisApprouves = business.avis
        .filter(avis => avis.approuve === true)
        .map(avis => ({
          ...avis,
          userLiked: false,
          userDisliked: false,
          userReported: false,
          showReponses: false,
          nouvelleReponse: ''
        }));
      
      setAvis(avisApprouves);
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
        toast({ title: "Like ajouté", description: "Merci pour votre feedback" });
      }
    } catch (error) {
      toast({ title: "Erreur", description: "Impossible d'ajouter le like", variant: "destructive" });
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
        toast({ title: "Dislike ajouté", description: "Merci pour votre feedback" });
      }
    } catch (error) {
      toast({ title: "Erreur", description: "Impossible d'ajouter le dislike", variant: "destructive" });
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
        a.id === avisEnCoursDeSignalement ? { ...a, userReported: true } : a
      ));
    }
  };

  const handleReport = async (avisId: number) => {
    // Ouvre le modal au lieu d'envoyer directement
    handleOpenSignalementModal(avisId);
  };

  const toggleReponses = (avisId: number) => {
    setAvis(prev => prev.map(a => 
      a.id === avisId ? { ...a, showReponses: !a.showReponses } : a
    ));
  };

  const ajouterReponse = async (avisId: number) => {
    const avisCible = avis.find(a => a.id === avisId);
    
    if (!avisCible?.nouvelleReponse || !reponseAuteur) {
      toast({ 
        title: "Erreur", 
        description: "Veuillez remplir tous les champs", 
        variant: "destructive" 
      });
      return;
    }

    try {
      const response = await fetch(`/api/avis/${avisId}/reponses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contenu: avisCible.nouvelleReponse,
          auteur: reponseAuteur,
          utilisateurId: 1 // À remplacer par l'ID de l'utilisateur connecté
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
        
        setReponseAuteur('');
        toast({ 
          title: "Réponse ajoutée", 
          description: "Votre réponse a été publiée" 
        });
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors de l\'ajout de la réponse');
      }
    } catch (error) {
      console.error('Erreur ajout réponse:', error);
      toast({ 
        title: "Erreur", 
        description: "Impossible d'ajouter la réponse", 
        variant: "destructive" 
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
        <Card className="shadow-lg border-0">
          <div className="px-10">
            <p className="text-2xl">Avis clients {/*({avis.length})*/}</p>
          </div>
          <CardContent className="p-6">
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
                          {/*<span className="ml-2 text-sm font-medium">{avisItem.note}/5</span>*/}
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
                          
                          {/*<button 
                            onClick={() => handleReport(avisItem.id)}
                            disabled={avisItem.userReported}
                            className={`flex items-center gap-2 p-2 rounded-lg transition-colors ${
                              avisItem.userReported 
                                ? 'text-orange-600 bg-orange-50 cursor-not-allowed' 
                                : 'hover:text-orange-600 hover:bg-orange-50'
                            }`}
                          >
                            <Flag className="h-4 w-4" />
                            <span>{avisItem.userReported ? 'Signalé' : 'Signaler'}</span>
                          </button>*/}

                          <button 
                            onClick={() => toggleReponses(avisItem.id)}
                            className="flex items-center gap-2 p-2 rounded-lg hover:text-primary hover:bg-primary/10 transition-colors"
                          >
                            <Reply className="h-4 w-4" />
                            <span>Répondre {/*({avisItem.reponses.length})*/}</span>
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
                        )}

                        {/* Formulaire de réponse */}
                        {avisItem.showReponses && (
                          <div className="mt-4 p-4 bg-muted/20 rounded-lg">
                            <div className="space-y-3">
                              <Input
                                placeholder="Votre nom"
                                value={reponseAuteur}
                                onChange={(e) => setReponseAuteur(e.target.value)}
                                className="max-w-xs"
                              />
                              <Textarea
                                placeholder="Votre réponse..."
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
                                  disabled={!avisItem.nouvelleReponse || !reponseAuteur}
                                >
                                  <Send className="h-4 w-4 mr-2" />
                                  Publier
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
                <h3 className="text-2xl font-semibold mb-2">Aucun avis pour le moment</h3>
                <p className="text-muted-foreground text-lg mb-6">
                  Soyez le premier à partager votre expérience avec {business.nom} !
                </p>
                <ReviewModal 
                  businessId={business.id}
                  businessName={business.nom}
                  onReviewSubmitted={() => window.location.reload()}
                />
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Modal de signalement */}
     { /*<SignalementModal
        avisId={avisEnCoursDeSignalement || 0}
        auteurAvis={avis.find(a => a.id === avisEnCoursDeSignalement)?.auteur || 'Cet utilisateur'}
        open={signalementModalOpen}
        onOpenChange={setSignalementModalOpen}
        onSignalementSubmitted={handleSignalementSubmitted}
      />*/}
    </>
  );
}

export default function BusinessDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [business, setBusiness] = useState<BusinessDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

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
            <p className="text-lg text-muted-foreground">Chargement des détails de l'entreprise...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !business) {
    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-br from-background to-muted/20">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-8 flex flex-col items-center justify-center">
          <div className="text-center max-w-md">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-red-100 mb-6">
              <span className="text-3xl">⚠️</span>
            </div>
            <h2 className="text-2xl font-bold mb-2">Erreur</h2>
            <p className="text-red-500 mb-6 text-lg">{error || "Entreprise non trouvée"}</p>
            <Link href="/">
              <Button size="lg" className="gap-2">
                <ArrowLeft className="w-5 h-5" />
                Retour à l'accueil
              </Button>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-background to-muted/20">
      <div className="max-w-7xl mx-auto px-4 pt-6">
        <Link href="/">
          <Button 
            variant="ghost" 
            className="mb-4 hover:bg-primary/10 hover:text-primary transition-colors gap-2"
            size="lg"
          >
            <ArrowLeft className="w-5 h-5" />
            Retour à l'accueil
          </Button>
        </Link>
      </div>
      
      <BusinessHeader business={business} />
      
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <BusinessReviews business={business} />
          </div>
          
          <div className="space-y-8">
            <BusinessInfo business={business} />
          </div>
        </div>
      </div>
      
      <Footer />
    </main>
  );
}