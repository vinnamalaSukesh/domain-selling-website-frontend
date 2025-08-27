"use client"

import { Brain, BarChart3, DollarSign, Shield, Zap, Users, ArrowRight, CheckCircle, Globe } from "lucide-react"

export function BenefitsSection() {
  const benefits = [
    {
      icon: Globe,
      title: "Premium Domain Marketplace",
      description: "Access an exclusive inventory of premium domains with verified ownership and transparent history for confident investments.",
      features: ["Curated domain listings", "Verified ownership", "Domain history reports"]
    },
    {
      icon: BarChart3,
      title: "Smart Analytics",
      description: "Get detailed insights on domain performance, traffic patterns, and market trends to make informed investment decisions.",
      features: ["Performance tracking", "Market trend analysis", "ROI projections"]
    },
    {
      icon: DollarSign,
      title: "Zero Hidden Fees",
      description: "Transparent pricing with no surprise charges. Our flat-fee structure means more profit in your pocket.",
      features: ["No commission fees", "Transparent pricing", "Maximum profit retention"]
    },
    {
      icon: Shield,
      title: "Secure Transactions",
      description: "Bank-level security with escrow services and fraud protection for all domain transactions.",
      features: ["Escrow protection", "Fraud prevention", "Secure payments"]
    },
    {
      icon: Zap,
      title: "Instant Transfers",
      description: "Lightning-fast domain transfers with automated DNS management and seamless ownership transitions.",
      features: ["Fast transfers", "Automated DNS", "Seamless transitions"]
    },
    {
      icon: Users,
      title: "Expert Community",
      description: "Connect with domain investors, get expert advice, and share insights in our exclusive community.",
      features: ["Expert network", "Investment insights", "Community support"]
    },
  ]

  return (
    <section className="py-24 bg-gray-50">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-20">
          <div className="inline-flex items-center px-4 py-2 bg-green-50 border border-green-200 rounded-full text-sm font-medium text-green-800 mb-8">
            <CheckCircle className="w-4 h-4 mr-2" />
            Why choose our platform
          </div>
          <h2 className="text-5xl md:text-6xl font-bold text-gray-900 mb-8 leading-tight">
            Everything You Need for
            <br />
            Domain Success
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            We combine cutting-edge AI technology with deep market expertise to give you the competitive edge in domain investing.
          </p>
        </div>

        {/* Benefits Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          {benefits.map((benefit, index) => (
            <div
              key={benefit.title}
              className="bg-white p-8 rounded-3xl border-2 border-gray-200 hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mb-6">
                <benefit.icon className="w-8 h-8 text-green-800" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">{benefit.title}</h3>
              <p className="text-gray-600 leading-relaxed mb-6">{benefit.description}</p>
              
              {/* Feature List */}
              <div className="space-y-2">
                {benefit.features.map((feature, featureIndex) => (
                  <div key={featureIndex} className="flex items-center text-sm text-gray-600">
                    <div className="w-2 h-2 bg-green-800 rounded-full mr-3 flex-shrink-0"></div>
                    {feature}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="text-center">
          <button className="px-8 py-4 bg-green-800 text-white font-semibold rounded-2xl hover:bg-green-900 transition-colors shadow-lg inline-flex items-center">
            Start Discovering Domains
            <ArrowRight className="w-5 h-5 ml-2" />
          </button>
        </div>
      </div>
    </section>
  )
}