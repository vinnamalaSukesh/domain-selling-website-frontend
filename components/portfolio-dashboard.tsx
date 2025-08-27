"use client"

import { useState } from "react"
import { Plus, TrendingUp, DollarSign, Eye, MoreHorizontal } from "lucide-react"

export function PortfolioDashboard() {
  const [activeTab, setActiveTab] = useState("overview")

  const portfolioStats = {
    totalValue: 245000,
    totalDomains: 23,
    monthlyRevenue: 12500,
    avgGrowth: 15.3,
  }

  const domains = [
    {
      name: "startup.ai",
      status: "active",
      purchasePrice: 12500,
      currentValue: 18900,
      monthlyRevenue: 450,
      growth: 51.2,
    },
    {
      name: "crypto.exchange",
      status: "pending",
      purchasePrice: 25000,
      currentValue: 32100,
      monthlyRevenue: 890,
      growth: 28.4,
    },
    {
      name: "green.energy",
      status: "active",
      purchasePrice: 18900,
      currentValue: 23400,
      monthlyRevenue: 320,
      growth: 23.8,
    },
    {
      name: "health.tech",
      status: "sold",
      purchasePrice: 22100,
      currentValue: 35600,
      monthlyRevenue: 0,
      growth: 61.1,
    },
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800"
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "sold":
        return "bg-blue-100 text-blue-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="pt-20 min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center px-4 py-2 bg-green-50 border border-green-200 rounded-full text-sm font-medium text-green-800 mb-8">
            <TrendingUp className="w-4 h-4 mr-2" />
            Your domain portfolio
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">Portfolio Dashboard</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed mb-8">Manage and track your domain investments with AI-powered insights and analytics</p>
          <button className="px-8 py-4 bg-green-800 text-white font-semibold rounded-2xl hover:bg-green-900 transition-colors flex items-center mx-auto shadow-lg">
            <Plus className="w-5 h-5 mr-2" />
            Add New Domain
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          <div className="bg-white p-8 rounded-3xl shadow-sm border-2 border-gray-200 hover:shadow-lg transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-2">Total Portfolio Value</p>
                <p className="text-3xl font-bold text-gray-900">${portfolioStats.totalValue.toLocaleString()}</p>
              </div>
              <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center">
                <DollarSign className="w-8 h-8 text-green-800" />
              </div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl shadow-sm border-2 border-gray-200 hover:shadow-lg transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-2">Total Domains</p>
                <p className="text-3xl font-bold text-gray-900">{portfolioStats.totalDomains}</p>
              </div>
              <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center">
                <Eye className="w-8 h-8 text-green-800" />
              </div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl shadow-sm border-2 border-gray-200 hover:shadow-lg transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-2">Monthly Revenue</p>
                <p className="text-3xl font-bold text-gray-900">${portfolioStats.monthlyRevenue.toLocaleString()}</p>
              </div>
              <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center">
                <TrendingUp className="w-8 h-8 text-green-800" />
              </div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl shadow-sm border-2 border-gray-200 hover:shadow-lg transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-2">Avg Growth</p>
                <p className="text-3xl font-bold text-green-800">+{portfolioStats.avgGrowth}%</p>
              </div>
              <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center">
                <TrendingUp className="w-8 h-8 text-green-800" />
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-3xl shadow-lg border-2 border-gray-200 overflow-hidden">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-8">
              {["overview", "domains", "analytics", "transactions"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`py-6 px-1 border-b-2 font-medium text-sm capitalize transition-colors ${
                    activeTab === tab
                      ? "border-green-800 text-green-800"
                      : "border-transparent text-gray-500 hover:text-gray-700"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </nav>
          </div>

          {/* Domain List */}
          <div className="p-8">
            <div className="space-y-6">
              {domains.map((domain, index) => (
                <div
                  key={domain.name}
                  className="flex items-center justify-between p-6 bg-gray-50 rounded-2xl hover:bg-gray-100 transition-colors border border-gray-200"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-14 h-14 bg-green-800 rounded-2xl flex items-center justify-center">
                      <span className="text-white font-bold text-lg">{domain.name.charAt(0).toUpperCase()}</span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{domain.name}</h3>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(domain.status)}`}>
                          {domain.status}
                        </span>
                        <span className="text-sm text-gray-500">
                          Purchased: ${domain.purchasePrice.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-8">
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">${domain.currentValue.toLocaleString()}</p>
                      <p className="text-sm text-green-600">+{domain.growth}%</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">${domain.monthlyRevenue}/mo</p>
                      <p className="text-sm text-gray-500">Revenue</p>
                    </div>
                    <button className="p-2 hover:bg-gray-200 rounded-lg transition-colors">
                      <MoreHorizontal className="w-5 h-5 text-gray-400" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Floating Action Button */}
      <button className="fixed bottom-8 right-8 w-16 h-16 bg-green-800 text-white rounded-full shadow-xl hover:bg-green-900 hover:scale-110 transition-all duration-200 flex items-center justify-center">
        <Plus className="w-6 h-6" />
      </button>
    </div>
  )
}