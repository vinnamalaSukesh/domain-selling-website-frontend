"use client"
import { Sparkles, TrendingUp, Shield, DollarSign } from "lucide-react"
import { AnimatedSearchBar } from "./animated-search-bar"
import { FloatingDomains } from "./floating-domains"

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-white" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(22,101,52,0.05),transparent_70%)]" />

      {/* Animated background elements */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-green-800/5 rounded-full blur-3xl animate-pulse-slow" />
        <div
          className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-green-800/5 rounded-full blur-3xl animate-pulse-slow"
          style={{ animationDelay: "2s" }}
        />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-6 text-center pb-12">
        {/* Main heading */}
        <h1 className="text-5xl md:text-7xl font-bold text-gray-900 mb-6 animate-fade-in leading-[0.9]">
          Discover Premium
          <span className="block text-gray-900">Domains with AI</span>
        </h1>

        <p
          className="text-xl md:text-2xl text-gray-600 mb-12 max-w-3xl mx-auto animate-fade-in leading-relaxed"
          style={{ animationDelay: "0.2s" }}
        >
          Unlock the power of artificial intelligence to find, analyze, and invest in premium domain names that drive
          real business value.
        </p>

        {/* <div className="mb-16 animate-fade-in" style={{ animationDelay: "0.4s" }}>
          <AnimatedSearchBar />
        </div> */}

        {/* Floating domain suggestions */}
        {/* <FloatingDomains /> */}

        {/* Feature highlights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-20 animate-fade-in" style={{ animationDelay: "0.6s" }}>
          <div className="bg-white border-2 border-gray-200 p-8 rounded-3xl hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
            <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <DollarSign className="w-8 h-8 text-green-800" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Domain Portfolio Value</h3>
            <p className="text-gray-600 leading-relaxed">
              Track and maximize your domain portfolio with real-time valuation and market insights.
            </p>
          </div>

          <div className="bg-white border-2 border-gray-200 p-8 rounded-3xl hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
            <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <TrendingUp className="w-8 h-8 text-green-800" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Smart Analytics</h3>
            <p className="text-gray-600 leading-relaxed">
              Real-time insights on domain performance, traffic, and investment opportunities.
            </p>
          </div>

          <div className="bg-white border-2 border-gray-200 p-8 rounded-3xl hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
            <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Shield className="w-8 h-8 text-green-800" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Zero Hidden Fees</h3>
            <p className="text-gray-600 leading-relaxed">Transparent pricing with no surprise charges. What you see is what you pay.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
