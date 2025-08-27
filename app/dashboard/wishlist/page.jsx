'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Heart, ShoppingCart, Trash2, DollarSign, Tag, Calendar, ExternalLink, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { useWishListStore, useCartStore } from '@/store/store'
import {AlertDialog,AlertDialogAction,AlertDialogCancel,AlertDialogContent,AlertDialogDescription,AlertDialogFooter,AlertDialogHeader,AlertDialogTitle,} from "@/components/ui/alert-dialog"

function WishlistPage() {
  const router = useRouter()
  const { 
    wishlistDetails, 
    fetchWishList, 
    removeFromWishlist, 
    loading: wishlistLoading,
    totalAmount,
    getWishlistCount 
  } = useWishListStore()
  
  const { addToCart, isInCart } = useCartStore()
  
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [mounted, setMounted] = useState(false)
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [selectedDomain, setSelectedDomain] = useState(null)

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
    }
    fetchWishList()
    setTimeout(() => setLoading(false), 500)
  }, [])

  const handleMoveToCart = async (domain) => {
    if (isInCart(domain.domainId)) {
      toast.info('Domain already in cart')
      return
    }

    try {
      // Add to cart via API
      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/domains/cart/add`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ domainId: domain.domainId })
      })

      if (response.ok) {
        // Update local cart store
        addToCart(domain.domainId)
        
        // Remove from wishlist
        await removeFromWishlist(domain.domainId)
        
        toast.success('Domain moved to cart')
        
        // Refresh wishlist
        await fetchWishList()
      } else {
        const error = await response.json()
        toast.error(error.message || 'Failed to add to cart')
      }
    } catch (error) {
      console.error('Error moving to cart:', error)
      toast.error('Failed to move domain to cart')
    }
  }

  const handleRemoveFromWishlist = async () => {
    if (!selectedDomain) return
    
    const result = await removeFromWishlist(selectedDomain.domainId)
    if (result.success) {
      toast.success('Domain removed from wishlist')
      await fetchWishList()
    } else {
      toast.error(result.message || 'Failed to remove from wishlist')
    }
    
    setDeleteModalOpen(false)
    setSelectedDomain(null)
  }

  const confirmDelete = (domain) => {
    setSelectedDomain(domain)
    setDeleteModalOpen(true)
  }

  const formatPrice = (price) => {
    if (!price) return '$0'
    const numPrice = parseFloat(price)
    return `$${numPrice.toLocaleString()}`
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  if (!mounted || loading || wishlistLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-800"></div>
      </div>
    )
  }
  console.log(wishlistDetails)
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Wishlist</h1>
          <p className="text-gray-500 mt-1">Save domains for later purchase</p>
        </div>
        <Button 
          onClick={() => router.push('/marketplace')}
          className="bg-green-800 hover:bg-green-700"
        >
          Browse More Domains
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Items</CardTitle>
            <Heart className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getWishlistCount()}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Value</CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatPrice(totalAmount)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Price</CardTitle>
            <Tag className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {getWishlistCount() > 0 
                ? formatPrice(totalAmount / getWishlistCount())
                : '$0'
              }
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Wishlist Table */}
      <Card>
        <CardHeader>
          <CardTitle>Saved Domains</CardTitle>
        </CardHeader>
        <CardContent>
          {wishlistDetails.length === 0 ? (
            <div className="text-center py-12">
              <Heart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Your wishlist is empty</h3>
              <p className="text-gray-500 mb-4">Start adding domains you're interested in!</p>
              <Button 
                onClick={() => router.push('/marketplace')}
                className="bg-green-800 hover:bg-green-700"
              >
                Explore Marketplace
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
                      Price
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Category
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Added On
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {wishlistDetails.map((item) => {
                    const domain = item.domain || {}
                    return (
                      <tr key={item.domainId} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900 flex items-center gap-2">
                              {domain.name}
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => router.push(`/marketplace/${domain.id}`)}
                                className="p-0 h-auto"
                              >
                                <ExternalLink className="h-3 w-3 text-gray-400" />
                              </Button>
                            </div>
                            {domain.description && (
                              <div className="text-xs text-gray-500 mt-1">
                                {domain.description.substring(0, 50)}
                                {domain.description.length > 50 ? '...' : ''}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-semibold text-green-600">
                            {formatPrice(domain.price)}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <Badge variant="secondary">
                            {domain.category || 'General'}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <Badge 
                            variant={domain.status === 'available' ? 'default' : 'secondary'}
                            className={domain.status === 'available' 
                              ? 'bg-green-100 text-green-800 border-green-200' 
                              : ''}
                          >
                            {domain.status || 'Available'}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center text-sm text-gray-500">
                            <Calendar className="h-3 w-3 mr-1" />
                            {formatDate(item.addedAt)}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center justify-center gap-2">
                            <Button
                              variant="default"
                              size="sm"
                              onClick={() => handleMoveToCart(item)}
                              disabled={isInCart(item.domainId)}
                              className="bg-green-800 hover:bg-green-700"
                            >
                              <ShoppingCart className="h-3 w-3 mr-1" />
                              {isInCart(item.domainId) ? 'In Cart' : 'Move to Cart'}
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => confirmDelete(item)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove from Wishlist</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove "{selectedDomain?.domain?.name}" from your wishlist? 
              You can always add it back later.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setSelectedDomain(null)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleRemoveFromWishlist}
              className="bg-red-600 hover:bg-red-700"
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

export default WishlistPage