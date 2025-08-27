import { Globe } from "lucide-react"
import { HeroSection } from "@/components/hero-section"
import { BenefitsSection } from "@/components/benefits-section"
import { StatsSection } from "@/components/stats-section"
import { FeaturedDomainsRedesigned } from "@/components/featured-domains-redesigned"
import { TrustSection } from "@/components/trust-section"
import { CTASection } from "@/components/cta-section"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white relative">
      {/* <header className="relative z-10 px-6 pt-20 py-6">
        <nav className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-green-800 rounded-xl flex items-center justify-center">
              <Globe className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-gray-900">
              Domain<span className="text-green-800">Bean</span>
            </span>
          </div>
          <button className="px-6 py-2.5 bg-green-800 text-white font-medium rounded-full hover:bg-green-700 transition-colors" >Login/register</button>
        </nav>
      </header> */}

      <div className="pt-14">
        <HeroSection />
        <StatsSection />
        <BenefitsSection />
        <FeaturedDomainsRedesigned />
        <TrustSection />
        <CTASection />
      </div>
    </div>
  )
}