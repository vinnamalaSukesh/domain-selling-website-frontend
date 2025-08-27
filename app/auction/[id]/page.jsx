"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { Clock, Users, Loader2, TrendingUp, ArrowLeft, Gavel } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { toast } from "sonner"
import { useAuctionStore } from "@/store/store"
import { Label } from "@/components/ui/label"

export default function AuctionDetail() {
  const router = useRouter()
  const params = useParams()
  const { auctions, fetchAuctions, loading } = useAuctionStore()
  const [domain, setDomain] = useState(null)
  const [bidAmount, setBidAmount] = useState("")

  const [proxy, setProxy] = useState(false)
  const [maxBid,setMaxBid] = useState('')

  const [placingBid, setPlacingBid] = useState(false)
  const [user, setUser] = useState(null)
  const [timeLeft, setTimeLeft] = useState(0)
  const [userBid, setUserBid] = useState(null)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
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
    if (auctions && auctions.length > 0 && params.id) {
      const auction = auctions.find(a => String(a.id) === String(params.id))
      
      if (auction && auction.domainId) {
        const domainData = auction.domainId
        const auctionDuration = 24 * 60 * 60 * 1000
        const auctionStartTime = new Date(auction.createdAt).getTime()
        const auctionEndTime = auctionStartTime + auctionDuration
        
        const processedDomain = {
          ...domainData,
          auctionId: auction.id,
          currentBid: parseFloat(auction.highestBid || auction.minBid || 0),
          minBid: parseFloat(auction.minBid || 0),
          totalBids: auction.bids?.length || 0,
          bids: auction.bids || [],
          timeLeft: Math.max(0, auctionEndTime - Date.now()),
          minimumBidIncrement: auction.minInc || 1,
          seller: typeof domainData.ownedBy === 'object' 
            ? (domainData.ownedBy?.name || domainData.ownedBy?.uname || 'Anonymous')
            : (domainData.ownedBy || "Anonymous")
        }
        
        setDomain(processedDomain)
        setTimeLeft(processedDomain.timeLeft)
        
        if (user && processedDomain.bids) {
          // Find the highest bid from the current user
          const userBids = processedDomain.bids.filter(bid => 
            (typeof bid.userId === 'object' ? bid.userId?.id : bid.userId) === user.id
          )
          
          if (userBids.length > 0) {
            // Get the highest bid from the user
            const highestUserBid = userBids.reduce((max, bid) => 
              parseFloat(bid.price) > parseFloat(max.price) ? bid : max
            )
            setUserBid(highestUserBid)
          } else {
            setUserBid(null)
          }
        }
      } else if (auctions && auctions.length > 0 && params.id) {
        setNotFound(true)
      }
    }
  }, [auctions, params.id, user])

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => Math.max(0, prev - 1000))
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const formatTimeLeft = (milliseconds) => {
    if (milliseconds <= 0) return "Auction Ended"
    
    const hours = Math.floor(milliseconds / 3600000)
    const minutes = Math.floor((milliseconds % 3600000) / 60000)
    const seconds = Math.floor((milliseconds % 60000) / 1000)
    const days = Math.floor(hours / 24)
    
    if (days > 0) {
      return `${days}d ${hours % 24}h ${minutes}m`
    }
    return `${hours}h ${minutes}m ${seconds}s`
  }

  const handlePlaceBid = async () => {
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
      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/domains/auction/bid`, {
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

  const handleProxyBid = async()=>{
    if (!user) {
      router.push('/login')
      return
    }

    const maxBidValue = parseFloat(maxBid)
    const minimumBid = domain.currentBid + domain.minimumBidIncrement
    
    if (!maxBid || maxBidValue < minimumBid) {
      toast.error(`Maximum proxy bid must be at least $${minimumBid.toLocaleString()}`)
      return
    }

    setPlacingBid(true)

    try{
      const res = await fetch(`http://localhost:3000/domains/auction/proxy`,{
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials : 'include',
        body: JSON.stringify({
          userId: user.id,
          maxBid: maxBidValue,
          auctionId: domain.auctionId
        })
      })
      
      const result = await res.json()
      
      if(res.ok){
        toast.success('Proxy bid placed successfully')
        setMaxBid('')
        await fetchAuctions()
      }
      else{
        toast.error(result.message || 'Failed to place proxy bid')
      }
    }
    catch(err){
      console.error('Error placing proxy bid:', err)
      toast.error('Failed to place proxy bid. Please try again.')
    } finally {
      setPlacingBid(false)
    }
  }

  if (notFound) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20 flex items-center justify-center">
        <div className="text-center">
          <Gavel className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Auction Not Found</h2>
          <p className="text-gray-600 mb-6">The auction you're looking for doesn't exist or has been removed.</p>
          <Button 
            onClick={() => router.push('/marketplace')}
            className="bg-green-800 hover:bg-green-700"
          >
            Back to Marketplace
          </Button>
        </div>
      </div>
    )
  }

  if (loading || !domain) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="absolute inset-0 bg-green-800 rounded-full blur-xl opacity-20 animate-pulse"></div>
            <Loader2 className="relative h-16 w-16 animate-spin text-green-800 mx-auto mb-4" />
          </div>
          <p className="text-gray-600 font-medium">Loading auction details...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-12">
      <div className="max-w-7xl mx-auto px-4 py-3">
        <Button
          variant="ghost"
          onClick={() => router.back()}
          className="mb-6 text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Marketplace
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card className="border border-gray-200 shadow-md">
              <CardContent className="p-0">
                <div className="p-6 border-b border-gray-200">
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">{domain.name}</h1>
                  <p className="text-gray-600 mb-4">{domain.description || 'Premium domain for sale'}</p>
                  <div className="flex gap-3">
                    <span className="text-sm bg-green-50 text-green-800 px-3 py-1 rounded-full border border-green-200">
                      {domain.category || 'General'}
                    </span>
                    <span className="text-sm bg-gray-50 text-gray-700 px-3 py-1 rounded-full border border-gray-200">
                      Seller: {domain.seller}
                    </span>
                  </div>
                </div>

                <div className="p-6 border-b border-gray-200 bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Clock className={`h-6 w-6 ${timeLeft < 3600000 ? 'text-red-600' : 'text-green-800'}`} />
                      <div>
                        <p className="text-sm text-gray-600">Time Remaining</p>
                        <p className={`text-2xl font-bold ${timeLeft < 3600000 ? 'text-red-600' : 'text-gray-900'}`}>
                          {formatTimeLeft(timeLeft)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 divide-x divide-gray-200">
                  <div className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Current Highest Bid</p>
                        <p className="text-2xl font-bold text-gray-900">
                          ${domain.currentBid.toLocaleString()}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {domain.totalBids} {domain.totalBids === 1 ? 'bid' : 'bids'} placed
                        </p>
                      </div>
                      <TrendingUp className="h-8 w-8 text-green-800" />
                    </div>
                  </div>

                  <div className="p-6">
                    {userBid ? (
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600 mb-1">Your Bid</p>
                          <p className="text-2xl font-bold text-green-800">
                            ${parseFloat(userBid.price).toLocaleString()}
                          </p>
                          <p className="text-xs text-green-600 mt-1">
                            {domain.currentBid === parseFloat(userBid.price) ? 'You are winning!' : 'You have been outbid'}
                          </p>
                        </div>
                        <Gavel className="h-8 w-8 text-green-800" />
                      </div>
                    ) : (
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600 mb-1">Starting Bid</p>
                          <p className="text-2xl font-bold text-gray-900">
                            ${domain.minBid.toLocaleString()}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">Be the first to bid</p>
                        </div>
                        <Gavel className="h-8 w-8 text-gray-400" />
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-6 bg-white">
                  <div className="flex w-full items-center justify-between">
                    <h3 className="text-lg font-semibold mb-4">Place Your Bid</h3>
                    <div className="flex items-center space-x-2">
                      <Switch 
                        id="proxy-bid" 
                        className="data-[state=checked]:bg-green-900 dark:data-[state=checked]:bg-green-700 data-[state=unchecked]:bg-green-100 dark:data-[state=unchecked]:bg-gray-600" 
                        checked={proxy} 
                        onCheckedChange={setProxy}
                      />
                      <Label htmlFor="proxy-bid">Proxy bid</Label>
                    </div>
                  </div>
                  
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-green-700">
                        Minimum bid required:
                      </span>
                      <span className="font-semibold text-green-800">
                        ${(domain.currentBid + domain.minimumBidIncrement).toLocaleString()}
                      </span>
                    </div>
                    <div className="text-xs text-green-600 mt-1">
                      Bid increment: ${domain.minimumBidIncrement}
                    </div>
                  </div>

                  {!proxy && 
                  <div className="flex gap-3">
                    <Input
                      type="number"
                      placeholder="Enter your bid amount"
                      value={bidAmount}
                      onChange={(e) => setBidAmount(e.target.value)}
                      className="flex-1 h-12"
                      disabled={timeLeft <= 0}
                    />
                    <Button 
                      onClick={handlePlaceBid}
                      disabled={placingBid || timeLeft <= 0}
                      className="bg-green-800 hover:bg-green-700 h-12 px-8"
                    >
                      {placingBid ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Placing...
                        </>
                      ) : timeLeft <= 0 ? (
                        'Auction Ended'
                      ) : (
                        'Place Bid'
                      )}
                    </Button>
                  </div>}

                  {proxy && 
                  <div className="flex gap-3">
                    <Input
                      type="number"
                      placeholder="Enter maximum proxy bid amount"
                      value={maxBid}
                      onChange={(e) => setMaxBid(e.target.value)}
                      className="flex-1 h-12"
                      disabled={timeLeft <= 0}
                    />
                    <Button 
                      onClick={handleProxyBid}
                      disabled={placingBid || timeLeft <= 0}
                      className="bg-green-800 hover:bg-green-700 h-12 px-8"
                    >
                      {placingBid ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Placing...
                        </>
                      ) : timeLeft <= 0 ? (
                        'Auction Ended'
                      ) : (
                        'Create proxy bid'
                      )}
                    </Button>
                  </div>
                  }
                  
                  <p className="text-xs text-gray-500 text-center mt-4">
                    By placing a bid, you commit to purchasing this domain if you win
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Bid History - Right Side */}
          <div className="lg:col-span-1">
            <Card className="border border-gray-200 shadow-md">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">Bid History</h3>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-600">{domain.totalBids} bids</span>
                  </div>
                </div>
                
                <div className="space-y-3 max-h-[600px] overflow-y-auto">
                  {domain.bids && domain.bids.length > 0 ? (
                    domain.bids
                      .sort((a, b) => parseFloat(b.price) - parseFloat(a.price))
                      .map((bid, index) => {
                        const isUserBid = user && (typeof bid.userId === 'object' ? bid.userId?.id : bid.userId) === user.id
                        return (
                          <div 
                            key={index} 
                            className={`p-3 rounded-lg border ${
                              isUserBid ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'
                            }`}
                          >
                            <div className="flex justify-between items-start">
                              <div>
                                <p className="font-medium text-gray-900">
                                  {bid.userId?.name || bid.userId?.uname || `Bidder ${index + 1}`}
                                  {isUserBid && <span className="text-xs text-green-800 ml-2">(You)</span>}
                                </p>
                                <p className="text-xs text-gray-500">
                                  Bid #{domain.bids.length - index}
                                </p>
                              </div>
                              <p className="text-lg font-bold text-gray-900">
                                {bid.units || domain.currency || '$'}{parseFloat(bid.price).toLocaleString()}
                              </p>
                            </div>
                          </div>
                        )
                      })
                  ) : (
                    <div className="text-center py-8">
                      <Gavel className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                      <p className="text-gray-500">No bids yet</p>
                      <p className="text-sm text-gray-400 mt-1">Be the first to bid!</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}