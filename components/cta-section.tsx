"use client"

import { ArrowRight, Sparkles, CheckCircle } from "lucide-react"

export function CTASection() {
  const features = [
    "No setup fees or monthly subscriptions",
    "AI-powered domain discovery",
    "Expert market insights and analytics",
    "Secure transactions with escrow protection"
  ]

  return (
    <section className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="bg-green-800 rounded-3xl p-12 md:p-16 text-center relative overflow-hidden">
          {/* Background Pattern */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.1),transparent_70%)]" />
          
          <div className="relative z-10">
            <div className="inline-flex items-center px-4 py-2 bg-green-700 rounded-full text-sm font-medium text-green-100 mb-8">
              <Sparkles className="w-4 h-4 mr-2" />
              Start your domain journey today
            </div>
            
            <h2 className="text-5xl md:text-6xl font-bold text-white mb-8 leading-tight">
              Ready to Discover
              <br />
              Your Next Big Domain?
            </h2>
            
            <p className="text-xl text-green-100 max-w-3xl mx-auto leading-relaxed mb-12">
              Join thousands of successful investors who use our AI-powered platform to discover, analyze, and invest in premium domains.
            </p>

            {/* Features List */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto mb-12">
              {features.map((feature, index) => (
                <div key={index} className="flex items-center text-green-100">
                  <CheckCircle className="w-5 h-5 mr-3 flex-shrink-0" />
                  <span className="text-left">{feature}</span>
                </div>
              ))}
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button className="px-8 py-4 bg-white text-green-800 font-semibold rounded-2xl hover:bg-gray-50 transition-colors shadow-lg inline-flex items-center">
                Start Free Discovery
                <ArrowRight className="w-5 h-5 ml-2" />
              </button>
              <button className="px-8 py-4 bg-transparent border-2 border-white text-white font-semibold rounded-2xl hover:bg-white hover:text-green-800 transition-colors">
                Watch Demo
              </button>
            </div>

            <p className="text-green-200 text-sm mt-6">
              No credit card required • Free AI analysis • Start in 30 seconds
            </p>
          </div>
        </div>

        {/* Bottom Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16 text-center">
          <div>
            <div className="text-3xl font-bold text-gray-900 mb-2">2.8M+</div>
            <div className="text-gray-600">Domains Analyzed</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-gray-900 mb-2">$156M+</div>
            <div className="text-gray-600">Transaction Volume</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-gray-900 mb-2">94%</div>
            <div className="text-gray-600">Success Rate</div>
          </div>
        </div>
      </div>
    </section>
  )
}