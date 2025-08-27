"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Search, Clock, TrendingUp, DollarSign, Gavel, ShoppingCart, Eye, Users, Loader2, AlertCircle } from "lucide-react"
import { useAuctionStore, useDomainStore } from "@/store/store"
import { toast } from "sonner"

export function MarketplacePage() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState("auctions")
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [sortBy, setSortBy] = useState("ending-soon")
  const [user, setUser] = useState(null)
  const [placingBid, setPlacingBid] = useState(false)
  const [bidAmount, setBidAmount] = useState("")
  const [selectedDomain, setSelectedDomain] = useState(null)
  
  const { auctions, fetchAuctions, loading: auctionsLoading, error: auctionsError } = useAuctionStore()
  const { domains, fetchDomains, loading: domainsLoading, error: domainsError } = useDomainStore()
  
  const [auctionDomains, setAuctionDomains] = useState([])
  const [buyNowDomains, setBuyNowDomains] = useState([])
  const [filteredAuctions, setFilteredAuctions] = useState([])
  const [filteredBuyNow, setFilteredBuyNow] = useState([])

  useEffect(() => {
    fetchAuctions()
    fetchDomains()
  }, [])

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const userStr = localStorage.getItem('user')
      if (userStr) {
        try {
          const userData = JSON.parse(userStr)
          setUser(userData)
        } catch (error) {
          console.error('Error parsing user data:', error)
        }
      }
    }
  }, [])

  useEffect(() => {
    if (auctions && auctions.length > 0) {
      const processedAuctions = auctions.map(auction => {
        const domain = auction.domainId
        const auctionDuration = 24 * 60 * 60 * 1000
        const auctionStartTime = new Date(auction.createdAt).getTime()
        const auctionEndTime = auctionStartTime + auctionDuration
        const timeLeft = Math.max(0, auctionEndTime - Date.now())
        
        return {
          id: auction.id,
          domainId: domain?.id,
          name: domain?.name,
          description: domain?.description,
          category: domain?.category || "General",
          currentBid: parseFloat(auction.highestBid || auction.minBid || 0),
          minBid: parseFloat(auction.minBid || 0),
          biddingEndTime: auction.biddingTime ? new Date(auction.biddingTime) : null,
          totalBids: auction.bids?.length || 0,
          bids: auction.bids || [],
          timeLeft: timeLeft,
          views: domain?.views || 0,
          seller: domain?.ownedBy?.name || "Anonymous",
          currency: domain?.currency || '$'
        }
      })
      setAuctionDomains(processedAuctions)
    }
  }, [auctions])

  useEffect(() => {
    if (domains && domains.length > 0) {
      const buyNow = domains.filter(domain => 
        domain.status === 'on sale' || domain.status === 'available'
      ).map(domain => ({
        id: domain.id,
        name: domain.name,
        description: domain.description,
        category: domain.category || "General",
        price: parseFloat(domain.price || 0),
        minOffer: parseFloat(domain.minOffer || 0),
        views: domain.views || 0,
        seller: domain.ownedBy?.name || "Anonymous",
        currency: domain.currency || '$',
        status: domain.status
      }))
      setBuyNowDomains(buyNow)
    }
  }, [domains])

  useEffect(() => {
    filterAndSortDomains()
  }, [searchTerm, selectedCategory, sortBy, auctionDomains, buyNowDomains])

  useEffect(() => {
    const timer = setInterval(() => {
      setAuctionDomains(prevDomains => 
        prevDomains.map(domain => ({
          ...domain,
          timeLeft: Math.max(0, domain.timeLeft - 1000)
        }))
      )
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const filterAndSortDomains = () => {
    let filteredA = [...auctionDomains]
    let filteredB = [...buyNowDomains]

    if (searchTerm) {
      filteredA = filteredA.filter(domain =>
        domain.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        domain.description?.toLowerCase().includes(searchTerm.toLowerCase())
      )
      filteredB = filteredB.filter(domain =>
        domain.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        domain.description?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    if (selectedCategory !== "all") {
      filteredA = filteredA.filter(domain => domain.category === selectedCategory)
      filteredB = filteredB.filter(domain => domain.category === selectedCategory)
    }

    switch (sortBy) {
      case "ending-soon":
        filteredA.sort((a, b) => a.timeLeft - b.timeLeft)
        break
      case "price-low":
        filteredA.sort((a, b) => a.currentBid - b.currentBid)
        filteredB.sort((a, b) => a.price - b.price)
        break
      case "price-high":
        filteredA.sort((a, b) => b.currentBid - a.currentBid)
        filteredB.sort((a, b) => b.price - a.price)
        break
      case "most-bids":
        filteredA.sort((a, b) => b.totalBids - a.totalBids)
        break
      case "most-viewed":
        filteredA.sort((a, b) => b.views - a.views)
        filteredB.sort((a, b) => b.views - a.views)
        break
    }

    setFilteredAuctions(filteredA)
    setFilteredBuyNow(filteredB)
  }

  const formatTimeLeft = (milliseconds) => {
    if (milliseconds <= 0) return "Ended"
    const hours = Math.floor(milliseconds / 3600000)
    const minutes = Math.floor((milliseconds % 3600000) / 60000)
    const days = Math.floor(hours / 24)
    
    if (days > 0) {
      return `${days}d ${hours % 24}h`
    } else if (hours > 0) {
      return `${hours}h ${minutes}m`
    } else {
      return `${minutes}m`
    }
  }

  const handlePlaceBid = async (domain) => {
    if (!user) {
      router.push('/login')
      return
    }

    const bidValue = parseFloat(bidAmount)
    const minimumBid = domain.currentBid + 100
    
    if (!bidAmount || bidValue < minimumBid) {
      toast.error(`Minimum bid must be $${minimumBid.toLocaleString()}`)
      return
    }

    setPlacingBid(true)
    try {
      const response = await fetch('http://localhost:3000/domains/auction/bid', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          auctionId: domain.id,
          bidAmount: bidValue,
          currency: domain.currency
        })
      })

      const result = await response.json()
      if (!response.ok) throw new Error(result.message || 'Failed to place bid')

      await fetchAuctions()
      setBidAmount("")
      setSelectedDomain(null)
      toast.success(`Bid placed successfully for ${domain.currency}${bidValue.toLocaleString()}`)
    } catch (error) {
      toast.error(error.message || 'Failed to place bid')
    } finally {
      setPlacingBid(false)
    }
  }

  const handleBuyNow = async (domain) => {
    if (!user) {
      router.push('/login')
      return
    }
    
    try {
      const response = await fetch('http://localhost:3000/domains/sale', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          domainId: domain.domainId || domain.id,
          price: domain.currentBid || domain.price,
          sellerId: domain.seller,
          buyerId: user.id
        })
      })
      
      const result = await response.json()
      if (!response.ok) throw new Error(result.message || 'Failed to purchase')
      
      router.push('/dashboard/domains')
    } catch (error) {
      toast.error(error.message || 'Failed to purchase domain')
    }
  }

  const categories = [
    "all",
    "Technology",
    "Finance",
    "Healthcare",
    "E-commerce",
    "Education",
    "Entertainment",
    "Real Estate",
    "Travel",
    "Food & Beverage",
  ]

  const loading = auctionsLoading || domainsLoading
  const error = auctionsError || domainsError

  if (loading) {
    return (
      <div className="pt-20 min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-green-800 mx-auto mb-4" />
          <p className="text-gray-600">Loading marketplace...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="pt-20 min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Error loading marketplace</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <button 
            onClick={() => { fetchAuctions(); fetchDomains(); }}
            className="px-6 py-2 bg-green-800 text-white rounded-lg hover:bg-green-700"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="pt-20 min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Domain Marketplace</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">Discover and bid on premium domains or buy them instantly</p>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-sm mb-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex">
              <button
                onClick={() => setActiveTab("auctions")}
                className={`py-4 px-6 border-b-2 font-medium text-sm ${
                  activeTab === "auctions"
                    ? "border-green-800 text-green-800"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Gavel className="w-4 h-4" />
                  Auctions ({auctionDomains.length})
                </div>
              </button>
              <button
                onClick={() => setActiveTab("buy-now")}
                className={`py-4 px-6 border-b-2 font-medium text-sm ${
                  activeTab === "buy-now"
                    ? "border-green-800 text-green-800"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                <div className="flex items-center gap-2">
                  <ShoppingCart className="w-4 h-4" />
                  Buy Now ({buyNowDomains.length})
                </div>
              </button>
            </nav>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder="Search domains..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            
            <select 
              value={selectedCategory} 
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              {categories.map(category => (
                <option key={category} value={category}>
                  {category === "all" ? "All Categories" : category}
                </option>
              ))}
            </select>
            
            <select 
              value={sortBy} 
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="ending-soon">Ending Soon</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              {activeTab === "auctions" && <option value="most-bids">Most Bids</option>}
              <option value="most-viewed">Most Viewed</option>
            </select>
          </div>
        </div>

        {/* Auctions Table */}
        {activeTab === "auctions" && (
          <div className="bg-white rounded-lg shadow-sm overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Domain</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Min Bid</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Current Bid</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bids</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bidding Ends</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time Left</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredAuctions.map((domain) => (
                  <tr key={domain.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{domain.name}</div>
                        {domain.description && (
                          <div className="text-sm text-gray-500 truncate max-w-xs">{domain.description}</div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{domain.category}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {domain.currency}{domain.minBid.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600">
                      {domain.currency}{domain.currentBid.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{domain.totalBids}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {domain.biddingEndTime ? new Date(domain.biddingEndTime).toLocaleDateString() : 'Not set'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`text-sm font-medium ${
                        domain.timeLeft < 3600000 ? 'text-red-600' : 
                        domain.timeLeft < 86400000 ? 'text-yellow-600' : 'text-gray-600'
                      }`}>
                        {formatTimeLeft(domain.timeLeft)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex gap-2">
                        <button
                          onClick={() => setSelectedDomain(domain)}
                          className="text-green-600 hover:text-green-900"
                        >
                          Place Bid
                        </button>
                        <button
                          onClick={() => handleBuyNow(domain)}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          Buy Now
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredAuctions.length === 0 && (
              <div className="text-center py-12">
                <Gavel className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No auction domains found</p>
              </div>
            )}
          </div>
        )}

        {/* Buy Now Table */}
        {activeTab === "buy-now" && (
          <div className="bg-white rounded-lg shadow-sm overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Domain</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Min Offer</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Views</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredBuyNow.map((domain) => (
                  <tr key={domain.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{domain.name}</div>
                        {domain.description && (
                          <div className="text-sm text-gray-500 truncate max-w-xs">{domain.description}</div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{domain.category}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600">
                      {domain.currency}{domain.price.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {domain.minOffer ? `${domain.currency}${domain.minOffer.toLocaleString()}` : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex items-center gap-1">
                        <Eye className="h-3 w-3" />
                        {domain.views}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        domain.status === 'on sale' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {domain.status === 'on sale' ? 'For Sale' : 'Available'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => handleBuyNow(domain)}
                        className="text-green-600 hover:text-green-900"
                      >
                        Buy Now
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredBuyNow.length === 0 && (
              <div className="text-center py-12">
                <ShoppingCart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No domains available for direct purchase</p>
              </div>
            )}
          </div>
        )}

        {/* Bid Modal */}
        {selectedDomain && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-md w-full p-6">
              <h3 className="text-lg font-semibold mb-4">Place Bid on {selectedDomain.name}</h3>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600">Current Bid</p>
                  <p className="text-2xl font-bold text-green-600">
                    {selectedDomain.currency}{selectedDomain.currentBid.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Minimum Bid</p>
                  <p className="font-semibold">
                    {selectedDomain.currency}{(selectedDomain.currentBid + 100).toLocaleString()}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Your Bid</label>
                  <input
                    type="number"
                    value={bidAmount}
                    onChange={(e) => setBidAmount(e.target.value)}
                    placeholder={`Min: ${selectedDomain.currency}${(selectedDomain.currentBid + 100).toLocaleString()}`}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => handlePlaceBid(selectedDomain)}
                    disabled={placingBid}
                    className="flex-1 px-4 py-2 bg-green-800 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                  >
                    {placingBid ? (
                      <div className="flex items-center justify-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Placing Bid...
                      </div>
                    ) : (
                      'Place Bid'
                    )}
                  </button>
                  <button
                    onClick={() => { setSelectedDomain(null); setBidAmount(''); }}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}