"use client"
import { Header } from "@/components/header"
import { HeroSection } from "@/components/hero-section"
import { SearchSection } from "@/components/search-section"
import { FeaturedListings } from "@/components/featured-listings"
import { CategoriesSection } from "@/components/categories-section"
import { TestimonialsSection } from "@/components/testimonials-section"
import { StatsSection } from "@/components/stats-section"
import { Footer } from "@/components/footer"
import { LoadingScreen } from "@/components/loading-screen"
import { useState, useEffect } from "react"

export default function HomePage() {
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Simuler un temps de chargement
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 2000)

    return () => clearTimeout(timer)
  }, [])

  if (isLoading) {
    return <LoadingScreen />
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <HeroSection className="animate-in fade-in delay-100" />
        {/*<SearchSection className="animate-in fade-in delay-200" />*/}
        <FeaturedListings className="animate-in fade-in delay-300" />
        <CategoriesSection className="animate-in fade-in delay-400" />
        <StatsSection className="animate-in fade-in delay-500" />
        <TestimonialsSection className="animate-in fade-in delay-600" />
      </main>
      <Footer className="animate-in fade-in delay-700" />
    </div>
  )
}