"use client"

import { useState, useRef } from "react"
import { Search, Sparkles } from "lucide-react"

export function AnimatedSearchBar() {
  const [isFocused, setIsFocused] = useState(false)
  const [searchValue, setSearchValue] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)

  const suggestions = ["tech.com", "startup.ai", "crypto.io", "fintech.co", "blockchain.org"]

  return (
    <div className="relative max-w-2xl mx-auto">
      <div className={`relative transition-all duration-500 ease-out ${isFocused ? "scale-105" : "scale-100"}`}>
        <div className="relative">
          <input
            ref={inputRef}
            type="text"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder="Search for your perfect domain..."
            className={`w-full px-6 py-4 pl-14 pr-20 text-lg bg-white border-2 border-gray-200 rounded-3xl text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-4 focus:ring-green-100 focus:border-green-300 transition-all duration-300 ${
              isFocused ? "shadow-2xl" : "shadow-lg"
            }`}
          />

          <Search
            className={`absolute left-5 top-1/2 transform -translate-y-1/2 w-5 h-5 transition-colors duration-300 ${
              isFocused ? "text-green-800" : "text-gray-400"
            }`}
          />

          <button
            className={`absolute right-3 top-1/2 transform -translate-y-1/2 px-4 py-2 bg-green-800 text-white rounded-xl font-medium transition-all duration-300 hover:bg-green-900 hover:shadow-lg ${
              isFocused ? "opacity-100" : "opacity-90"
            }`}
          >
            <Sparkles className="w-4 h-4" />
          </button>
        </div>

        {/* AI suggestions */}
        {isFocused && (
          <div className="absolute top-full left-0 right-0 mt-4 bg-white border-2 border-gray-200 rounded-2xl p-6 animate-fade-in shadow-xl">
            <div className="text-sm text-gray-600 mb-4 flex items-center font-medium">
              <Sparkles className="w-4 h-4 mr-2 text-green-800" />
              AI Suggestions
            </div>
            <div className="space-y-2">
              {suggestions.map((domain, index) => (
                <button
                  key={domain}
                  className="w-full text-left px-4 py-3 text-gray-900 hover:bg-green-50 rounded-lg transition-colors duration-200 font-medium"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  {domain}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
