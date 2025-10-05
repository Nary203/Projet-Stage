import { Card, CardContent } from "@/components/ui/card"
import { Users, Star, MapPin, Briefcase } from "lucide-react"

const stats = [
  {
    icon: Users,
    value: "15,000+",
    label: "Utilisateurs actifs",
    description: "Clients satisfaits qui utilisent notre plateforme",
  },
  {
    icon: Briefcase,
    value: "2,500+",
    label: "Professionnels",
    description: "Boutiques et freelances référencés",
  },
  {
    icon: Star,
    value: "45,000+",
    label: "Avis vérifiés",
    description: "Évaluations authentiques de nos utilisateurs",
  },
  {
    icon: MapPin,
    value: "22",
    label: "Régions couvertes",
    description: "Présence dans toutes les régions de Madagascar",
  },
]

export function StatsSection() {
  return (
    <section className="py-16 ">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">MadaReviews en chiffres</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Une communauté grandissante qui fait confiance à notre plateforme
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <Card key={index} className="text-center hover:shadow-lg transition-shadow duration-300">
              <CardContent className="p-8">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <stat.icon className="w-8 h-8 text-primary" />
                </div>
                <div className="text-3xl font-bold text-foreground mb-2">{stat.value}</div>
                <h3 className="text-lg font-semibold text-card-foreground mb-2">{stat.label}</h3>
                <p className="text-sm text-muted-foreground">{stat.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
