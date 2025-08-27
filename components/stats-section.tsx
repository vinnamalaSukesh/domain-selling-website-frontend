"use client"

import { useEffect, useState } from "react"
import { TrendingUp, Users, DollarSign, Globe } from "lucide-react"

export function StatsSection() {
  const [counts, setCounts] = useState({
    domains: 0,
    transactions: 0,
    revenue: 0,
    users: 0,
  })

  const finalCounts = {
    domains: 2847293,
    transactions: 156847,
    revenue: 9500000,
    users: 45892,
  }

  useEffect(() => {
    const duration = 2000 // 2 seconds
    const steps = 60
    const stepDuration = duration / steps

    let step = 0
    const timer = setInterval(() => {
      step++
      const progress = step / steps

      setCounts({
        domains: Math.floor(finalCounts.domains * progress),
        transactions: Math.floor(finalCounts.transactions * progress),
        revenue: Math.floor(finalCounts.revenue * progress),
        users: Math.floor(finalCounts.users * progress),
      })

      if (step >= steps) {
        clearInterval(timer)
        setCounts(finalCounts)
      }
    }, stepDuration)

    return () => clearInterval(timer)
  }, [])

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`
    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(0)}K`
    }
    return num.toLocaleString()
  }

  const formatRevenue = (num: number) => {
    return `$${(num / 1000000).toFixed(1)}M`
  }

  const stats = [
    {
      icon: Globe,
      value: formatNumber(counts.domains),
      label: "Domains Discovered",
      description: "AI-analyzed domains",
      color: "text-green-100",
      bgColor: "bg-green-700/20"
    },
    {
      icon: TrendingUp,
      value: formatNumber(counts.transactions),
      label: "Transactions",
      description: "Successful transfers",
      color: "text-green-100",
      bgColor: "bg-green-700/20"
    },
    {
      icon: DollarSign,
      value: formatRevenue(counts.revenue),
      label: "Revenue Generated",
      description: "Total marketplace value",
      color: "text-green-100",
      bgColor: "bg-green-700/20"
    },
    {
      icon: Users,
      value: formatNumber(counts.users),
      label: "Active Users",
      description: "Growing community",
      color: "text-green-100",
      bgColor: "bg-green-700/20"
    }
  ]

  return (
    <section className="relative py-32 bg-green-800 overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.1),transparent_70%)]" />
      
      <div className="relative max-w-7xl mx-auto px-6">
        <div className="text-center mb-24">
          <div className="inline-flex items-center px-4 py-2 bg-green-700/30 backdrop-blur-sm border border-green-600/30 rounded-full text-sm font-medium text-green-100 mb-8">
            <TrendingUp className="w-4 h-4 mr-2" />
            Trusted platform metrics
          </div>
          <h2 className="text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-8 leading-tight">
            Trusted by Domain
            <br />
            Investors Worldwide
          </h2>
          <p className="text-xl md:text-2xl text-green-100 max-w-3xl mx-auto leading-relaxed">
            Join thousands of successful domain investors who trust our platform for their portfolio growth.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {stats.map((stat, index) => {
            const Icon = stat.icon
            return (
              <div
                key={stat.label}
                className="relative group"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                {/* Card */}
                <div className="bg-green-700/20 backdrop-blur-sm border border-green-600/30 rounded-3xl p-8 hover:bg-green-700/30 transition-all duration-300 hover:scale-105 hover:border-green-500/50">
                  {/* Icon */}
                  <div className={`w-16 h-16 ${stat.bgColor} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  
                  {/* Number - Extra spacing here */}
                  <div className="mb-4">
                    <div className="text-6xl md:text-7xl font-bold text-white leading-none tracking-tighter">
                      {stat.value}
                    </div>
                  </div>
                  
                  {/* Label */}
                  <div className="mb-2">
                    <div className="text-lg font-semibold text-white">
                      {stat.label}
                    </div>
                  </div>
                  
                  {/* Description */}
                  <div className="text-sm text-green-200 opacity-80">
                    {stat.description}
                  </div>
                </div>

                {/* Glow effect on hover */}
                <div className="absolute inset-0 bg-green-400/10 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>
            )
          })}
        </div>

        {/* Bottom accent */}
        <div className="mt-24 text-center">
          <div className="inline-flex items-center space-x-8">
            <div className="flex items-center text-green-200">
              <div className="w-2 h-2 bg-green-400 rounded-full mr-3 animate-pulse"></div>
              <span className="text-sm font-medium">Live data updates</span>
            </div>
            <div className="flex items-center text-green-200">
              <div className="w-2 h-2 bg-green-400 rounded-full mr-3 animate-pulse"></div>
              <span className="text-sm font-medium">Verified metrics</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}