"use client"

import { useState, useEffect } from "react"
import { Clock, Gavel, Users } from "lucide-react"

export function AuctionPage() {
  const [timeLeft, setTimeLeft] = useState({
    days: 2,
    hours: 14,
    minutes: 32,
    seconds: 45,
  })

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 }
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 }
        } else if (prev.hours > 0) {
          return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 }
        } else if (prev.days > 0) {
          return { ...prev, days: prev.days - 1, hours: 23, minutes: 59, seconds: 59 }
        }
        return prev
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  const liveAuctions = [
    {
      name: "premium.finance",
      currentBid: 45000,
      bidders: 23,
      timeLeft: "2d 14h 32m",
      category: "Finance",
      description: "Premium finance domain with high commercial value",
    },
    {
      name: "crypto.trading",
      currentBid: 32500,
      bidders: 18,
      timeLeft: "1d 8h 15m",
      category: "Crypto",
      description: "Perfect for cryptocurrency trading platforms",
    },
    {
      name: "ai.solutions",
      currentBid: 28900,
      bidders: 31,
      timeLeft: "3d 2h 45m",
      category: "Technology",
      description: "Ideal for AI and machine learning companies",
    },
  ]

  const [selectedAuction, setSelectedAuction] = useState(liveAuctions[0])
  const [bidAmount, setBidAmount] = useState("")

  return (
    <div className="pt-20 min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center px-4 py-2 bg-green-50 border border-green-200 rounded-full text-sm font-medium text-green-800 mb-8">
            <Gavel className="w-4 h-4 mr-2" />
            Live auctions happening now
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">Live Domain Auctions</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Bid on premium domains in real-time auctions. Don't miss out on valuable opportunities.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Auction */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
              {/* Featured Auction Header */}
              <div className="bg-green-800 p-8 text-white">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-2xl font-bold">{selectedAuction.name}</h2>
                  <span className="px-3 py-1 bg-white/20 rounded-full text-sm font-medium">
                    {selectedAuction.category}
                  </span>
                </div>
                <p className="text-green-100">{selectedAuction.description}</p>
              </div>

              {/* Auction Details */}
              <div className="p-6">
                {/* Current Bid */}
                <div className="text-center mb-8">
                  <div className="text-sm text-gray-600 mb-2">Current Highest Bid</div>
                  <div className="text-4xl font-bold text-gray-900 mb-2">
                    ${selectedAuction.currentBid.toLocaleString()}
                  </div>
                  <div className="flex items-center justify-center text-sm text-gray-500">
                    <Users className="w-4 h-4 mr-1" />
                    {selectedAuction.bidders} bidders
                  </div>
                </div>

                {/* Countdown Timer */}
                <div className="bg-green-50 border border-green-200 rounded-2xl p-8 mb-8">
                  <div className="text-center mb-4">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Time Remaining</h3>
                  </div>
                  <div className="grid grid-cols-4 gap-4 text-center">
                    <div className="bg-white rounded-lg p-4 shadow-sm">
                      <div className="text-2xl font-bold text-gray-900">{timeLeft.days}</div>
                      <div className="text-sm text-gray-500">Days</div>
                    </div>
                    <div className="bg-white rounded-lg p-4 shadow-sm">
                      <div className="text-2xl font-bold text-gray-900">{timeLeft.hours}</div>
                      <div className="text-sm text-gray-500">Hours</div>
                    </div>
                    <div className="bg-white rounded-lg p-4 shadow-sm">
                      <div className="text-2xl font-bold text-gray-900">{timeLeft.minutes}</div>
                      <div className="text-sm text-gray-500">Minutes</div>
                    </div>
                    <div className="bg-white rounded-lg p-4 shadow-sm">
                      <div className="text-2xl font-bold text-green-800">{timeLeft.seconds}</div>
                      <div className="text-sm text-gray-500">Seconds</div>
                    </div>
                  </div>
                </div>

                {/* Bidding Interface */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Your Bid Amount</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                      <input
                        type="number"
                        value={bidAmount}
                        onChange={(e) => setBidAmount(e.target.value)}
                        placeholder={`Minimum: ${(selectedAuction.currentBid + 500).toLocaleString()}`}
                        className="w-full pl-8 pr-4 py-4 bg-white border-2 border-gray-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-green-100 focus:border-green-300 text-lg"
                      />
                    </div>
                  </div>

                  <div className="flex space-x-3">
                    <button className="flex-1 px-6 py-4 bg-green-800 text-white font-semibold rounded-2xl hover:bg-green-900 transition-colors flex items-center justify-center shadow-lg">
                      <Gavel className="w-5 h-5 mr-2" />
                      Place Bid
                    </button>
                    <button className="px-6 py-4 bg-white border-2 border-gray-200 text-gray-700 font-medium rounded-2xl hover:bg-gray-50 transition-colors">
                      Auto Bid
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Live Auctions List */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Clock className="w-5 h-5 mr-2 text-green-800" />
                Live Auctions
              </h3>
              <div className="space-y-4">
                {liveAuctions.map((auction, index) => (
                  <div
                    key={auction.name}
                    onClick={() => setSelectedAuction(auction)}
                    className={`p-4 rounded-xl cursor-pointer transition-colors ${
                      selectedAuction.name === auction.name
                        ? "bg-green-50 border-2 border-green-200"
                        : "bg-gray-50 hover:bg-gray-100"
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-semibold text-gray-900">{auction.name}</h4>
                      <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">LIVE</span>
                    </div>
                    <div className="text-sm text-gray-600 mb-2">Current: ${auction.currentBid.toLocaleString()}</div>
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>{auction.bidders} bidders</span>
                      <span>{auction.timeLeft}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bid History */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Bids</h3>
              <div className="space-y-3">
                {[
                  { bidder: "User***123", amount: 45000, time: "2 min ago" },
                  { bidder: "Domain***Pro", amount: 44500, time: "5 min ago" },
                  { bidder: "Invest***456", amount: 44000, time: "8 min ago" },
                  { bidder: "Tech***Guru", amount: 43500, time: "12 min ago" },
                ].map((bid, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0"
                  >
                    <div>
                      <div className="font-medium text-gray-900">{bid.bidder}</div>
                      <div className="text-sm text-gray-500">{bid.time}</div>
                    </div>
                    <div className="font-semibold text-gray-900">${bid.amount.toLocaleString()}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}