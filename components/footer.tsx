// components/footer.tsx
'use client';

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { MapPin, Mail, Phone, Facebook, Instagram, Twitter, Send, CheckCircle, AlertCircle } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

export function Footer() {
  const [email, setEmail] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isSubscribed, setIsSubscribed] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubscription = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    
    // Validation côté client
    if (!email.trim()) {
      setError('L\'adresse email est obligatoire')
      return
    }

    if (!email.includes('@') || !email.includes('.')) {
      setError('Veuillez entrer une adresse email valide')
      return
    }

    setIsLoading(true)

    try {
      console.log('🔄 Envoi de la requête d\'abonnement...')
      
      const response = await fetch('/api/newsletter/abonnement', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: email.trim() }),
      })

      const data = await response.json()
      console.log('📥 Réponse reçue:', data)

      if (response.ok) {
        if (data.code === 'REACTIVATED') {
          toast.success('✅ Abonnement réactivé !')
        } else {
          toast.success('🎉 Abonnement réussi !')
        }
        setIsSubscribed(true)
        setEmail('')
      } else {
        // Gestion spécifique des erreurs
        if (data.code === 'ALREADY_SUBSCRIBED') {
          setError('Cet email est déjà abonné')
          toast.info('📧 Vous êtes déjà abonné à notre newsletter')
        } else if (data.code === 'DUPLICATE_EMAIL') {
          setError('Cet email est déjà utilisé')
          toast.error('❌ Email déjà existant')
        } else {
          setError(data.error || 'Erreur lors de l\'abonnement')
          toast.error(data.error || 'Erreur inattendue')
        }
      }
    } catch (error) {
      console.error('❌ Erreur réseau:', error)
      setError('Erreur de connexion. Veuillez réessayer.')
      toast.error('🌐 Erreur de connexion')
    } finally {
      setIsLoading(false)
    }
  }

  const resetSubscription = () => {
    setIsSubscribed(false)
    setError(null)
    setEmail('')
  }

  return (
    <footer className="bg-card border-t border-border">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* ... autres sections inchangées ... */}

          {/* Newsletter Section */}
          <div>
            <h4 className="font-semibold text-card-foreground mb-4">Newsletter</h4>
            <p className="text-muted-foreground text-sm mb-4">
              Restez informé des nouvelles entreprises et des meilleurs services.
            </p>
            
            {isSubscribed ? (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center text-green-600 mb-2">
                  <CheckCircle className="w-5 h-5 mr-2" />
                  <span className="font-medium">Abonnement confirmé !</span>
                </div>
                <p className="text-green-700 text-sm mb-3">
                  Merci de votre abonnement. Vous recevrez nos prochaines notifications.
                </p>
                <Button 
                  onClick={resetSubscription}
                  variant="outline" 
                  size="sm"
                  className="w-full"
                >
                  S'abonner avec un autre email
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubscription} className="space-y-3">
                <div className="space-y-2">
                  <div className="flex space-x-2">
                    <Input 
                      placeholder="votre@email.com" 
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value)
                        setError(null)
                      }}
                      required
                      className="flex-1"
                      disabled={isLoading}
                    />
                    <Button 
                      type="submit" 
                      disabled={isLoading}
                      className="min-w-[100px]"
                    >
                      {isLoading ? (
                        <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <>
                          <Send className="w-4 h-4 mr-1" />
                          Ok
                        </>
                      )}
                    </Button>
                  </div>
                  
                  {error && (
                    <div className="flex items-center text-red-600 text-sm">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {error}
                    </div>
                  )}
                </div>

                <p className="text-xs text-muted-foreground">
                  ✓ Recevez les nouvelles entreprises de votre région
                  <br />
                  ✓ Découvrez les promotions exclusives
                  <br />
                  ✓ Désabonnez-vous à tout moment
                </p>
              </form>
            )}

            <div className="mt-6 space-y-2 text-sm">
              <div className="flex items-center text-muted-foreground">
                <Mail className="w-4 h-4 mr-2" />
                contact@madareviews.mg
              </div>
              <div className="flex items-center text-muted-foreground">
                <Phone className="w-4 h-4 mr-2" />
                +261 34 12 345 67
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}