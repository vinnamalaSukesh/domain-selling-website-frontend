'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Clock, TrendingUp, AlertCircle, Gavel, Trophy, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useAuctionStore } from '@/store/store'

function MyBidsPage() {
  const router = useRouter()
  const { auctions, fetchAuctions } = useAuctionStore()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    if (typeof window !== 'undefined') {
      const userData = localStorage.getItem('user')
      if (userData) {
        try {
          setUser(JSON.parse(userData))
        } catch (error) {
          console.error('Error parsing user data:', error)
        }
      }
      setTimeout(() => setLoading(false), 500)
    }
  }, [])
  
  useEffect(()=>{fetchAuctions()},[])

  const userBids = (() => {
    if (!user?.id || !auctions) return []
    
    const bidsData = []
    
    auctions.forEach(auction => {
      if (auction.bids && Array.isArray(auction.bids)) {
        
        const userBid = auction.bids.find(bid => {
          const bidUserId = typeof bid.userId === 'object' ? bid.userId?.id : bid.userId
          return bidUserId === user.id
        })
        
        if (userBid) {
          const biddingTime = new Date(auction.biddingTime).getTime()
          const currentTime = new Date().getTime()
          const timeRemaining = Math.max(0, biddingTime - currentTime)
          
          const userBidAmount = parseFloat(userBid.price) || 0
          const highestBidAmount = parseFloat(auction.highestBid) || 0
          const isWinning = userBidAmount >= highestBidAmount
          
          bidsData.push({
            id: `${auction.id}-${user.id}`,
            auctionId: auction.id,
            domainName: auction.domainId?.name || 'Unknown Domain',
            bidAmount: userBidAmount,
            units: userBid.units || '$',
            highestBid: highestBidAmount,
            status: isWinning ? 'winning' : 'outbid',
            timeRemaining: timeRemaining,
            totalBids: auction.bids.length
          })
        }
      }
    })
    
    return bidsData
  })()

  const stats = {
    totalBids: userBids.length,
    winningBids: userBids.filter(bid => bid.status === 'winning').length,
    outbidCount: userBids.filter(bid => bid.status === 'outbid').length,
    totalValue: userBids.reduce((sum, bid) => sum + (bid.bidAmount || 0), 0)
  }

  const formatTimeLeft = (milliseconds) => {
    if (milliseconds <= 0) return 'Ended'
    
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

  const handlePlaceHigherBid = (auctionId) => {
    router.push(`/auction/${auctionId}`)
  }

  if (!mounted || loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-800"></div>
      </div>
    )
  }
  
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">My Bids</h1>
        <Button 
          onClick={() => router.push('/marketplace')}
          className="bg-green-800 hover:bg-green-700"
        >
          Browse Auctions
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Bids</CardTitle>
            <Gavel className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalBids}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Winning</CardTitle>
            <Trophy className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.winningBids}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Outbid</CardTitle>
            <AlertCircle className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{stats.outbidCount}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Value</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.totalValue.toLocaleString()}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Your Active Bids</CardTitle>
        </CardHeader>
        <CardContent>
          {userBids.length === 0 ? (
            <div className="text-center py-12">
              <Gavel className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No active bids</h3>
              <p className="text-gray-500 mb-4">You haven't placed any bids yet.</p>
              <Button 
                onClick={() => router.push('/marketplace')}
                className="bg-green-800 hover:bg-green-700"
              >
                Start Bidding
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Domain Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Your Bid
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Highest Bid
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Time Remaining
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {userBids.map((bid) => (
                    <tr key={bid.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {bid.domainName}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-semibold text-gray-900">
                          ${bid.bidAmount?.toLocaleString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-semibold text-green-600">
                          ${bid.highestBid?.toLocaleString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge 
                          variant={bid.status === 'winning' ? 'default' : 'secondary'}
                          className={bid.status === 'winning' 
                            ? 'bg-green-100 text-green-800 border-green-200' 
                            : 'bg-orange-100 text-orange-800 border-orange-200'}
                        >
                          {bid.status === 'winning' ? 'Winning' : 'Outbid'}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center text-sm text-gray-900">
                          <Clock className="h-4 w-4 text-gray-400 mr-2" />
                          <span className={bid.timeRemaining < 43200000 ? 'text-red-500 font-medium' : ''}>
                            {formatTimeLeft(bid.timeRemaining)}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <Button
                          variant="default"
                          size="sm"
                          onClick={() => handlePlaceHigherBid(bid.auctionId)}
                          className={bid.status === 'outbid' 
                            ? "bg-orange-600 hover:bg-orange-700" 
                            : "bg-green-800 hover:bg-green-700"}
                        >
                          {bid.status === 'outbid' ? 'Place Higher Bid' : 'View Auction'}
                          <ChevronRight className="ml-1 h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default MyBidsPage