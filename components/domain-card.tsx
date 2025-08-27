import { TrendingUp, Eye, Heart } from "lucide-react"

interface DomainCardProps {
  domain: {
    name: string
    price: number
    category: string
    confidence: number
    trend: string
    views: number
    likes: number
    description: string
  }
  index: number
}

export function DomainCard({ domain, index }: DomainCardProps) {
  return (
    <div
      className="bg-white border border-gray-100 rounded-3xl p-8 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group"
      style={{ animationDelay: `${index * 0.1}s` }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <span className="px-3 py-1 bg-green-100 text-green-800 text-sm font-medium rounded-full">{domain.category}</span>
        <button className="p-2 hover:bg-gray-50 rounded-full transition-colors">
          <Heart className="w-4 h-4 text-gray-400 group-hover:text-green-600 transition-colors" />
        </button>
      </div>

      {/* Domain name - Hero element */}
      <h3 className="text-2xl font-bold text-gray-900 mb-3 tracking-tight group-hover:text-gray-700 transition-colors">
        {domain.name}
      </h3>

      {/* Description */}
      <p className="text-gray-600 mb-6 text-sm leading-relaxed">{domain.description}</p>

      {/* AI Confidence - Enhanced with better styling */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-gray-700">AI Confidence</span>
          <span className="text-sm font-bold text-green-800">{domain.confidence}%</span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-2">
          <div
            className="bg-green-800 h-2 rounded-full transition-all duration-1000"
            style={{ width: `${domain.confidence}%` }}
          />
        </div>
      </div>

      {/* Stats - Minimal design */}
      <div className="flex items-center justify-between mb-8 text-sm text-gray-500">
        <div className="flex items-center space-x-1">
          <Eye className="w-4 h-4" />
          <span>{domain.views.toLocaleString()}</span>
        </div>
        <div className="flex items-center space-x-1">
          <TrendingUp className="w-4 h-4 text-green-600" />
          <span>Trending</span>
        </div>
      </div>

      {/* Price and CTA - Enhanced with better button styling */}
      <div className="flex items-center justify-between">
        <div>
          <div className="text-3xl font-bold text-gray-900 tracking-tight">${domain.price.toLocaleString()}</div>
          <div className="text-sm text-gray-500 mt-1">Buy Now</div>
        </div>
        <button className="px-6 py-3 bg-green-800 text-white rounded-xl hover:bg-green-900 transition-colors shadow-sm font-medium">
          View Details
        </button>
      </div>
    </div>
  )
}
