import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, MapPin,Star,Users } from "lucide-react"

export function HeroSection() {
  return (
    <section className="bg-gradient-to-br from-card to-background py-10 md:py-20">
      <div className="container mx-auto px-4 text-center max-w-4xl">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-6xl font-bold text-card-foreground mb-6 text-balance">
            Découvrez les meilleurs <span className="text-primary">boutiques</span> et{" "}
            <span className="text-secondary">freelances</span> de Madagascar
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto text-pretty">
            La première plateforme d'avis et de notation pour connecter les clients avec les meilleurs services locaux à
            travers Madagascar.
          </p>
        </div>
        <div className="bd-card-foreground rounded-2xl p-6 md:p-8">
            <h2 className="text-2xl font-bold text-card-foreground mb-6 text-center">
              Trouvez le service parfait pour vous
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-2 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                <Input placeholder="Rechercher un service, boutique ou freelance..." className="pl-10 h-12" />
              </div>

              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5 z-10" />
                <Select>
                  <SelectTrigger className="pl-10 h-12">
                    <SelectValue placeholder="Localisation" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="antananarivo">Antananarivo</SelectItem>
                    <SelectItem value="toamasina">Toamasina</SelectItem>
                    <SelectItem value="antsirabe">Antsirabe</SelectItem>
                    <SelectItem value="fianarantsoa">Fianarantsoa</SelectItem>
                    <SelectItem value="mahajanga">Mahajanga</SelectItem>
                    <SelectItem value="toliara">Toliara</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button className="h-12 font-semibold">
                <Search className="w-5 h-5 mr-2" />
                Rechercher
              </Button>
            </div>

            <div className="flex flex-wrap gap-2 mt-6">
              <span className="text-sm text-muted-foreground">Recherches populaires:</span>
              <Button variant="outline" size="sm" className="h-8 text-xs hover:bg-card-foreground">
                Restaurant
              </Button>
              <Button variant="outline" size="sm" className="h-8 text-xs hover:bg-card-foreground">
                Développeur web
              </Button>
              <Button variant="outline" size="sm" className="h-8 text-xs hover:bg-card-foreground">
                Coiffeur
              </Button>
              <Button variant="outline" size="sm" className="h-8 text-xs hover:bg-card-foreground">
                Photographe
              </Button>
              <Button variant="outline" size="sm" className="h-8 text-xs hover:bg-card-foreground">
                Boutique mode
              </Button>
            </div>
         </div>

      </div>
    </section>
  )
}
