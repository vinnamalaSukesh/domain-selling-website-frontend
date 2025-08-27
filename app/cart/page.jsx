"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ShoppingCart, Trash2, ArrowLeft, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { useCartStore, useDomainStore } from "@/store/store"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

function CartPage() {
  const router = useRouter()
  const { cart, removeFromCart, clearCart, getCartCount } = useCartStore()
  const { domains, fetchDomains } = useDomainStore()
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState(null)

  useEffect(() => {
    const userData = localStorage.getItem('user')
    if (userData) {
      setUser(JSON.parse(userData))
    }
    
    const loadDomains = async () => {
      if (domains.length === 0) {
        await fetchDomains()
      }
      setLoading(false)
    }
    loadDomains()
  }, [domains.length, fetchDomains])

  const cartDomains = cart.map(domainId => 
    domains.find(domain => domain.id === domainId)
  ).filter(Boolean)

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price || 0)
  }

  const totalPrice = cartDomains.reduce((sum, domain) => 
    sum + (parseFloat(domain?.price) || 0), 0
  )

  const handleRemoveFromCart = (domainId, domainName) => {
    removeFromCart(domainId)
    toast.success(`${domainName} removed from cart`)
  }

  const handleClearCart = () => {
    clearCart()
    toast.success("Cart cleared")
  }

  const handleCheckout = () => {
    if (!user) {
      toast.error("Please login to proceed with checkout")
      router.push('/login?return=/cart')
      return
    }
    toast.info("Checkout feature coming soon!")
  }

  if (loading) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="text-center">
          <ShoppingCart className="h-12 w-12 mx-auto mb-4 animate-pulse text-gray-400" />
          <p className="text-gray-600">Loading cart...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen pt-20 pb-12 bg-gray-50">
      <div className="max-w-6xl mx-auto px-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Shopping Cart</h1>
          <p className="text-gray-600">Review and manage your selected domains</p>
        </div>

        {getCartCount() === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12">
            <div className="text-center">
              <ShoppingCart className="h-16 w-16 mx-auto mb-4 text-gray-300" />
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Your cart is empty</h2>
              <p className="text-gray-600 mb-6">Start by adding some domains from the marketplace</p>
              <Link href="/marketplace">
                <Button size="lg" className="bg-green-800 hover:bg-green-700">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Browse Marketplace
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-sm">
                <div className="p-6 border-b">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold">
                      Cart Items ({getCartCount()})
                    </h2>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleClearCart}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4 mr-1" />
                      Clear Cart
                    </Button>
                  </div>
                </div>
                
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[50%]">Domain Name</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {cartDomains.map((domain) => (
                        <TableRow key={domain.id}>
                          <TableCell className="font-medium">
                            <div>
                              <div className="text-gray-900">{domain.name}</div>
                              {domain.description && (
                                <div className="text-sm text-gray-500 mt-1">
                                  {domain.description}
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            {domain.category && (
                              <Badge variant="secondary">{domain.category}</Badge>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="font-semibold text-green-600">
                              {formatPrice(domain.price)}
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleRemoveFromCart(domain.id, domain.name)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </div>

            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-sm p-6 sticky top-24">
                <h3 className="text-lg font-semibold mb-4">Order Summary</h3>
                
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="font-medium">{formatPrice(totalPrice)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Processing Fee</span>
                    <span className="font-medium">$0</span>
                  </div>
                  <div className="border-t pt-3">
                    <div className="flex justify-between">
                      <span className="text-lg font-semibold">Total</span>
                      <span className="text-lg font-bold text-green-600">
                        {formatPrice(totalPrice)}
                      </span>
                    </div>
                  </div>
                </div>

                <Button 
                  size="lg" 
                  className="w-full bg-green-800 hover:bg-green-700 mb-3"
                  onClick={handleCheckout}
                >
                  Proceed to Checkout
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>

                <Link href="/marketplace">
                  <Button variant="outline" size="lg" className="w-full">
                    Continue Shopping
                  </Button>
                </Link>

                
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default CartPage