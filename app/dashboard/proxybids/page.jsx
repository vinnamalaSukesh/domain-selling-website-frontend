"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Bot, TrendingUp, AlertCircle, CheckCircle2, XCircle, Loader2 } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useAuctionStore } from "@/store/store"
import { formatDistanceToNow } from 'date-fns'

export default function ProxyBidsPage() {
  const router = useRouter()
  const { auctions, fetchAuctions, loading } = useAuctionStore()
  const [user, setUser] = useState(null)
  const [proxyBids, setProxyBids] = useState([])
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const storedUser = localStorage.getItem('user')
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser))
      } catch (error) {
        console.error('Error parsing user data:', error)
      }
    }
    fetchAuctions()
  }, [])

  useEffect(() => {
    if (user && auctions?.length > 0) {
      const userProxyBids = []
      
      auctions.forEach(auction => {
        if (auction.proxy && auction.proxy.length > 0) {
          const userProxy = auction.proxy.find(p => 
            (typeof p.userId === 'object' ? p.userId?.id : p.userId) === user.id
          )
          
          if (userProxy) {
            const domainData = auction.domainId
            const highestBid = parseFloat(auction.highestBid || auction.minBid || 0)
            const isWinning = userProxy.currentBid > 0 && userProxy.currentBid >= highestBid
            
            userProxyBids.push({
              auctionId: auction.id,
              domainName: domainData?.name || 'Unknown Domain',
              domainCategory: domainData?.category || 'General',
              maxBid: userProxy.maxBid,
              currentBid: userProxy.currentBid || 0,
              highestBid: highestBid,
              isWinning: isWinning,
              totalBids: auction.bids?.length || 0,
              createdAt: auction.createdAt,
              minInc: auction.minInc || 1
            })
          }
        }
      })
      
      setProxyBids(userProxyBids)
    }
  }, [user, auctions])

  if (!mounted) {
    return null
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-green-800 mx-auto mb-4" />
          <p className="text-gray-600">Loading proxy bids...</p>
        </div>
      </div>
    )
  }

  const stats = {
    total: proxyBids.length,
    winning: proxyBids.filter(bid => bid.isWinning).length,
    outbid: proxyBids.filter(bid => !bid.isWinning && bid.currentBid > 0).length,
    inactive: proxyBids.filter(bid => bid.currentBid === 0).length,
    totalMaxBid: proxyBids.reduce((sum, bid) => sum + bid.maxBid, 0),
    totalCurrentBid: proxyBids.reduce((sum, bid) => sum + bid.currentBid, 0)
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Proxy Bids</h1>
          <p className="text-gray-600">Manage and monitor your automatic bidding activity</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card className="border border-gray-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Total Proxy Bids</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                </div>
                <Bot className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="border border-green-200 bg-green-50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-green-700 mb-1">Winning</p>
                  <p className="text-2xl font-bold text-green-800">{stats.winning}</p>
                </div>
                <CheckCircle2 className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="border border-orange-200 bg-orange-50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-orange-700 mb-1">Outbid</p>
                  <p className="text-2xl font-bold text-orange-800">{stats.outbid}</p>
                </div>
                <AlertCircle className="h-8 w-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="border border-gray-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Total Max Budget</p>
                  <p className="text-2xl font-bold text-gray-900">
                    ${stats.totalMaxBid.toLocaleString()}
                  </p>
                </div>
                <TrendingUp className="h-8 w-8 text-indigo-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Proxy Bids List */}
        {proxyBids.length === 0 ? (
          <Card className="border border-gray-200">
            <CardContent className="p-12 text-center">
              <Bot className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Proxy Bids Yet</h3>
              <p className="text-gray-600 mb-6">Set up automatic bidding to compete for domains effortlessly</p>
              <Button 
                onClick={() => router.push('/marketplace')}
                className="bg-green-800 hover:bg-green-700"
              >
                Browse Auctions
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {proxyBids.map((bid) => (
              <Card key={bid.auctionId} className="border border-gray-200 hover:border-gray-300 transition-colors">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">{bid.domainName}</h3>
                        <Badge variant="outline" className="text-xs">
                          {bid.domainCategory}
                        </Badge>
                        {bid.isWinning ? (
                          <Badge className="bg-green-100 text-green-800 border-green-200">
                            <CheckCircle2 className="h-3 w-3 mr-1" />
                            Winning
                          </Badge>
                        ) : bid.currentBid > 0 ? (
                          <Badge className="bg-orange-100 text-orange-800 border-orange-200">
                            <AlertCircle className="h-3 w-3 mr-1" />
                            Outbid
                          </Badge>
                        ) : (
                          <Badge variant="secondary">
                            <XCircle className="h-3 w-3 mr-1" />
                            Inactive
                          </Badge>
                        )}
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                        <div>
                          <p className="text-xs text-gray-500">Max Bid</p>
                          <p className="text-sm font-semibold text-gray-900">
                            ${bid.maxBid.toLocaleString()}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Current Proxy Bid</p>
                          <p className="text-sm font-semibold text-gray-900">
                            ${bid.currentBid.toLocaleString()}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Highest Bid</p>
                          <p className="text-sm font-semibold text-gray-900">
                            ${bid.highestBid.toLocaleString()}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Total Bids</p>
                          <p className="text-sm font-semibold text-gray-900">
                            {bid.totalBids}
                          </p>
                        </div>
                      </div>

                      {bid.currentBid > 0 && bid.currentBid < bid.maxBid && (
                        <div className="mt-3 bg-blue-50 border border-blue-200 rounded-lg p-2">
                          <p className="text-xs text-blue-700">
                            Proxy bid active • ${(bid.maxBid - bid.currentBid).toLocaleString()} remaining budget
                          </p>
                        </div>
                      )}

                      {!bid.isWinning && bid.currentBid > 0 && bid.highestBid >= bid.maxBid && (
                        <div className="mt-3 bg-orange-50 border border-orange-200 rounded-lg p-2">
                          <p className="text-xs text-orange-700">
                            Max bid reached • Increase max bid to continue competing
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2 ml-4">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => router.push(`/auction/${bid.auctionId}`)}
                      >
                        View Auction
                      </Button>
                      {!bid.isWinning && (
                        <Button
                          size="sm"
                          className="bg-green-800 hover:bg-green-700"
                          onClick={() => router.push(`/auction/${bid.auctionId}`)}
                        >
                          Increase Max Bid
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}