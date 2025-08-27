"use client"

import { Star, Quote, ArrowRight } from "lucide-react"

export function TrustSection() {
  const testimonials = [
    {
      name: "Sarah Chen",
      role: "Domain Investor",
      company: "Chen Capital",
      content: "The transparent pricing and secure escrow service made my first million-dollar domain transaction seamless. Best marketplace I've used.",
      rating: 5,
      avatar: "SC"
    },
    {
      name: "Marcus Rodriguez",
      role: "Startup Founder",
      company: "TechVentures",
      content: "Found our perfect brand domain through their curated marketplace. The domain history reports gave us confidence in our purchase.",
      rating: 5,
      avatar: "MR"
    },
    {
      name: "Jennifer Walsh",
      role: "Investment Manager",
      company: "Digital Assets Fund",
      content: "The analytics and market insights have transformed how we approach domain investing. ROI has improved significantly.",
      rating: 5,
      avatar: "JW"
    }
  ]

  const logos = [
    "TechCrunch", "Forbes", "Wired", "VentureBeat", "Bloomberg", "WSJ"
  ]

  return (
    <section className="py-24 bg-gray-50">
      <div className="max-w-7xl mx-auto px-6">
        {/* Featured In */}
        <div className="text-center mb-20">
          <p className="text-sm font-medium text-gray-600 mb-8">FEATURED IN</p>
          <div className="flex flex-wrap items-center justify-center gap-12 opacity-60">
            {logos.map((logo, index) => (
              <div key={index} className="text-xl font-bold text-gray-800">
                {logo}
              </div>
            ))}
          </div>
        </div>

        {/* Testimonials Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center px-4 py-2 bg-green-50 border border-green-200 rounded-full text-sm font-medium text-green-800 mb-8">
            <Star className="w-4 h-4 mr-2" />
            Trusted by investors worldwide
          </div>
          <h2 className="text-5xl md:text-6xl font-bold text-gray-900 mb-8 leading-tight">
            What Our Users Say
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Join thousands of successful domain investors who trust our platform for their portfolio growth.
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {testimonials.map((testimonial, index) => (
            <div
              key={testimonial.name}
              className="bg-white p-8 rounded-3xl border-2 border-gray-200 hover:shadow-lg transition-all duration-300"
            >
              <div className="flex items-center mb-6">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 text-green-600 fill-current" />
                ))}
              </div>
              
              <Quote className="w-8 h-8 text-green-800 mb-4" />
              
              <p className="text-gray-700 leading-relaxed mb-6">
                "{testimonial.content}"
              </p>
              
              <div className="flex items-center">
                <div className="w-12 h-12 bg-green-800 rounded-full flex items-center justify-center mr-4">
                  <span className="text-white font-bold text-sm">{testimonial.avatar}</span>
                </div>
                <div>
                  <div className="font-semibold text-gray-900">{testimonial.name}</div>
                  <div className="text-sm text-gray-600">{testimonial.role}, {testimonial.company}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Stats */}
        <div className="bg-white rounded-3xl border-2 border-gray-200 p-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-gray-900 mb-2">4.9/5</div>
              <div className="text-gray-600">Average Rating</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-gray-900 mb-2">50K+</div>
              <div className="text-gray-600">Happy Users</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-gray-900 mb-2">$2.1B</div>
              <div className="text-gray-600">Domains Transacted</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-gray-900 mb-2">99.9%</div>
              <div className="text-gray-600">Uptime</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}