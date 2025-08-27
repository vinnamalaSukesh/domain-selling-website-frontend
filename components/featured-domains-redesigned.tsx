"use client"

import { useState } from "react"
import { TrendingUp, Eye, Heart, Sparkles, ArrowRight, Clock, Shield, Zap } from "lucide-react"

export function FeaturedDomainsRedesigned() {
  const [selectedCategory, setSelectedCategory] = useState("All")
  
  const categories = ["All", "Technology", "Finance", "Healthcare", "Energy", "Urban Tech"]
  
  const featuredDomains = [
    {
      name: "startup.ai",
      price: 12500,
      category: "Technology",
      confidence: 95,
      trend: "up",
      views: 1247,
      likes: 89,
      description: "Perfect for AI startups and tech companies",
      badge: "Hot Deal",
      previousPrice: 15000,
      timeLeft: "2d 14h",
      features: ["Short & Memorable", "High SEO Value", "Premium TLD"]
    },
    {
      name: "crypto.exchange",
      price: 25000,
      category: "Finance",
      confidence: 92,
      trend: "up",
      views: 2156,
      likes: 156,
      description: "Premium domain for cryptocurrency platforms",
      badge: "Most Viewed",
      previousPrice: null,
      timeLeft: "5d 8h",
      features: ["Industry Keyword", "High Traffic", "Investment Grade"]
    },
    {
      name: "green.energy",
      price: 18900,
      category: "Energy",
      confidence: 88,
      trend: "up",
      views: 987,
      likes: 67,
      description: "Ideal for renewable energy companies",
      badge: "Trending",
      previousPrice: 22000,
      timeLeft: "1d 3h",
      features: ["Eco-Friendly", "Growing Market", "Brand Ready"]
    },
    {
      name: "health.tech",
      price: 22100,
      category: "Healthcare",
      confidence: 94,
      trend: "up",
      views: 1543,
      likes: 112,
      description: "Perfect for healthtech and medical startups",
      badge: "AI Pick",
      previousPrice: null,
      timeLeft: "3d 12h",
      features: ["Industry Leader", "High Demand", "Future-Proof"]
    },
    {
      name: "smart.city",
      price: 35000,
      category: "Urban Tech",
      confidence: 97,
      trend: "up",
      views: 2891,
      likes: 234,
      description: "Premium domain for smart city solutions",
      badge: "Premium",
      previousPrice: null,
      timeLeft: "6d 22h",
      features: ["Government Ready", "Global Appeal", "Innovation Hub"]
    },
    {
      name: "virtual.reality",
      price: 28500,
      category: "Technology",
      confidence: 91,
      trend: "up",
      views: 1876,
      likes: 145,
      description: "Excellent for VR and metaverse companies",
      badge: "Future Tech",
      previousPrice: 32000,
      timeLeft: "4d 5h",
      features: ["Metaverse Ready", "Tech Trendy", "High Growth"]
    },
  ]

  const filteredDomains = selectedCategory === "All" 
    ? featuredDomains 
    : featuredDomains.filter(d => d.category === selectedCategory)

  return (
    <section className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center px-4 py-2 bg-green-50 border border-green-200 rounded-full text-sm font-medium text-green-800 mb-8">
            <Sparkles className="w-4 h-4 mr-2" />
            AI-curated premium domains
          </div>
          <h2 className="text-5xl md:text-6xl font-bold text-gray-900 mb-8 leading-tight">Featured Premium Domains</h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Hand-picked premium domains with high investment potential, analyzed by our AI algorithms for maximum ROI.
          </p>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-16">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-6 py-3 rounded-full font-medium transition-all duration-200 ${
                selectedCategory === category
                  ? "bg-green-800 text-white shadow-lg"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Domains Grid - New Design */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16">
          {filteredDomains.slice(0, 4).map((domain, index) => (
            <div
              key={domain.name}
              className="bg-white border-2 border-gray-200 rounded-3xl p-8 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 group"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="flex items-start justify-between mb-6">
                <div>
                  {/* Badge */}
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold mb-4 ${
                    domain.badge === "Hot Deal" ? "bg-red-100 text-red-800" :
                    domain.badge === "AI Pick" ? "bg-green-100 text-green-800" :
                    domain.badge === "Premium" ? "bg-purple-100 text-purple-800" :
                    domain.badge === "Trending" ? "bg-yellow-100 text-yellow-800" :
                    "bg-blue-100 text-blue-800"
                  }`}>
                    {domain.badge}
                  </span>
                  
                  {/* Domain Name */}
                  <h3 className="text-3xl font-bold text-gray-900 mb-2 group-hover:text-green-800 transition-colors">
                    {domain.name}
                  </h3>
                  
                  {/* Category */}
                  <span className="text-sm text-gray-600">{domain.category}</span>
                </div>
                
                {/* Heart Icon */}
                <button className="p-3 hover:bg-gray-100 rounded-full transition-colors">
                  <Heart className="w-5 h-5 text-gray-400 group-hover:text-red-500 transition-colors" />
                </button>
              </div>

              {/* Description */}
              <p className="text-gray-600 mb-6">{domain.description}</p>

              {/* Features */}
              <div className="flex flex-wrap gap-2 mb-6">
                {domain.features.map((feature, idx) => (
                  <span key={idx} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                    {feature}
                  </span>
                ))}
              </div>

              {/* Stats Row */}
              <div className="grid grid-cols-3 gap-4 mb-6 py-4 border-y border-gray-100">
                <div className="text-center">
                  <div className="flex items-center justify-center text-gray-500 mb-1">
                    <Eye className="w-4 h-4 mr-1" />
                    <span className="text-sm">{domain.views.toLocaleString()}</span>
                  </div>
                  <div className="text-xs text-gray-500">Views</div>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center text-green-600 mb-1">
                    <TrendingUp className="w-4 h-4 mr-1" />
                    <span className="text-sm font-bold">{domain.confidence}%</span>
                  </div>
                  <div className="text-xs text-gray-500">AI Score</div>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center text-gray-500 mb-1">
                    <Clock className="w-4 h-4 mr-1" />
                    <span className="text-sm">{domain.timeLeft}</span>
                  </div>
                  <div className="text-xs text-gray-500">Time Left</div>
                </div>
              </div>

              {/* Price and Action */}
              <div className="flex items-end justify-between">
                <div>
                  {domain.previousPrice && (
                    <div className="text-sm text-gray-500 line-through mb-1">
                      ${domain.previousPrice.toLocaleString()}
                    </div>
                  )}
                  <div className="text-3xl font-bold text-gray-900">
                    ${domain.price.toLocaleString()}
                  </div>
                </div>
                <button className="px-6 py-3 bg-green-800 text-white font-semibold rounded-xl hover:bg-green-900 transition-colors inline-flex items-center group/btn">
                  View Details
                  <ArrowRight className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Small Cards for remaining domains */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
          {filteredDomains.slice(4).map((domain, index) => (
            <div
              key={domain.name}
              className="bg-gray-50 border border-gray-200 rounded-2xl p-6 hover:shadow-lg hover:bg-white transition-all duration-300 group"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xl font-bold text-gray-900 mb-1 group-hover:text-green-800 transition-colors">
                    {domain.name}
                  </h4>
                  <p className="text-sm text-gray-600 mb-3">{domain.description}</p>
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <span className="flex items-center">
                      <Sparkles className="w-4 h-4 mr-1 text-green-600" />
                      {domain.confidence}% AI Score
                    </span>
                    <span className="flex items-center">
                      <Clock className="w-4 h-4 mr-1" />
                      {domain.timeLeft}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-gray-900 mb-2">
                    ${domain.price.toLocaleString()}
                  </div>
                  <button className="text-green-800 font-medium hover:text-green-900 transition-colors inline-flex items-center">
                    Details
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="text-center">
          <div className="flex flex-wrap items-center justify-center gap-6 mb-8">
            <div className="flex items-center text-sm text-gray-600 bg-gray-50 px-4 py-2 rounded-full">
              <Shield className="w-4 h-4 mr-2 text-green-600" />
              Secure transactions
            </div>
            <div className="flex items-center text-sm text-gray-600 bg-gray-50 px-4 py-2 rounded-full">
              <Zap className="w-4 h-4 mr-2 text-green-600" />
              Instant transfers
            </div>
          </div>
          <button className="px-8 py-4 bg-green-800 text-white font-semibold rounded-2xl hover:bg-green-900 transition-colors shadow-lg inline-flex items-center">
            Explore All Domains
            <ArrowRight className="w-5 h-5 ml-2" />
          </button>
        </div>
      </div>
    </section>
  )
}