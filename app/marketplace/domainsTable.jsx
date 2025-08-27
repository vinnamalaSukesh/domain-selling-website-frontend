"use client"

import { useState } from "react"
import { ShoppingCart, Search, ChevronUp, ChevronDown, MessageCircle, Heart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import MessageSellerModal from "@/components/MessageSellerModal"
import Pagination from "@/components/Pagination"
import {Table,TableBody,TableCell,TableHead,TableHeader,TableRow} from "@/components/ui/table"
import { useCartStore, useDomainStore } from "@/store/store"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import Checkout from "./checkout"

function DomainsTable({ domains, user, wishlist = [], toggleWatchlist }) {
  const [searchTerm, setSearchTerm] = useState("")
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' })
  const [messageModalOpen, setMessageModalOpen] = useState(false)
  const [selectedDomain, setSelectedDomain] = useState(null)
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState("5")

  const { fetchDomains } = useDomainStore()

  const { cart, addToCart, removeFromCart, isInCart, getCartCount, clearCart } = useCartStore()

  const highlightText = (text, highlight) => {
    if (!highlight || !text) return text
    
    const parts = text.split(new RegExp(`(${highlight})`, 'gi'))
    return parts.map((part, index) => 
      part.toLowerCase() === highlight.toLowerCase() ? 
        <span key={index} className="bg-yellow-200 font-semibold">{part}</span> : 
        part
    )
  }

  const availableDomains = domains?.filter(domain => {
    const domainOwnerId = typeof domain.ownedBy === 'object' 
      ? domain.ownedBy?.id 
      : domain.ownedBy
    
    return String(domainOwnerId) !== String(user?.id)
  }) || []

  const filteredDomains = availableDomains.filter(domain =>
    domain.name?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const categoryFilteredDomains = selectedCategory === 'all' 
    ? filteredDomains 
    : filteredDomains.filter(domain => domain.category === selectedCategory)

  const uniqueCategories = ['all', ...new Set(availableDomains.map(d => d.category).filter(Boolean))]

  const sortedDomains = [...categoryFilteredDomains].sort((a, b) => {
    if (!sortConfig.key) return 0
    
    let aValue = a[sortConfig.key]
    let bValue = b[sortConfig.key]
    
    if (sortConfig.key === 'price') {
      aValue = parseFloat(aValue) || 0
      bValue = parseFloat(bValue) || 0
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

  const handleSort = (key) => {
    let direction = 'asc'
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc'
    }
    setSortConfig({ key, direction })
  }

  const handleAddToCart = async(domain) => {
    if (isInCart(domain.id)) {
      toast.error("Domain already in cart")
      return
    }
    if(!user){
      addToCart(domain.id)
      toast.success(`${domain.name} added to cart`)
      return
    }
    const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/domains/cart/add`,{
      method:'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ domainId: domain?.id })
    })
    if(res.ok){
      addToCart(domain.id)
      toast.success(`${domain.name} added to cart`)
    }
    else{
      const error = await res.json()
      toast.error(error.message || 'Failed to add to cart')
    }
  }

  const handleRemoveFromCart = async(domainId) => {
    if(!user){
      removeFromCart(domainId)
      toast.success("Removed from cart")
      return
    }
    const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/domains/cart/remove`,{
      method:'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ domainId })
    })
    if(res.ok){
      removeFromCart(domainId)
      toast.success("Removed from cart")
    }
    else{
      const error = await res.json()
      toast.error(error.message || 'Failed to remove from cart')
    }
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price || 0)
  }

  const SortIcon = ({ column }) => {
    if (sortConfig.key !== column) {
      return <ChevronUp className="h-4 w-4 opacity-30" />
    }
    return sortConfig.direction === 'asc' ? 
      <ChevronUp className="h-4 w-4" /> : 
      <ChevronDown className="h-4 w-4" />
  }

  const totalAmount = cart.reduce((sum, domainId) => {
    const domain = domains?.find(d => d.id === domainId)
    return sum + (parseFloat(domain?.price) || 0)
  }, 0)

  const cartItems = cart.map(domainId => {
    const domain = domains?.find(d => d.id === domainId)
    return {
      id: domain?.id,
      name: domain?.name,
      price: domain?.price
    }
  }).filter(Boolean)

  const handlePaymentSuccess = async (response) => {    
    if (response.verified) {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/domains/sale`,{
        method: 'POST',
        credentials: 'include',
        headers: {'Content-Type': 'application/json'},
      })
      if(res.ok){
        clearCart()
        fetchDomains()
        toast.success("Purchase completed successfully!")
      }
      else{
        toast.error(res.data.error)
      }
    } else {
      toast.warning("Payment processing. Please check your purchase history.")
    }
  }

  const handlePaymentFailure = (error) => {
    console.error('Payment failed:', error)
  }

  return (
    <div className="bg-white rounded-lg shadow-sm">
      <div className="p-6 border-b">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="flex-1 w-full sm:max-w-md">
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
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="px-3 py-1">
                {sortedDomains.length} {sortedDomains.length === 1 ? 'domain' : 'domains'} available
              </Badge>
              {getCartCount() > 0 && (
                <Badge className="px-3 py-1">
                  <ShoppingCart className="h-4 w-4 mr-1" />
                  {getCartCount()} in cart
                </Badge>
              )}
              <div className="flex items-center gap-2 ml-4">
                <Label htmlFor="items-per-page-domains" className="text-sm text-gray-600">Show:</Label>
                <Select value={itemsPerPage} onValueChange={(value) => {
                  setItemsPerPage(value)
                  setCurrentPage(1)
                }}>
                  <SelectTrigger id="items-per-page-domains" className="w-[100px]">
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
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[40%]">
                <button
                  className="flex items-center gap-1 font-semibold hover:text-gray-900"
                  onClick={() => handleSort('name')}
                >
                  Domain Name
                  <SortIcon column="name" />
                </button>
              </TableHead>
              <TableHead>
                <button
                  className="flex items-center gap-1 font-semibold hover:text-gray-900"
                  onClick={() => handleSort('price')}
                >
                  Price
                  <SortIcon column="price" />
                </button>
              </TableHead>
              <TableHead className="text-center">Message</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedDomains.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-12">
                  <div className="text-gray-500">
                    <ShoppingCart className="h-12 w-12 mx-auto mb-3 opacity-30" />
                    <p className="font-medium">No domains available</p>
                    <p className="text-sm mt-1">Check back later for new listings</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              paginatedDomains.map((domain) => (
                <TableRow key={domain.id} className="hover:bg-gray-50">
                  <TableCell className="font-medium">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-gray-900">
                          {highlightText(domain.name, searchTerm)}
                        </div>
                        {domain.description && (
                          <div className="text-sm text-gray-500 mt-1">
                            {highlightText(domain.description, searchTerm)}
                          </div>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => toggleWatchlist(domain.id)}
                        className={`ml-3 ${wishlist.includes(domain.id) ? "text-red-500" : ""}`}
                      >
                        <Heart className={`h-4 w-4 ${wishlist.includes(domain.id) ? "fill-current" : ""}`} />
                      </Button>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="font-semibold text-green-600">
                      {formatPrice(domain.price)}
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        if (!user) {
                          toast.error("Please login to message seller")
                          return
                        }
                        setSelectedDomain(domain)
                        setMessageModalOpen(true)
                      }}
                      className="hover:bg-gray-100"
                    >
                      <MessageCircle className="h-4 w-4" />
                    </Button>
                  </TableCell>
                  <TableCell className="text-right">
                    {isInCart(domain.id) ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleRemoveFromCart(domain.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        Remove
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        onClick={() => handleAddToCart(domain)}
                        className="bg-green-800 hover:scale-105"
                      >
                        <ShoppingCart className="h-4 w-4 mr-1" />
                        Add to Cart
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
      
      {itemsPerPage !== "all" && sortedDomains.length > 0 && totalPages > 1 && (
        <div className="mt-4">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={sortedDomains.length}
            itemsPerPage={parseInt(itemsPerPage)}
            onPageChange={setCurrentPage}
          />
        </div>
      )}

      {getCartCount() > 0 && (
        <div className="p-6 border-t bg-gray-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total ({getCartCount()} items)</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatPrice(totalAmount)}
              </p>
            </div>
            <Checkout
              amount={totalAmount}
              user={user}
              items={cartItems}
              description={`Purchase of ${cart.length} domain(s)`}
              onSuccess={handlePaymentSuccess}
              onFailure={handlePaymentFailure}
              buttonText={
                <>
                  Proceed to Checkout
                  <ShoppingCart className="h-5 w-5 ml-2" />
                </>
              }
              buttonClassName="px-6 py-3 bg-green-800 hover:bg-green-900 text-white rounded-lg font-medium hover:scale-105 transition-transform flex items-center gap-2"
            />
          </div>
        </div>
      )}

      <MessageSellerModal
        isOpen={messageModalOpen}
        onClose={() => {
          setMessageModalOpen(false)
          setSelectedDomain(null)
        }}
        domain={selectedDomain}
        user={user}
      />
    </div>
  )
}

export default DomainsTable