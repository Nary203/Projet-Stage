// app/components/profile-tabs.tsx
'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  Star, 
  Plus, 
  Edit, 
  Trash2, 
  Search,
  Filter,
  Eye,
  MoreHorizontal,
  X,
  Upload,
  Image as ImageIcon,
  MessageSquare,
  AlertTriangle,
  Ban,
  Lock
} from "lucide-react"
import { useState, useMemo } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { useEntreprises } from "@/app/context/EntrepriseContext"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import Link from "next/link"
import Swal from 'sweetalert2'

// Configuration des limites d'image - HARMONISÉE À 10MB
const IMAGE_CONFIG = {
  MAX_SIZE: 10 * 1024 * 1024, // 10 Mo en bytes
  MAX_BASE64_LENGTH: 15 * 1024 * 1024, // ~15 Mo pour base64
  ALLOWED_TYPES: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']
}

// Fonction pour calculer le rating à partir des avis ACTIFS uniquement
const calculateRating = (entreprise: any): number => {
  // Filtrer seulement les avis actifs (approuvés)
  const avisActifs = entreprise.avis?.filter((avis: any) => avis.approuve === true) || [];
  
  if (avisActifs.length === 0) return 0;
  
  const total = avisActifs.reduce((sum: number, avis: any) => {
    return sum + (avis.note || 0);
  }, 0);
  
  return parseFloat((total / avisActifs.length).toFixed(1));
};

// Fonction pour compter le nombre d'avis ACTIFS
const countActiveReviews = (entreprise: any): number => {
  return entreprise.avis?.filter((avis: any) => avis.approuve === true).length || 0;
};

// Fonction utilitaire pour afficher des alertes SweetAlert2
const showAlert = {
  success: (title: string, text?: string) => {
    return Swal.fire({
      title,
      text,
      icon: 'success',
      confirmButtonColor: '#3085d6',
    });
  },

  error: (title: string, text?: string) => {
    return Swal.fire({
      title,
      text,
      icon: 'error',
      confirmButtonColor: '#d33',
    });
  },

  warning: (title: string, text?: string) => {
    return Swal.fire({
      title,
      text,
      icon: 'warning',
      confirmButtonColor: '#f59e0b',
    });
  },

  info: (title: string, text?: string) => {
    return Swal.fire({
      title,
      text,
      icon: 'info',
      confirmButtonColor: '#3b82f6',
    });
  },

  confirm: (title: string, text?: string) => {
    return Swal.fire({
      title,
      text,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Oui, supprimer',
      cancelButtonText: 'Annuler',
      reverseButtons: true,
    });
  },

  imageError: (message: string) => {
    return Swal.fire({
      title: 'Erreur image',
      text: message,
      icon: 'error',
      confirmButtonColor: '#d33',
    });
  }
};

