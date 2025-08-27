"use client"

import { useState } from "react"
import { Search, Filter, TrendingUp, Zap, BarChart3, Sparkles, ArrowRight, Brain, Target, Clock } from "lucide-react"
import { DomainCard } from "./domain-card"

export function AIDiscoveryPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [isFilterOpen, setIsFilterOpen] = useState(false)

  const aiSuggestions = [
    {
      name: "quantum.computing",
      price: 45000,
      category: "Technology",
      confidence: 98,
      trend: "up",
      views: 3421,
      likes: 287,
      description: "Premium domain for quantum computing companies",
    },
    {
      name: "neural.network",
      price: 32000,
      category: "AI/ML",
      confidence: 95,
      trend: "up",
      views: 2156,
      likes: 198,
      description: "Perfect for neural network and AI research",
    },
    {
      name: "space.tourism",
      price: 67500,
      category: "Aerospace",
      confidence: 92,
      trend: "up",
      views: 4532,
      likes: 356,
      description: "Ideal for space tourism and aerospace ventures",
    },
    {
      name: "bio.engineering",
      price: 28900,
      category: "Biotech",
      confidence: 89,
      trend: "up",
      views: 1876,
      likes: 134,
      description: "Excellent for bioengineering companies",
    },
    {
      name: "clean.energy",
      price: 41200,
      category: "Energy",
      confidence: 94,
      trend: "up",
      views: 2987,
      likes: 245,
      description: "Premium domain for clean energy solutions",
    },
    {
      name: "digital.twin",
      price: 23500,
      category: "Technology",
      confidence: 87,
      trend: "up",
      views: 1543,
      likes: 112,
      description: "Perfect for digital twin technology companies",
    },
  ]

  const trendingCategories = [
    { name: "AI & Machine Learning", count: 234, growth: "+12%" },
    { name: "Clean Energy", count: 187, growth: "+8%" },
    { name: "Fintech", count: 156, growth: "+15%" },
    { name: "Healthcare", count: 143, growth: "+6%" },
  ]

  return (
    <div className="pt-20 min-h-screen bg-white">
      {/* Hero Section - More sophisticated */}
      <section className="relative bg-white py-24 overflow-hidden">
        {/* Subtle background pattern */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(22,101,52,0.03),transparent_70%)]" />

        <div className="relative max-w-7xl mx-auto px-6">
          {/* Top announcement bar */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center px-4 py-2 bg-green-50 border border-green-200 rounded-full text-sm font-medium text-green-800 mb-8">
              <Sparkles className="w-4 h-4 mr-2" />
              New: AI-powered domain valuation now available
            </div>
          </div>

          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-6xl md:text-8xl font-bold tracking-tight text-gray-900 mb-8 leading-[0.9]">
              AI-Powered
              <br />
              Domain Discovery
            </h1>
            <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto leading-relaxed">
              Discover high-potential domains with advanced AI algorithms tailored to your investment strategy and market trends.
            </p>

            {/* Enhanced Search Section */}
            <div className="max-w-3xl mx-auto mb-16">
              <div className="relative group">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for domains or describe your business..."
                  className="w-full px-8 py-6 text-lg bg-white border-2 border-gray-200 rounded-3xl text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-4 focus:ring-green-100 focus:border-green-300 shadow-xl shadow-gray-200/50 transition-all duration-300"
                />
                <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                  <button className="w-10 h-10 bg-green-800 rounded-full flex items-center justify-center hover:bg-green-900 transition-colors">
                    <Search className="w-5 h-5 text-white" />
                  </button>
                </div>
              </div>

              {/* Quick suggestions */}
              <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
                <span className="text-sm text-gray-500">Try:</span>
                {["AI startup", "fintech", "healthcare", "SaaS"].map((suggestion) => (
                  <button
                    key={suggestion}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-sm hover:bg-gray-200 transition-colors"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>

            {/* Stats Section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Brain className="w-8 h-8 text-green-800" />
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-2">50M+</div>
                <div className="text-gray-600">Domains analyzed</div>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Target className="w-8 h-8 text-green-800" />
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-2">94%</div>
                <div className="text-gray-600">Accuracy rate</div>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Clock className="w-8 h-8 text-green-800" />
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-2">Real-time</div>
                <div className="text-gray-600">Market insights</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trending Categories Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Trending Categories</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Discover the most promising domain categories based on current market trends and AI analysis.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            {trendingCategories.map((category, index) => (
              <div key={category.name} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition-all duration-300">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-green-800" />
                  </div>
                  <span className="text-sm font-medium text-green-800 bg-green-100 px-2 py-1 rounded-full">
                    {category.growth}
                  </span>
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{category.name}</h3>
                <p className="text-sm text-gray-600">{category.count} domains available</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          {/* Enhanced Filter Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-12">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setIsFilterOpen(!isFilterOpen)}
                className="flex items-center px-6 py-3 bg-white border-2 border-gray-200 rounded-xl hover:bg-gray-50 transition-colors font-medium"
              >
                <Filter className="w-4 h-4 mr-2 text-gray-600" />
                Advanced Filters
              </button>

              <div className="flex items-center space-x-3">
                <span className="text-sm font-medium text-gray-700">Sort by:</span>
                <select className="px-4 py-3 bg-white border-2 border-gray-200 rounded-xl text-sm font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-green-100 focus:border-green-300">
                  <option>AI Confidence</option>
                  <option>Price: Low to High</option>
                  <option>Price: High to Low</option>
                  <option>Trending</option>
                </select>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="text-sm font-medium text-gray-600">
                Showing {aiSuggestions.length} domains
              </div>
              <button className="flex items-center text-sm font-medium text-green-800 hover:text-green-900">
                View all <ArrowRight className="w-4 h-4 ml-1" />
              </button>
            </div>
          </div>

          {/* Enhanced AI Insights Panel */}
          <div className="bg-gradient-to-r from-green-50 to-green-50/50 border-2 border-green-200 rounded-3xl p-8 mb-12">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-green-800 rounded-2xl flex items-center justify-center mr-4">
                  <BarChart3 className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">AI Market Insights</h3>
                  <p className="text-sm text-gray-600">Updated 5 minutes ago</p>
                </div>
              </div>
              <button className="text-sm font-medium text-green-800 hover:text-green-900 flex items-center">
                View detailed report <ArrowRight className="w-4 h-4 ml-1" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center border-2 border-green-200">
                  <TrendingUp className="w-5 h-5 text-green-800" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900 mb-1">Quantum Computing</p>
                  <p className="text-sm text-gray-600 mb-2">Domains up 45% this month</p>
                  <div className="flex items-center text-xs text-green-800 font-medium">
                    <div className="w-2 h-2 bg-green-800 rounded-full mr-2"></div>
                    High confidence
                  </div>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center border-2 border-green-200">
                  <Zap className="w-5 h-5 text-green-800" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900 mb-1">Clean Energy</p>
                  <p className="text-sm text-gray-600 mb-2">Strong growth potential</p>
                  <div className="flex items-center text-xs text-green-800 font-medium">
                    <div className="w-2 h-2 bg-green-800 rounded-full mr-2"></div>
                    Rising trend
                  </div>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center border-2 border-green-200">
                  <BarChart3 className="w-5 h-5 text-green-800" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900 mb-1">AI/ML Domains</p>
                  <p className="text-sm text-gray-600 mb-2">92% investment success rate</p>
                  <div className="flex items-center text-xs text-green-800 font-medium">
                    <div className="w-2 h-2 bg-green-800 rounded-full mr-2"></div>
                    Top performer
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Domain Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {aiSuggestions.map((domain, index) => (
              <DomainCard key={domain.name} domain={domain} index={index} />
            ))}
          </div>

          {/* Load More */}
          <div className="text-center mt-16">
            <button className="px-8 py-4 bg-green-800 text-white font-semibold rounded-2xl hover:bg-green-900 transition-colors shadow-lg">
              Discover More Domains
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}