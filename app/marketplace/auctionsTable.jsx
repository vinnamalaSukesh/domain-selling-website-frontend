"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Clock, Users, Heart, Loader2, ChevronUp, ChevronDown, MessageCircle, ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "sonner"
import MessageSellerModal from "@/components/MessageSellerModal"

function AuctionsTable({ filteredDomains, user, watchlist, toggleWatchlist, fetchAuctions, searchTerm = "", userBids = {} }) {
  const router = useRouter()
  const [selectedDomain, setSelectedDomain] = useState(null)
  const [selectedAuction, setSelectedAuction] = useState(null)
  const [bidAmount, setBidAmount] = useState("")
  const [placingBid, setPlacingBid] = useState(false)
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' })
  const [messageModalOpen, setMessageModalOpen] = useState(false)
  const [selectedDomainForMessage, setSelectedDomainForMessage] = useState(null)
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState("5")

  const highlightText = (text, highlight) => {
    if (!highlight || !text) return text
    
    const parts = text.toString().split(new RegExp(`(${highlight})`, 'gi'))
    return parts.map((part, index) => 
      part.toLowerCase() === highlight.toLowerCase() ? 
        <span key={index} className="bg-yellow-200 font-semibold">{part}</span> : 
        part
    )
  }

  const handleSort = (key) => {
    let direction = 'asc'
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc'
    }
    setSortConfig({ key, direction })
  }

  const categoryFilteredDomains = selectedCategory === 'all' 
    ? filteredDomains 
    : filteredDomains.filter(domain => domain.category === selectedCategory)

  const uniqueCategories = ['all', ...new Set(filteredDomains.map(d => d.category).filter(Boolean))]

  const sortedDomains = [...categoryFilteredDomains].sort((a, b) => {
    if (!sortConfig.key) return 0
    
    let aValue = a[sortConfig.key]
    let bValue = b[sortConfig.key]
    
    if (sortConfig.key === 'currentBid') {
      aValue = parseFloat(aValue) || 0
      bValue = parseFloat(bValue) || 0
    }
    
    if (sortConfig.key === 'totalBids' || sortConfig.key === 'timeLeft') {
      aValue = Number(aValue) || 0
      bValue = Number(bValue) || 0
    }
    
    if (aValue < bValue) {
      return sortConfig.direction === 'asc' ? -1 : 1
    }
    if (aValue > bValue) {
      return sortConfig.direction === 'asc' ? 1 : -1
    }
    return 0
  })

  const totalPages = itemsPerPage === "all" ? 1 : Math.ceil(sortedDomains.length / parseInt(itemsPerPage))
  const startIndex = itemsPerPage === "all" ? 0 : (currentPage - 1) * parseInt(itemsPerPage)
  const endIndex = itemsPerPage === "all" ? sortedDomains.length : startIndex + parseInt(itemsPerPage)
  const paginatedDomains = sortedDomains.slice(startIndex, endIndex)

  const handlePageChange = (page) => {
    setCurrentPage(page)
  }

  const SortIcon = ({ column }) => {
    if (sortConfig.key !== column) {
      return <ChevronUp className="h-4 w-4 opacity-30" />
    }
    return sortConfig.direction === 'asc' ? 
      <ChevronUp className="h-4 w-4" /> : 
      <ChevronDown className="h-4 w-4" />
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
    const minimumBid = domain.currentBid + domain.minimumBidIncrement
    
    if (!bidAmount || bidValue < minimumBid) {
      toast.error(`Minimum bid must be $${minimumBid.toLocaleString()}`)
      return
    }

    setPlacingBid(true)

    try {
      const response = await fetch('http://localhost:3000/domains/auction/bid', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          auctionId: domain.auctionId,
          bidAmount: bidValue,
          currency: domain.currency || '$'
        })
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Failed to place bid')
      }

      await fetchAuctions()
      setBidAmount("")
      toast.success(`Bid placed successfully for ${domain.currency || '$'}${bidValue.toLocaleString()}`)
    } catch (error) {
      console.error('Error placing bid:', error)
      toast.error(error.message || 'Failed to place bid. Please try again.')
    } finally {
      setPlacingBid(false)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-sm overflow-hidden">
      <div className="p-4 border-b bg-gray-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <label htmlFor="category-select" className="text-sm font-medium text-gray-700">
                Category:
              </label>
              <select
                id="category-select"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                {uniqueCategories.map(category => (
                  <option key={category} value={category}>
                    {category === 'all' ? 'All Categories' : category}
                  </option>
                ))}
              </select>
            </div>
            <div className="text-sm text-gray-600">
              {categoryFilteredDomains.length} {categoryFilteredDomains.length === 1 ? 'domain' : 'domains'} found
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Label htmlFor="items-per-page" className="text-sm text-gray-600">Show:</Label>
            <Select value={itemsPerPage} onValueChange={(value) => {
              setItemsPerPage(value)
              setCurrentPage(1)
            }}>
              <SelectTrigger id="items-per-page" className="w-[100px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="5">5</SelectItem>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="15">15</SelectItem>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="all">All</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <button
                  className="flex items-center gap-1 hover:text-gray-900 transition-colors"
                  onClick={() => handleSort('name')}
                >
                  Domain Name
                  <SortIcon column="name" />
                </button>
              </th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <button
                  className="flex items-center gap-1 hover:text-gray-900 transition-colors"
                  onClick={() => handleSort('currentBid')}
                >
                  Highest Bid
                  <SortIcon column="currentBid" />
                </button>
              </th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <button
                  className="flex items-center gap-1 hover:text-gray-900 transition-colors"
                  onClick={() => handleSort('totalBids')}
                >
                  No. of Bids
                  <SortIcon column="totalBids" />
                </button>
              </th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <button className="flex items-center gap-1 hover:text-gray-900 transition-colors" onClick={() => handleSort('timeLeft')}>
                  Time Left
                  <SortIcon column="timeLeft" />
                </button>
              </th>
              <th className="px-6 py-4 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {paginatedDomains.map((domain) => (
              <tr key={domain.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {highlightText(domain.name, searchTerm)}
                      </div>
                      {domain.description && (
                        <div className="text-sm text-gray-500">
                          {domain.description.substring(0, 50)}{domain.description.length > 50 ? '...' : ''}
                        </div>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => toggleWatchlist(domain.id)}
                      className={`ml-3 ${watchlist.includes(domain.id) ? "text-red-500" : ""}`}
                    >
                      <Heart className={`h-4 w-4 ${watchlist.includes(domain.id) ? "fill-current" : ""}`} />
                    </Button>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-lg font-semibold text-green-600">
                    ${domain.currentBid.toLocaleString()}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <Users className="h-4 w-4 text-gray-400 mr-2" />
                    <span className="text-sm text-gray-900">{domain.totalBids}</span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <Clock className="h-4 w-4 text-gray-400 mr-2" />
                    <span className={`text-sm font-medium ${
                      domain.timeLeft < 43200000 ? "text-red-500" : "text-gray-900"
                    }`}>
                      {formatTimeLeft(domain.timeLeft)}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-center">
                  {userBids[domain.auctionId] ? (
                    <div className="flex flex-col items-center gap-2">
                      <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
                        userBids[domain.auctionId].status === 'winning' 
                          ? 'bg-green-100 text-green-800 border border-green-200' 
                          : 'bg-red-100 text-red-800 border border-red-200'
                      }`}>
                        {userBids[domain.auctionId].status === 'winning' ? '🏆 Winning' : '⚠️ Outbid'}
                      </span>
                      <div className="text-xs text-gray-600">
                        Your bid: ${userBids[domain.auctionId].amount?.toLocaleString()}
                      </div>
                      <Button 
                        variant="default"
                        size="sm"
                        className={userBids[domain.auctionId].status === 'outbid' 
                          ? "bg-orange-600 hover:bg-orange-700" 
                          : "bg-green-800 hover:bg-green-700"}
                        onClick={() => router.push(`/auction/${domain.auctionId}`)}
                      >
                        {userBids[domain.auctionId].status === 'outbid' ? 'Increase Bid' : 'View Auction'}
                      </Button>
                    </div>
                  ) : (
                    <Button 
                      variant="default"
                      size="sm"
                      className="bg-green-800 hover:bg-green-700"
                      onClick={() => {
                        if (!user) {
                          router.push('/login')
                          return
                        }
                        router.push(`/auction/${domain.auctionId}`)
                      }}
                    >
                      {!user ? 'Login to Bid' : 'Bid Now'}
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {itemsPerPage !== "all" && totalPages > 1 && (
        <div className="px-6 py-4 border-t bg-gray-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 text-sm text-gray-700">
              <span>
                Showing {startIndex + 1} to {Math.min(endIndex, sortedDomains.length)} of {sortedDomains.length} results
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="flex items-center gap-1 border-green-600 text-green-700 hover:bg-green-50"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>
              
              <div className="flex items-center space-x-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <Button
                    key={page}
                    variant={currentPage === page ? "default" : "outline"}
                    size="sm"
                    onClick={() => handlePageChange(page)}
                    className={`w-8 h-8 p-0 ${
                      currentPage === page 
                        ? "bg-green-800 hover:bg-green-700 border-green-800" 
                        : "border-green-600 text-green-700 hover:bg-green-50"
                    }`}
                  >
                    {page}
                  </Button>
                ))}
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="flex items-center gap-1 border-green-600 text-green-700 hover:bg-green-50"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AuctionsTable