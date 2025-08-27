"use client"

import { TrendingUp, Sparkles, Zap, ArrowUpRight } from "lucide-react"
import { useState, useEffect } from "react"

export function FloatingDomains() {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const [randomPositions, setRandomPositions] = useState<{x: number, y: number}[]>([])

  const domains = [
    { 
      name: "startup.ai", 
      price: 12500, 
      confidence: 95,
      category: "AI/Tech",
      trend: "+12%",
      icon: Sparkles,
      color: "from-purple-400 to-pink-400"
    },
    { 
      name: "crypto.io", 
      price: 8900, 
      confidence: 88,
      category: "Finance",
      trend: "+8%",
      icon: Zap,
      color: "from-blue-400 to-cyan-400"
    },
    { 
      name: "fintech.co", 
      price: 15200, 
      confidence: 92,
      category: "Finance",
      trend: "+15%",
      icon: TrendingUp,
      color: "from-green-400 to-emerald-400"
    },
    { 
      name: "blockchain.org", 
      price: 22100, 
      confidence: 97,
      category: "Web3",
      trend: "+22%",
      icon: Zap,
      color: "from-orange-400 to-red-400"
    },
    { 
      name: "tech.com", 
      price: 45000, 
      confidence: 99,
      category: "Premium",
      trend: "+35%",
      icon: Sparkles,
      color: "from-indigo-400 to-purple-400"
    },
  ]

  useEffect(() => {
    // Generate random positions on mount (shifted left)
    const positions = domains.map((_, index) => ({
      x: 5 + (index * 18) + (Math.random() * 10 - 5),
      y: 10 + ((index % 2) * 35) + (Math.random() * 15 - 7.5)
    }))
    setRandomPositions(positions)
  }, [])

  if (randomPositions.length === 0) return null

  return (
    <div className="relative h-80 mt-12 mb-8">
      {/* Connection lines */}
      <svg className="absolute inset-0 w-full h-full opacity-10" style={{ zIndex: 0 }}>
        {domains.map((_, index) => {
          if (index === domains.length - 1) return null
          const x1 = `${randomPositions[index].x + 10}%`
          const y1 = `${randomPositions[index].y + 10}%`
          const x2 = `${randomPositions[index + 1].x + 10}%`
          const y2 = `${randomPositions[index + 1].y + 10}%`
          return (
            <line
              key={`line-${index}`}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="rgb(34 197 94)"
              strokeWidth="1"
              strokeDasharray="5,5"
              className="animate-pulse"
            />
          )
        })}
      </svg>

      {domains.map((domain, index) => {
        const Icon = domain.icon
        const isHovered = hoveredIndex === index
        
        return (
          <div
            key={domain.name}
            onMouseEnter={() => setHoveredIndex(index)}
            onMouseLeave={() => setHoveredIndex(null)}
            className={`absolute bg-white border-2 ${
              isHovered ? 'border-green-400 shadow-2xl scale-110' : 'border-gray-200 shadow-lg'
            } rounded-2xl p-5 transition-all duration-300 cursor-pointer group`}
            style={{
              left: `${randomPositions[index].x}%`,
              top: `${randomPositions[index].y}%`,
              zIndex: isHovered ? 10 : 1,
              animation: `float${index % 3 + 1} ${6 + index * 0.5}s ease-in-out infinite`,
              animationDelay: `${index * 0.2}s`
            }}
          >
            {/* Badge */}
            <div className={`absolute -top-2 -right-2 bg-gradient-to-r ${domain.color} text-white text-xs font-bold px-3 py-1 rounded-full flex items-center shadow-lg`}>
              <TrendingUp className="w-3 h-3 mr-1" />
              {domain.trend}
            </div>

            {/* Content */}
            <div className="flex items-start space-x-3">
              <div className={`w-10 h-10 bg-gradient-to-r ${domain.color} rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform`}>
                <Icon className="w-5 h-5 text-white" />
              </div>
              
              <div>
                <div className="flex items-center space-x-2 mb-1">
                  <h3 className="font-bold text-gray-900 group-hover:text-green-800 transition-colors">
                    {domain.name}
                  </h3>
                  {isHovered && (
                    <ArrowUpRight className="w-4 h-4 text-green-600 animate-bounce" />
                  )}
                </div>
                
                <div className="text-sm text-gray-600 mb-2">{domain.category}</div>
                
                <div className="flex items-baseline space-x-3">
                  <div className="text-2xl font-bold text-gray-900">
                    ${domain.price.toLocaleString()}
                  </div>
                  <div className="flex items-center">
                    <div className="text-sm font-medium text-green-600">
                      {domain.confidence}%
                    </div>
                    <div className="ml-2 text-xs text-gray-500">AI Score</div>
                  </div>
                </div>

                {/* Mini progress bar */}
                <div className="mt-2 w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className={`h-full bg-gradient-to-r ${domain.color} transition-all duration-1000`}
                    style={{ width: `${domain.confidence}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Hover tooltip */}
            {isHovered && (
              <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 px-3 py-1 bg-gray-900 text-white text-xs rounded-lg whitespace-nowrap animate-fade-in">
                Click to view details
                <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-gray-900 rotate-45" />
              </div>
            )}
          </div>
        )
      })}

      {/* Floating particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(6)].map((_, i) => (
          <div
            key={`particle-${i}`}
            className="absolute w-2 h-2 bg-green-400 rounded-full opacity-20"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animation: `floatParticle ${10 + i * 2}s linear infinite`,
              animationDelay: `${i * 0.5}s`
            }}
          />
        ))}
      </div>
    </div>
  )
}