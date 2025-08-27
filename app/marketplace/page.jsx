
"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Search, Filter, Clock, TrendingUp, Users, DollarSign,Timer,Heart,Share2,ChevronDown,AlertCircle,Trophy,Gavel,Eye,Loader, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"
import { useAuctionStore, useDomainStore, useWishListStore } from "@/store/store"
import AuctionsTable from "./auctionsTable"
import DomainsTable from "./domainsTable"

function Page() {
  const router = useRouter()
  const { auctions, fetchAuctions, loading, error } = useAuctionStore()
  const { domains, fetchDomains } = useDomainStore()
  const { wishlist, fetchWishList, addToWishlist, removeFromWishlist, isInWishlist } = useWishListStore()
  const [auctionDomains, setAuctionDomains] = useState([])
  const [filteredDomains, setFilteredDomains] = useState([])
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [sortBy, setSortBy] = useState("ending-soon")
  const [user, setUser] = useState(null)
  const [activeTab, setActiveTab] = useState("auctions")

  useEffect(() => {
    fetchAuctions()
    fetchDomains()
    fetchWishList()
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
      let filteredAuctions = auctions
      
      if (user && user.id) {
        filteredAuctions = auctions.filter((auction) => {
          const domainOwnerId = typeof auction.domainId?.ownedBy === 'object' 
            ? auction.domainId.ownedBy?.id 
            : auction.domainId?.ownedBy
          
          return String(domainOwnerId) !== String(user.id)
        })
      }

      const processedAuctions = filteredAuctions.map(auction => {
        const domain = auction.domainId
        
        const auctionDuration = 24 * 60 * 60 * 1000 
        const auctionStartTime = new Date(auction.createdAt).getTime()
        const auctionEndTime = auctionStartTime + auctionDuration
        const timeLeft = Math.max(0, auctionEndTime - Date.now())
        
        return {
          ...domain,
          auctionId: auction.id,
          auctionCreatedAt: auction.createdAt,
          auctionStartTime: auctionStartTime,
          auctionEndTime: auctionEndTime,
          currentBid: parseFloat(auction.highestBid || auction.minBid || 0),
          biddingEndTime: auction.biddingTime ? new Date(auction.biddingTime) : null,
          minBid: parseFloat(auction.minBid || 0),
          totalBids: auction.bids?.length || 0,
          bids: auction.bids || [],
          timeLeft: timeLeft,
          category: domain.category || "General",
          watchers: domain.watchers || 0,
          views: domain.views || 0,
          minimumBidIncrement: 100,
          seller: domain.ownedBy?.name || domain.ownedBy || "Anonymous"
        }
      })
      
      setAuctionDomains(processedAuctions)
    }
  }, [auctions, user])
  
  useEffect(() => {
    filterAndSortDomains()
  }, [searchTerm, selectedCategory, sortBy, auctionDomains])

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
    let filtered = [...auctionDomains]

    if (searchTerm) {
      filtered = filtered.filter(domain =>
        domain.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (domain.description && domain.description.toLowerCase().includes(searchTerm.toLowerCase()))
      )
    }

    if (selectedCategory !== "all") {
      filtered = filtered.filter(domain => domain.category === selectedCategory)
    }

    switch (sortBy) {
      case "ending-soon":
        filtered.sort((a, b) => a.timeLeft - b.timeLeft)
        break
      case "price-low":
        filtered.sort((a, b) => a.currentBid - b.currentBid)
        break
      case "price-high":
        filtered.sort((a, b) => b.currentBid - a.currentBid)
        break
      case "most-bids":
        filtered.sort((a, b) => b.totalBids - a.totalBids)
        break
      case "most-watched":
        filtered.sort((a, b) => b.watchers - a.watchers)
        break
    }

    setFilteredDomains(filtered)
  }

  const categories = ['all']
  auctions.forEach((auction) => {
    if (auction.category && !categories.includes(auction.category)) {
      categories.push(auction.category)
    }
  })



  const toggleWatchlist = async (domainId) => {
    if (isInWishlist(domainId)) {
      const result = await removeFromWishlist(domainId)
      if (result.success) {
        toast.success("Removed from wishlist")
      } else {
        toast.error(result.message || "Failed to remove from wishlist")
      }
    } else {
      const result = await addToWishlist(domainId)
      if (result.success) {
        toast.success("Added to wishlist")
      } else {
        toast.error(result.message || "Failed to add to wishlist")
      }
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="absolute inset-0 bg-green-800 rounded-full blur-xl opacity-20 animate-pulse"></div>
            <Loader2 className="relative h-16 w-16 animate-spin text-green-800 mx-auto mb-4" />
          </div>
          <p className="text-gray-600 font-medium">Loading auction domains...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg border border-gray-200 p-8">
          <div className="bg-red-50 rounded-full p-4 w-fit mx-auto mb-4">
            <AlertCircle className="h-12 w-12 text-red-500" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 text-center mb-2">Error loading domains</h3>
          <p className="text-gray-600 text-center mb-6">{error}</p>
          <Button 
            onClick={() => fetchAuctions()}
            className="w-full bg-green-800 text-white hover:bg-green-900"
          >
            Try Again
          </Button>
        </div>
      </div>
    )
  }
  
  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-2">Domain Marketplace</h1>
          <p className="text-gray-500 mt-2 text-base sm:text-lg">Bid on premium domains or buy them instantly</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-8">
          <TabsList className="grid w-full max-w-md grid-cols-2 bg-gray-100 p-1.5 rounded-full">
            <TabsTrigger 
              value="auctions" 
              className="data-[state=active]:bg-green-800 data-[state=active]:text-white data-[state=active]:shadow-md font-medium transition-all duration-300 rounded-full px-4 py-2.5"
            >
              <Gavel className="w-4 h-4 mr-2" />
              Auctions
            </TabsTrigger>
            <TabsTrigger 
              value="buynow"
              className="data-[state=active]:bg-green-800 data-[state=active]:text-white data-[state=active]:shadow-md font-medium transition-all duration-300 rounded-full px-4 py-2.5"
            >
              <DollarSign className="w-4 h-4 mr-2" />
              Buy Now
            </TabsTrigger>
          </TabsList>

          <TabsContent value="auctions" className="mt-6">

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 lg:gap-6 mb-8">
          <Card className="bg-white border border-gray-200 shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden">
            <CardContent className="p-5 relative">
              <div className="absolute top-0 right-0 w-20 h-20 bg-green-50 rounded-full -mr-10 -mt-10 opacity-60"></div>
              <div className="relative flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">Active Auctions</p>
                  <p className="text-2xl font-bold text-gray-900">{filteredDomains.length}</p>
                </div>
                <div className="bg-green-800 p-2.5 rounded-lg">
                  <Gavel className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white border border-gray-200 shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden">
            <CardContent className="p-5 relative">
              <div className="absolute top-0 right-0 w-20 h-20 bg-green-50 rounded-full -mr-10 -mt-10 opacity-60"></div>
              <div className="relative flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">Total Bids</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {auctionDomains.reduce((acc, d) => acc + d.totalBids, 0)}
                  </p>
                </div>
                <div className="bg-green-800 p-2.5 rounded-lg">
                  <TrendingUp className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white border border-gray-200 shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden">
            <CardContent className="p-5 relative">
              <div className="absolute top-0 right-0 w-20 h-20 bg-green-50 rounded-full -mr-10 -mt-10 opacity-60"></div>
              <div className="relative flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">Domains with Bids</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {auctionDomains.filter(d => d.totalBids > 0).length}
                  </p>
                </div>
                <div className="bg-green-800 p-2.5 rounded-lg">
                  <Users className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white border border-gray-200 shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden">
            <CardContent className="p-5 relative">
              <div className="absolute top-0 right-0 w-20 h-20 bg-green-50 rounded-full -mr-10 -mt-10 opacity-60"></div>
              <div className="relative flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">Ending Soon</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {auctionDomains.filter(d => d.timeLeft < 86400000).length}
                  </p>
                </div>
                <div className="bg-green-800 p-2.5 rounded-lg">
                  <Clock className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
            </div>

            <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  type="text"
                  placeholder="Search domains..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-full md:w-[200px]">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category, index) => (
                  <SelectItem key={`${category}-${index}`} value={category}>
                    {category === "all" ? "All Categories" : category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-full md:w-[200px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ending-soon">Ending Soon</SelectItem>
                <SelectItem value="price-low">Price: Low to High</SelectItem>
                <SelectItem value="price-high">Price: High to Low</SelectItem>
                <SelectItem value="most-bids">Most Bids</SelectItem>
                <SelectItem value="most-watched">Most Watched</SelectItem>
              </SelectContent>
            </Select>
          </div>
            </div>

                <AuctionsTable 
              filteredDomains={filteredDomains}
              user={user}
              watchlist={wishlist}
              toggleWatchlist={toggleWatchlist}
              fetchAuctions={fetchAuctions}
              searchTerm={searchTerm}
            />

            {filteredDomains.length === 0 && auctionDomains.length > 0 && (
              <div className="bg-white rounded-lg shadow-md border border-gray-200 p-12 text-center">
                <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No domains found</h3>
                <p className="text-gray-600">Try adjusting your filters or search term</p>
              </div>
            )}

            {auctionDomains.length === 0 && (
              <div className="bg-white rounded-lg shadow-md border border-gray-200 p-12 text-center">
                <div className="bg-green-50 rounded-full p-4 w-fit mx-auto mb-4">
                  <Gavel className="h-12 w-12 text-green-800" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No Active Auctions</h3>
                <p className="text-gray-600 mb-4">There are currently no domains available for auction</p>
                <p className="text-sm text-gray-500">Check back later or browse our regular marketplace</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="buynow" className="mt-6">
            <DomainsTable domains={domains} user={user} wishlist={wishlist} toggleWatchlist={toggleWatchlist} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

export default Page