// Composant pour ajouter/modifier une entreprise
function EntrepriseForm({ entreprise, onSave, onCancel, mode = "edit" }: { 
  entreprise?: any, 
  onSave: (data: any) => void, 
  onCancel: () => void,
  mode?: "view" | "edit" | "create"
}) {
  const [formData, setFormData] = useState({
    nom: entreprise?.nom || '',
    categorie: entreprise?.categorie || '',
    description: entreprise?.description || '',
    adresse: entreprise?.adresse || '',
    siteWeb: entreprise?.siteWeb || '',
    telephone: entreprise?.telephone || '',
    ville: entreprise?.ville || '',
    codePostal: entreprise?.codePostal || '',
    email: entreprise?.email || '',
    image: entreprise?.image || ''
  })
  const [imagePreview, setImagePreview] = useState(entreprise?.image || '')
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)

  // Fonction pour convertir une image en base64 avec progression
  const convertToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onprogress = (event) => {
        if (event.lengthComputable) {
          const progress = (event.loaded / event.total) * 100;
          setUploadProgress(Math.round(progress));
        }
      };
      
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
      reader.readAsDataURL(file);
    });
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Vérification du type de fichier
    if (!IMAGE_CONFIG.ALLOWED_TYPES.includes(file.type)) {
      showAlert.imageError(`Veuillez sélectionner une image valide (${IMAGE_CONFIG.ALLOWED_TYPES.join(', ').replace(/image\//g, '').toUpperCase()})`);
      return;
    }

    // Vérification de la taille (max 10 Mo) - CORRIGÉ
    if (file.size > IMAGE_CONFIG.MAX_SIZE) {
      showAlert.imageError(`L'image ne doit pas dépasser ${IMAGE_CONFIG.MAX_SIZE / (1024 * 1024)}MB`);
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    try {
      const base64Image = await convertToBase64(file);
      
      // Vérifier la longueur du base64
      if (base64Image.length > IMAGE_CONFIG.MAX_BASE64_LENGTH) {
        showAlert.imageError('L\'image est trop volumineuse après conversion. Veuillez choisir une image plus petite.');
        return;
      }
      
      setFormData(prev => ({ ...prev, image: base64Image }));
      setImagePreview(base64Image);
      
    } catch (error) {
      console.error('Erreur conversion image:', error);
      showAlert.error('Erreur lors du traitement de l\'image', 'Veuillez réessayer.');
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
      event.target.value = '';
    }
  };

  const removeImage = () => {
    setFormData(prev => ({ ...prev, image: '' }));
    setImagePreview('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const isViewMode = mode === "view";

  // Fonction pour formater la taille du fichier
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-6">
      {/* Bannière d'alerte si l'entreprise est désactivée */}
      {entreprise && !entreprise.isOpen && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center gap-2 text-red-800">
            <Ban className="h-5 w-5" />
            <div>
              <p className="font-semibold">Entreprise désactivée par l'administrateur</p>
              <p className="text-sm text-red-600">
                Votre entreprise n'est actuellement pas visible par les utilisateurs.
                Contactez l'administration pour plus d'informations.
              </p>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section Image */}
        <div>
          <label className="block text-sm font-medium mb-3">Image de l'entreprise</label>
          <div className="flex flex-col sm:flex-row gap-6 items-start">
            {/* Aperçu de l'image */}
            <div className="flex-shrink-0">
              {imagePreview ? (
                <div className="relative">
                  <div className="w-32 h-32 relative border rounded-lg overflow-hidden">
                    <img
                      src={imagePreview}
                      alt="Aperçu de l'entreprise"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  {!isViewMode && (
                    <button
                      type="button"
                      onClick={removeImage}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ) : (
                <div className="w-32 h-32 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center bg-gray-50">
                  <ImageIcon className="w-8 h-8 text-gray-400" />
                </div>
              )}
            </div>

            {/* Upload d'image */}
            {!isViewMode && (
              <div className="flex-1">
                <div className="space-y-3">
                  <div>
                    <label htmlFor="image-upload" className="cursor-pointer">
                      <div className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors">
                        <Upload className="w-4 h-4" />
                        <span className="text-sm font-medium">
                          {imagePreview ? 'Changer l\'image' : 'Télécharger une image'}
                        </span>
                      </div>
                    </label>
                    <input
                      id="image-upload"
                      type="file"
                      accept={IMAGE_CONFIG.ALLOWED_TYPES.join(',')}
                      onChange={handleImageUpload}
                      className="hidden"
                      disabled={isUploading}
                    />
                  </div>
                  
                  {isUploading && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm text-blue-600">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                        Traitement de l'image... {uploadProgress}%
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${uploadProgress}%` }}
                        ></div>
                      </div>
                    </div>
                  )}
                  
                  <div className="text-xs text-gray-500 space-y-1">
                    <p>• Formats supportés: {IMAGE_CONFIG.ALLOWED_TYPES.map(type => type.replace('image/', '')).join(', ').toUpperCase()}</p>
                    <p>• Taille maximale: {formatFileSize(IMAGE_CONFIG.MAX_SIZE)}</p>
                    <p>• Ratio recommandé: 1:1 (carré)</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Le reste du formulaire reste inchangé */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Nom de l'entreprise </label>
            <input
              type="text"
              required
              disabled={isViewMode}
              className="w-full p-2 border rounded-md disabled:bg-gray-50 disabled:cursor-not-allowed"
              value={formData.nom}
              onChange={(e) => setFormData({...formData, nom: e.target.value})}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Catégorie </label>
            <select
              required
              disabled={isViewMode}
              className="w-full p-2 border rounded-md disabled:bg-gray-50 disabled:cursor-not-allowed"
              value={formData.categorie}
              onChange={(e) => setFormData({...formData, categorie: e.target.value})}
            >
              <option value="">Sélectionner une catégorie</option>
              <option value="Restauration">Restauration</option>
              <option value="Commerce">Commerce</option>
              <option value="Services">Services</option>
              <option value="Industrie">Industrie</option>
              <option value="Artisanat">Artisanat</option>
              <option value="Technologie">Technologie</option>
              <option value="Santé">Santé</option>
              <option value="Éducation">Éducation</option>
              <option value="Automobile">Automobile</option>
              <option value="Immobilier">Immobilier</option>
              <option value="Beauté & Coiffure">Beauté & Coiffure</option>
              <option value="Mode & Vêtements">Mode & Vêtements</option>
              <option value="Autre">Autre</option>
            </select> 
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">Description</label>
          <textarea
            disabled={isViewMode}
            className="w-full p-2 border rounded-md disabled:bg-gray-50 disabled:cursor-not-allowed"
            rows={3}
            value={formData.description}
            onChange={(e) => setFormData({...formData, description: e.target.value})}
          />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Adresse</label>
            <input
              type="text"
              disabled={isViewMode}
              className="w-full p-2 border rounded-md disabled:bg-gray-50 disabled:cursor-not-allowed"
              value={formData.adresse}
              onChange={(e) => setFormData({...formData, adresse: e.target.value})}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Ville</label>
            <input
              type="text"
              disabled={isViewMode}
              className="w-full p-2 border rounded-md disabled:bg-gray-50 disabled:cursor-not-allowed"
              value={formData.ville}
              onChange={(e) => setFormData({...formData, ville: e.target.value})}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Code postal</label>
            <input
              type="text"
              disabled={isViewMode}
              className="w-full p-2 border rounded-md disabled:bg-gray-50 disabled:cursor-not-allowed"
              value={formData.codePostal}
              onChange={(e) => setFormData({...formData, codePostal: e.target.value})}
            />
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Site web</label>
            <input
              type="url"
              disabled={isViewMode}
              className="w-full p-2 border rounded-md disabled:bg-gray-50 disabled:cursor-not-allowed"
              value={formData.siteWeb}
              onChange={(e) => setFormData({...formData, siteWeb: e.target.value})}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              type="email"
              disabled={isViewMode}
              className="w-full p-2 border rounded-md disabled:bg-gray-50 disabled:cursor-not-allowed"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
            />
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">Téléphone</label>
          <input
            type="tel"
            disabled={isViewMode}
            className="w-full p-2 border rounded-md disabled:bg-gray-50 disabled:cursor-not-allowed"
            value={formData.telephone}
            onChange={(e) => setFormData({...formData, telephone: e.target.value})}
          />
        </div>
        
        {!isViewMode && (
          <div className="flex gap-2 pt-4">
            <Button type="submit" disabled={isUploading}>
              {isUploading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Traitement...
                </>
              ) : entreprise ? (
                'Modifier l\'entreprise'
              ) : (
                'Ajouter l\'entreprise'
              )}
            </Button>
            <Button type="button" variant="outline" onClick={onCancel}>
              Annuler
            </Button>
          </div>
        )}
      </form>
    </div>
  );
}

// Composant principal ProfileTabs
export default function ProfileTabs() {
  const { user } = useAuth()
  const { entreprises, loading, refreshEntreprises } = useEntreprises()
  const [showForm, setShowForm] = useState(false)
  const [editingEntreprise, setEditingEntreprise] = useState(null)
  const [viewingEntreprise, setViewingEntreprise] = useState(null)
  const [activeTab, setActiveTab] = useState('businesses')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('Toutes')

  // Fonction pour déterminer si l'image est base64
  const isBase64Image = (str: string) => {
    return str && str.startsWith('data:image/')
  }

  // Filtrer les entreprises (afficher toutes, actives et inactives)
  const filteredEntreprises = useMemo(() => {
    return entreprises.filter(entreprise => {
      const matchesSearch = entreprise.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           entreprise.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           entreprise.ville?.toLowerCase().includes(searchTerm.toLowerCase())
      
      const matchesCategory = selectedCategory === 'Toutes' || entreprise.categorie === selectedCategory
      
      return matchesSearch && matchesCategory
    })
  }, [entreprises, searchTerm, selectedCategory])

  // Obtenir les catégories uniques
  const categories = useMemo(() => {
    const uniqueCategories = Array.from(new Set(entreprises.map(e => e.categorie)))
    return ['Toutes', ...uniqueCategories]
  }, [entreprises])

  // Compter les entreprises actives et inactives
  const stats = useMemo(() => {
    const active = entreprises.filter(e => e.isOpen !== false).length
    const inactive = entreprises.filter(e => e.isOpen === false).length
    return { active, inactive, total: entreprises.length }
  }, [entreprises])

  const handleSaveEntreprise = async (formData: any) => {
    try {
      const url = editingEntreprise 
        ? `/api/entreprises/${editingEntreprise.id}`
        : '/api/entreprises'
      
      const method = editingEntreprise ? 'PUT' : 'POST'
      
      // Vérifiez que user.id existe et est valide
      if (!user?.id) {
        console.error('ID utilisateur manquant')
        showAlert.error('Erreur', 'Utilisateur non identifié');
        return
      }

      console.log('📤 Envoi des données:', { 
        nom: formData.nom,
        hasImage: !!formData.image,
        imageLength: formData.image?.length 
      })

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          utilisateurId: user.id
        }),
      })

      const responseData = await response.json()

      if (response.ok) {
        setShowForm(false)
        setEditingEntreprise(null)
        refreshEntreprises()
        
        // Afficher un message de succès avec SweetAlert2
        showAlert.success(
          editingEntreprise ? 'Entreprise modifiée!' : 'Entreprise ajoutée!',
          editingEntreprise ? 'Votre entreprise a été modifiée avec succès.' : 'Votre entreprise a été ajoutée avec succès.'
        );
      } else {
        console.error('❌ Erreur serveur:', responseData)
        showAlert.error('Erreur', responseData.error || 'Une erreur est survenue lors de la sauvegarde');
      }
    } catch (error) {
      console.error('❌ Erreur lors de la sauvegarde:', error)
      showAlert.error('Erreur réseau', 'Veuillez vérifier votre connexion et réessayer.');
    }
  }

  const handleDeleteEntreprise = async (id: number) => {
    const result = await showAlert.confirm(
      'Supprimer l\'entreprise?',
      'Êtes-vous sûr de vouloir supprimer cette entreprise ? Cette action est irréversible.'
    );

    if (result.isConfirmed) {
      try {
        const response = await fetch(`/api/entreprises/${id}`, {
          method: 'DELETE',
        })

        if (response.ok) {
          refreshEntreprises()
          showAlert.success('Supprimé!', 'L\'entreprise a été supprimée avec succès.');
        } else {
          const errorData = await response.json()
          console.error('❌ Erreur suppression:', errorData)
          showAlert.error('Erreur', errorData.error || 'Une erreur est survenue lors de la suppression');
        }
      } catch (error) {
        console.error('❌ Erreur lors de la suppression:', error)
        showAlert.error('Erreur réseau', 'Erreur lors de la suppression. Veuillez réessayer.');
      }
    }
  }

  // Fonction pour formater l'URL de l'image
  const getImageUrl = (image: string) => {
    if (!image) return "/placeholder.svg?height=200&width=400";
    
    if (image.startsWith('data:image/')) {
      return image;
    }
    
    if (image.startsWith('/')) {
      return image;
    }
    
    return image;
  };

  // Fonction pour gérer le clic sur "Gérer les avis" - BLOQUÉ si entreprise inactive
  const handleGestionAvisClick = (entreprise: any, e: React.MouseEvent) => {
    if (!entreprise.isOpen) {
      e.preventDefault();
      e.stopPropagation();
      showAlert.warning(
        'Entreprise désactivée',
        'Cette entreprise est désactivée. Vous ne pouvez pas gérer les avis pour le moment.'
      );
    }
  };

  return (
    <section className="py-8">
      <div className="container mx-auto ">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="max-w-6xl mx-auto">

          <TabsContent value="businesses" className="mt-6">
            {/* Modal pour le formulaire */}
            <Dialog open={showForm || !!editingEntreprise || !!viewingEntreprise} onOpenChange={(open) => {
              if (!open) {
                setShowForm(false)
                setEditingEntreprise(null)
                setViewingEntreprise(null)
              }
            }}>
              <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    {viewingEntreprise ? 'Détails de l\'entreprise' : editingEntreprise ? 'Modifier l\'entreprise' : 'Ajouter une entreprise'}
                  </DialogTitle>
                </DialogHeader>
                
                {(showForm || editingEntreprise || viewingEntreprise) && (
                  <EntrepriseForm 
                    entreprise={editingEntreprise || viewingEntreprise}
                    onSave={handleSaveEntreprise}
                    onCancel={() => {
                      setShowForm(false)
                      setEditingEntreprise(null)
                      setViewingEntreprise(null)
                    }}
                    mode={viewingEntreprise ? "view" : editingEntreprise ? "edit" : "create"}
                  />
                )}
              </DialogContent>
            </Dialog>

            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-2xl font-bold">Mes Entreprises</h2>
              </div>
              <Button onClick={() => setShowForm(true)} className="flex items-center gap-2">
                <Plus className="w-4 h-4" />
                Ajouter une entreprise
              </Button>
            </div>

            {/* Barre de recherche et filtres */}
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Rechercher une entreprise par nom, description ou ville..."
                  className="pl-8"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="flex items-center gap-2">
                    <Filter className="w-4 h-4" />
                    {selectedCategory === 'Toutes' ? 'Toutes les catégories' : selectedCategory}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  {categories.map(category => (
                    <DropdownMenuItem 
                      key={category} 
                      onClick={() => setSelectedCategory(category)}
                      className="cursor-pointer"
                    >
                      {category}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                <p className="text-muted-foreground">Chargement des entreprises...</p>
              </div>
            ) : filteredEntreprises.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Plus className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">
                    {entreprises.length === 0 ? 'Aucune entreprise' : 'Aucun résultat'}
                  </h3>
                  <p className="text-muted-foreground mb-4">
                    {entreprises.length === 0 
                      ? 'Vous n\'avez pas encore ajouté d\'entreprise à votre profil.'
                      : `Aucune entreprise ne correspond à votre recherche "${searchTerm}" ${selectedCategory !== 'Toutes' ? ` dans la catégorie "${selectedCategory}"` : ''}.`
                    }
                  </p>
                  <Button onClick={() => {
                    setSearchTerm('')
                    setSelectedCategory('Toutes')
                    if (entreprises.length === 0) setShowForm(true)
                  }}>
                    {entreprises.length === 0 ? 'Ajouter votre première entreprise' : 'Réinitialiser la recherche'}
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredEntreprises.map((entreprise) => (
                  <Card 
                    key={entreprise.id} 
                    className={`overflow-hidden hover:shadow-lg transition-shadow ${
                      !entreprise.isOpen ? 'border-red-200 bg-red-50/30' : ''
                    }`}
                  >
                    <div className="aspect-video relative overflow-hidden bg-muted">
                      <img
                        src={getImageUrl(entreprise.image)}
                        alt={entreprise.nom}
                        className={`object-cover w-full h-full ${
                          !entreprise.isOpen ? 'opacity-60' : ''
                        }`}
                        onError={(e) => {
                          e.currentTarget.src = "/placeholder.svg?height=200&width=400";
                        }}
                      />
                      
                      {/* Badge "Inactif" sur l'image */}
                      {!entreprise.isOpen && (
                        <div className="absolute top-2 right-2">
                          <Badge className="bg-red-600 text-white px-2 py-1">
                            Inactif
                          </Badge>
                        </div>
                      )}
                      
                      {(entreprise.reportedReviews || 0) > 0 && (
                        <Badge className={`absolute ${!entreprise.isOpen ? 'top-10' : 'top-2'} left-2 bg-orange-600`}>
                          <AlertTriangle className="h-3 w-3 mr-1" />
                          {entreprise.reportedReviews} signalement(s)
                        </Badge>
                      )}
                      
                      {/* Menu Dropdown sur l'image */}
                      <div className="absolute top-2 left-2">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0 bg-white/80 hover:bg-white">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="start">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem
                              onClick={() => setViewingEntreprise(entreprise)}
                              className="cursor-pointer"
                            >
                              <Eye className="w-4 h-4 mr-2" />
                              Voir les détails
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => setEditingEntreprise(entreprise)}
                              className="cursor-pointer"
                              disabled={!entreprise.isOpen}
                            >
                              <Edit className="w-4 h-4 mr-2" />
                              Modifier
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="text-red-600 cursor-pointer"
                              onClick={() => handleDeleteEntreprise(entreprise.id)}
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Supprimer
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>

                    <CardHeader>
                      <CardTitle className="text-lg">
                        {entreprise.nom}
                      </CardTitle>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span>{entreprise.categorie}</span>
                        <span>•</span>
                        <span>{entreprise.ville || 'Non spécifiée'}</span>
                      </div>
                    </CardHeader>

                    <CardContent>
                      <div className="grid grid-cols-3 gap-4 mb-4">
                        <div className="text-center">
                          <div className="flex items-center justify-center gap-1 mb-1">
                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                            <span className="font-semibold">{calculateRating(entreprise).toFixed(1)}</span>
                          </div>
                          <p className="text-xs text-muted-foreground">Note</p>
                        </div>

                        <div className="text-center">
                          <div className="flex items-center justify-center gap-1 mb-1">
                            <MessageSquare className="h-4 w-4" />
                            <span className="font-semibold">{countActiveReviews(entreprise)}</span>
                            {/* Afficher le total des avis si différent du nombre d'avis actifs */}
                            {entreprise.avis?.length > countActiveReviews(entreprise) && (
                              <span className="text-xs text-muted-foreground">
                                /{entreprise.avis.length}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground">Avis actifs</p>
                        </div>

                        <div className="text-center">
                          <div className="flex items-center justify-center gap-1 mb-1">
                            <Eye className="h-4 w-4" />
                            <span className="font-semibold">{entreprise.views || 0}</span>
                          </div>
                          <p className="text-xs text-muted-foreground">Vues</p>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Button 
                          asChild 
                          variant="outline" 
                          className="flex-1 bg-transparent" 
                          size="sm"
                          disabled={!entreprise.isOpen}
                          onClick={(e) => handleGestionAvisClick(entreprise, e)}
                        >
                          <Link href={`/client/business/${entreprise.id}`}>
                            {!entreprise.isOpen ? (
                              <>
                                <Lock className="w-3 h-3 mr-1" />
                                Gérer les avis
                              </>
                            ) : (
                              'Gérer les avis'
                            )}
                          </Link>
                        </Button>
                        <Button 
                          asChild 
                          variant="default" 
                          className="flex-1" 
                          size="sm"
                          disabled={!entreprise.isOpen}
                        >
                          <Link href={`/client/${entreprise.id}`}>
                            {!entreprise.isOpen ? (
                              <>
                                <Lock className="w-3 h-3 mr-1" />
                                Voir la page
                              </>
                            ) : (
                              'Voir la page'
                            )}
                          </Link>
                        </Button>
                      </div>

                      {/* Message d'alerte pour les entreprises désactivées */}
                      {!entreprise.isOpen && (
                        <div className="mt-3 p-2 bg-red-50 border border-red-200 rounded text-xs text-red-700">
                          <p className="font-medium">⚠️ Entreprise désactivée</p>
                          <p>Votre entreprise n'est pas visible par les utilisateurs. Contactez l'administration.</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </section>
  )
}