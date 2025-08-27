'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useDomainStore, useAuctionStore } from '@/store/store'
import Link from 'next/link'
import { ArrowLeft, Globe, Calendar, User, ShoppingCart, Loader2, AlertCircle, TrendingUp, Pencil, MessageCircle, TrashIcon } from 'lucide-react'
import EditDomainModal from '@/components/EditDomainModal'
import MessageSellerModal from '@/components/MessageSellerModal'
import AuctionModal from '@/components/AuctionModal'

export default function SingleDomainPage() {
  const params = useParams()
  const router = useRouter()
  const { domains, fetchDomains, loading, error } = useDomainStore()
  const { auctions, fetchAuctions } = useAuctionStore()
  const [domain, setDomain] = useState(null)
  const [auctionData, setAuctionData] = useState(null)
  const [user, setUser] = useState(null)
  const [purchasing, setPurchasing] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editingDomain, setEditingDomain] = useState(null)
  const [purchaseError, setPurchaseError] = useState(null)
  const [selling, setSelling] = useState(false)
  const [sellError, setSellError] = useState(null)
  const [isClient, setIsClient] = useState(false)
  const [isMessageModalOpen, setIsMessageModalOpen] = useState(false)
  const [auctioning, setAuctioning] = useState(false)
  const [auctionError, setAuctionError] = useState(null)
  const [isAuctionModalOpen, setIsAuctionModalOpen] = useState(false)

  const formatDate = (date) => {
    if (!date) return 'N/A'
    try {
      return new Date(date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      })
    } catch {
      return 'Invalid date'
    }
  }

  useEffect(() => {
    setIsClient(true)
    const storedUser = localStorage.getItem('user')
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser))
      } catch (error) {
        console.error('Error parsing user data:', error)
      }
    }
  }, [])

  useEffect(() => {
    fetchDomains()
    fetchAuctions()
  }, [fetchDomains, fetchAuctions])

  useEffect(() => {
    if (domains && domains.length > 0 && params.id) {
      const searchId = decodeURIComponent(params.id)
      const foundDomain = domains.find(d => {
        
        const domainId = String(d.id || '')
        const domainSlug = String(d.slug || '')
        const paramId = String(searchId)
        
        return domainId === paramId || 
               domainSlug === paramId ||
               domainId.endsWith(paramId) || 
               domainSlug.toLowerCase() === paramId.toLowerCase()
      })
      
      setDomain(foundDomain)
    }
  }, [domains, params.id])

  useEffect(() => {
    if (domain && auctions && auctions.length > 0) {
      const foundAuction = auctions.find(a => {
        const auctionDomainId = typeof a.domainId === 'object' ? a.domainId?.id : a.domainId
        return String(auctionDomainId) === String(domain.id)
      })
      setAuctionData(foundAuction)
    }
  }, [domain, auctions])
   
  useEffect(() => {
    if (!domain || !isClient) return
    
    let domainOwnerId = null
    if (domain.ownedBy) {
      if (typeof domain.ownedBy === 'object') {
        domainOwnerId = domain.ownedBy?._id || domain.ownedBy?.id
      } else {
        domainOwnerId = domain.ownedBy
      }
    }
  }, [domain, user, isClient])

  const getDescription = (description) => {
    if (!description) return ''
    return description
  }
  
  if (!isClient || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-green-800 mx-auto mb-4" />
          <p className="text-gray-600">Loading domain details...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-red-50 border border-red-200 rounded-lg p-6">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-red-800 text-center mb-2">Error Loading Domain</h3>
          <p className="text-red-600 text-center mb-4">{error}</p>
          <button
            onClick={() => router.push('/domains')}
            className="w-full bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 transition"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    )
  }

  if (!domain) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center">
          <Globe className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Domain Not Found</h3>
          <p className="text-gray-600 mb-4">The domain you're looking for doesn't exist.</p>
          <Link
            href="/dashboard/domains"
            className="inline-flex items-center gap-2 bg-green-800 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>
        </div>
      </div>
    )
  }
  
  let ownerId = null;
  if (domain?.ownedBy) {
    if (typeof domain.ownedBy === 'string') {
      ownerId = domain.ownedBy;
    } else if (typeof domain.ownedBy === 'number') {
      ownerId = domain.ownedBy;
    } else if (typeof domain.ownedBy === 'object') {
      ownerId = domain.ownedBy.id || domain.ownedBy._id || domain.ownedBy.userId || domain.ownedBy.user_id;
    } 
  }
  
  const isOwner = user && ownerId && String(ownerId) === String(user?.id)
  
  const canSell = domain?.name && domain?.price && domain?.cost !== null && domain?.cost !== undefined

  const handleEditClick = () => {
    setEditingDomain(domain)
    setIsEditModalOpen(true)
  }
  
  const handleDomainUpdate = (updatedDomain) => {
    fetchDomains()
    setIsEditModalOpen(false)
    setEditingDomain(null)
  }

  const handleBuy = async () => {
    if (!user) {
      // Redirect to login if user is not logged in
      router.push('/login')
      return
    }
    
    if (!domain) return
    
    setPurchasing(true)
    setPurchaseError(null)
    
    try { 
      const response = await fetch('http://localhost:3000/domains/sale', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          domainId: domain.id,
          price: domain.price,
          sellerId: domain.ownedBy,
          buyerId: user.id
        })
      })
      
      const result = await response.json()
      
      if (!response.ok) {
        throw new Error(result.message || 'Failed to purchase domain')
      }
      
      await fetchDomains()
      router.push('/dashboard/domains')
      
    } catch (error) {
      console.error('Purchase error:', error)
      setPurchaseError(error.message || 'Failed to purchase domain. Please try again.')
    } finally {
      setPurchasing(false)
    }
  }

  const handleSell = async (value) => {
    if (!user) {
      router.push('/login')
      return
    }
    if (!domain) return
    
    setSelling(true)
    setSellError(null)
    
    try {
      const response = await fetch('http://localhost:3000/domains/sell', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          domainId: domain.id, value: value
        })
      })
      
      const result = await response.json()
      
      if (!response.ok) {
        throw new Error(result.message || 'Failed to list domain for sale')
      }
      
      await fetchDomains()
      router.push('/dashboard/domains')
      
    } catch (error) {
      console.error('Sell error:', error)
      setSellError(error.message || 'Failed to list domain for sale. Please try again.')
    } finally {
      setSelling(false)
    }
  }

  const handleDelete = async(domainId)=>{
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/domains/${domainId}`,{
        method: 'DELETE',
        headers: { 'Authorization': `users API-Key ${process.env.NEXT_PUBLIC_API_KEY}` }
      })
      
      if (response.ok) {
        await fetchDomains()
        router.push('/dashboard/domains')
      } else {
        console.error('Failed to delete domain')
      }
    } catch (error) {
      console.error('Error deleting domain:', error)
    }
  }
  
  const handleAuction = async (auctionData) => {
    if (!user || !domain) return
    
    setAuctioning(true)
    setAuctionError(null)
    
    try {
      const response = await fetch('http://localhost:3000/domains/auction', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          domainId: domain.id, 
          value: true,
          minBid: auctionData?.minBid,
          biddingTime: auctionData?.biddingTime
        })
      })
      
      const result = await response.json()
      
      if (!response.ok) {
        throw new Error(result.message || 'Failed to update auction status')
      }
      
      setIsAuctionModalOpen(false)
      await fetchDomains()
      router.push('/dashboard/domains')
      
    } catch (error) {
      console.error('Auction error:', error)
      setAuctionError(error.message || 'Failed to update auction status. Please try again.')
    } finally {
      setAuctioning(false)
    }
  }

  const handleRemoveAuction = async () => {
    if (!user || !domain) return
    
    setAuctioning(true)
    setAuctionError(null)
    
    try {
      const response = await fetch('http://localhost:3000/domains/auction', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          domainId: domain.id, 
          value: false
        })
      })
      
      const result = await response.json()
      
      if (!response.ok) {
        throw new Error(result.message || 'Failed to update auction status')
      }
      
      await fetchDomains()
      router.push('/dashboard/domains')
      
    } catch (error) {
      console.error('Auction error:', error)
      setAuctionError(error.message || 'Failed to update auction status. Please try again.')
    } finally {
      setAuctioning(false)
    }
  }
  
  return (
    <div className="min-h-screen bg-gray-50 pt-20 pb-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link href="/dashboard/domains" className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6">
          <ArrowLeft className="w-4 h-4" />Back to Domains
        </Link>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="bg-gradient-to-r from-green-800 to-green-600 p-8 text-white">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-3xl font-bold">{domain.name}</h1>
                  {isOwner && (
                    <button
                      onClick={handleEditClick}
                      className="p-2 bg-white bg-opacity-20 hover:bg-opacity-30 rounded-lg transition"
                      title="Edit domain details"
                    >
                      <Pencil className="w-5 h-5 text-white" />
                    </button>
                  )}
                </div>
                <p className="text-green-100">{domain.slug}</p>
              </div>
              <span className={`px-3 py-1 text-sm font-medium rounded-full ${
                domain.status === 'auction' ? 'bg-purple-900 bg-opacity-50 text-purple-100' :
                domain.status === 'on sale' ? 'bg-blue-900 bg-opacity-50 text-blue-100' :
                'bg-green-900 bg-opacity-50 text-green-100'
              }`}>
                {domain.status === 'auction' ? 'On Auction' : 
                 domain.status === 'on sale' ? 'For Sale' : 
                 'Owned'}
              </span>
            </div>
          </div>

          <div className="p-8">
            <div className="flex items-end justify-between mb-8 pb-8 border-b border-gray-200">
              <div>
                <p className="text-sm text-gray-600 mb-1">Price</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-semibold text-gray-700">{domain.currency || '$'}</span>
                  <span className="text-4xl font-bold text-gray-900">
                    {domain.price ? domain.price.toLocaleString() : 'N/A'}
                  </span>
                </div>
                {domain.minOffer && (
                  <p className="text-sm text-gray-500 mt-2">Min offer: {domain.currency || '$'}{domain.minOffer}</p>
                )}
              </div>

              <div className="flex flex-col items-end gap-3">
                {isOwner && domain.status === 'auction' && (
                  <div className="flex gap-2">
                    <button 
                      className="bg-gradient-to-r from-indigo-500 to-indigo-600 text-white px-7 py-2.5 rounded-lg hover:from-indigo-600 hover:to-indigo-700 transform hover:scale-105 transition-all font-semibold flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg" 
                      onClick={handleRemoveAuction}
                      disabled={auctioning}
                    >
                      {auctioning ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        <>
                          <TrendingUp className="w-5 h-5" />
                          Remove from Auction
                        </>
                      )}
                    </button>
                    <button 
                      className='bg-gradient-to-r from-red-500 to-red-600 text-white px-6 py-2.5 rounded-lg hover:from-red-600 hover:to-red-700 transform hover:scale-105 transition-all font-semibold flex items-center gap-2 shadow-lg' 
                      onClick={() => handleDelete(domain.id)}
                    >
                      <TrashIcon className="w-5 h-5" />
                      Delete
                    </button>
                  </div>
                )}
                
                {isOwner && domain.status === 'sold' && (
                  <div className="flex gap-2">
                    <button 
                      className="bg-gradient-to-r from-green-500 to-green-600 text-white px-7 py-2.5 rounded-lg hover:from-green-600 hover:to-green-700 transform hover:scale-105 transition-all font-semibold flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg" 
                      onClick={()=>handleSell(true)}
                      disabled={selling}
                    >
                      {selling ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        <>
                          <TrendingUp className="w-5 h-5" />
                          List for Sale
                        </>
                      )}
                    </button>
                    <button 
                      className="bg-gradient-to-r from-purple-500 to-purple-600 text-white px-7 py-2.5 rounded-lg hover:from-purple-600 hover:to-purple-700 transform hover:scale-105 transition-all font-semibold flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg" 
                      onClick={() => setIsAuctionModalOpen(true)}
                      disabled={auctioning}
                    >
                      {auctioning ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        <>
                          <TrendingUp className="w-5 h-5" />
                          Start Auction
                        </>
                      )}
                    </button>
                    <button 
                      className='bg-gradient-to-r from-red-500 to-red-600 text-white px-6 py-2.5 rounded-lg hover:from-red-600 hover:to-red-700 transform hover:scale-105 transition-all font-semibold flex items-center gap-2 shadow-lg' 
                      onClick={() => handleDelete(domain.id)}
                    >
                      <TrashIcon className="w-5 h-5" />
                      Delete
                    </button>
                  </div>
                )}

                {isOwner && domain.status === 'available' && (
                  <div className="flex gap-2">
                    <button 
                      className="bg-gradient-to-r from-amber-500 to-amber-600 text-white px-7 py-2.5 rounded-lg hover:from-amber-600 hover:to-amber-700 transform hover:scale-105 transition-all font-semibold flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg" 
                      onClick={() => handleSell(false)}
                      disabled={selling}
                    >
                      {selling ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        <>
                          <TrendingUp className="w-5 h-5" />
                          Remove from Sale
                        </>
                      )}
                    </button>
                    <button 
                      className='bg-gradient-to-r from-red-500 to-red-600 text-white px-6 py-2.5 rounded-lg hover:from-red-600 hover:to-red-700 transform hover:scale-105 transition-all font-semibold flex items-center gap-2 shadow-lg' 
                      onClick={() => handleDelete(domain.id)}
                    >
                      <TrashIcon className="w-5 h-5" />
                      Delete
                    </button>
                  </div>
                )}
                
                {(purchaseError || sellError || auctionError) && (
                  <p className="text-sm text-red-600 mt-2">
                    {purchaseError || sellError || auctionError}
                  </p>
                )}
              </div>
            </div>

            {domain.description && (
              <div className="mb-8">
                <h2 className="text-lg font-semibold text-gray-900 mb-3">Description</h2>
                <p className="text-gray-600 leading-relaxed">
                  {getDescription(domain.description)}
                </p>
              </div>
            )}

            {domain.status === 'auction' && auctionData && (
              <div className="mb-8">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Auction Details</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                  <div className="bg-purple-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600">Minimum Bid</p>
                    <p className="font-bold text-xl text-purple-800">
                      {domain.currency || '$'}{auctionData.minBid || '0'}
                    </p>
                  </div>
                  <div className="bg-blue-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600">Current Highest Bid</p>
                    <p className="font-bold text-xl text-blue-800">
                      {domain.currency || '$'}{auctionData.highestBid || auctionData.minBid || '0'}
                    </p>
                  </div>
                  <div className="bg-green-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600">Bidding Ends</p>
                    <p className="font-bold text-xl text-green-800">
                      {auctionData.biddingTime ? new Date(auctionData.biddingTime).toLocaleDateString() : 'Not set'}
                    </p>
                  </div>
                  <div className="bg-amber-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600">Total Bids</p>
                    <p className="font-bold text-xl text-amber-800">
                      {auctionData.bids?.length || 0}
                    </p>
                  </div>
                </div>

                {auctionData.bids && auctionData.bids.length > 0 && (
                  <div>
                    <h3 className="text-md font-semibold text-gray-900 mb-3">Bid History</h3>
                    <div className="bg-gray-50 rounded-lg p-4 max-h-64 overflow-y-auto">
                      <div className="space-y-2">
                        {auctionData.bids.sort((a, b) => parseFloat(b.price) - parseFloat(a.price)).map((bid, index) => (
                          <div key={index} className="flex items-center justify-between p-3 bg-white rounded-md border border-gray-200">
                            <div className="flex items-center gap-3">
                              <span className={`font-medium ${index === 0 ? 'text-green-600' : 'text-gray-600'}`}>
                                #{index + 1}
                              </span>
                              <span className="text-gray-700">
                                Bidder {typeof bid.userId === 'object' ? bid.userId?.uname : bid.userId}
                              </span>
                            </div>
                            <span className={`font-bold ${index === 0 ? 'text-green-600' : 'text-gray-700'}`}>
                              {bid.units || domain.currency || '$'}{bid.price}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="mb-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Domain Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {domain.category && (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600">Category</p>
                    <p className="font-medium text-gray-900">{domain.category}</p>
                  </div>
                )}
                {domain.registrar && (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600">Registrar</p>
                    <p className="font-medium text-gray-900">{domain.registrar}</p>
                  </div>
                )}
                {domain.expDate && (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600">Expiration Date</p>
                    <p className="font-medium text-gray-900">
                      {formatDate(domain?.expDate)}
                    </p>
                  </div>
                )}
                {domain.regDate && (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600">Registration Date</p>
                    <p className="font-medium text-gray-900">
                      {formatDate(domain.regDate)}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {isOwner && (
              <div className="mb-8">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Financial Details</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {domain.cost !== null && domain.cost !== undefined && (
                    <div className="bg-blue-50 rounded-lg p-4">
                      <p className="text-sm text-gray-600">Cost</p>
                      <p className="font-medium text-gray-900">
                        {domain.currency || '$'}{domain.cost.toLocaleString()}
                      </p>
                    </div>
                  )}
                  {domain.purchaseCost && (
                    <div className="bg-blue-50 rounded-lg p-4">
                      <p className="text-sm text-gray-600">Purchase Cost (incl. taxes)</p>
                      <p className="font-medium text-gray-900">
                        {domain.currency || '$'}{domain.purchaseCost.toLocaleString()}
                      </p>
                    </div>
                  )}
                  {domain.price && domain.cost !== null && domain.cost !== undefined && (
                    <div className="bg-green-50 rounded-lg p-4">
                      <p className="text-sm text-gray-600">Potential Profit</p>
                      <p className="font-medium text-green-800">
                        {domain.currency || '$'}{(domain.price - domain.cost).toLocaleString()}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8 border-t border-gray-200">
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-600">Listed on</p>
                  <p className="font-medium text-gray-900">
                    {formatDate(domain.createdAt)}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <Globe className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-600">Views</p>
                  <p className="font-medium text-gray-900">{domain.views || 0}</p>
                </div>
              </div>
              
              {isOwner && (
                <div className="flex items-center gap-3">
                  <User className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-600">Owner</p>
                    <p className="font-medium text-gray-900">
                      {isOwner ? 'You' : 'Private'}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
        
        <EditDomainModal
          domain={editingDomain}
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false)
            setEditingDomain(null)
          }}
          onUpdate={handleDomainUpdate}
        />

        <MessageSellerModal
          isOpen={isMessageModalOpen}
          onClose={() => setIsMessageModalOpen(false)}
          domain={domain}
          user={user}
        />

        <AuctionModal
          isOpen={isAuctionModalOpen}
          onClose={() => setIsAuctionModalOpen(false)}
          onSubmit={handleAuction}
          domain={domain}
          loading={auctioning}
          error={auctionError}
        />
      </div>
    </div>
  )
}