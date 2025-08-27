"use client"

import { useState, useEffect } from "react"
import { Loader2, PencilLine, Plus, Search, ChevronDown, Filter, X } from "lucide-react"
import EditDomainModal from '@/components/EditDomainModal'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { useDomainStore, useAuctionStore } from "@/store/store"
import Link from "next/link"
import {Dialog,DialogContent,DialogDescription,DialogHeader,DialogTitle,DialogTrigger,} from "@/components/ui/dialog"
import {Select,SelectContent,SelectItem,SelectTrigger,SelectValue,} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import Pagination from "@/components/Pagination"

export default function DomainList() {
  const { fetchDomains, domains, loading, error } = useDomainStore()
  const { fetchAuctions, auctions } = useAuctionStore()
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("All")
  const [selectedStatuses, setSelectedStatuses] = useState(['owned'])
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState("6")

  const highlightMatch = (text, search) => {
    if (!search || !text) return text
    
    const parts = text.split(new RegExp(`(${search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'))
    return (
      <span>
        {parts.map((part, index) => 
          part.toLowerCase() === search.toLowerCase() ? (
            <span key={index} className="bg-green-200 rounded-sm font-semibold">{part}</span>
          ) : (
            <span key={index}>{part}</span>
          )
        )}
      </span>
    )
  }
  
  const [onSaleDomains, setOnSaleDomains] = useState([])
  const [ownedDomains, setOwnedDomains] = useState([])
  const [auctionDomians, setAuctionDomains] = useState([])
  const [filteredDomains, setFilteredDomains] = useState([])
  const [paginatedDomains, setPaginatedDomains] = useState([])
  
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isForSale, setIsForSale] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [user, setUser] = useState(null)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editingDomain, setEditingDomain] = useState(null)

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    category: '',
    currency: '$',
    price: '',
    cost: '',
    purchaseCost: '',
    minOffer: '',
    registrar: '',
    expDate: '',
    regDate: '',
    description: '',
    status: 'available'
  })

  useEffect(() => {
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
  }, [])

  useEffect(() => {
    const onSale = []
    const owned = []
    const auction = []
    
    domains.forEach(d => {
      const ownerId = typeof d.ownedBy === 'object' ? d.ownedBy?.id : d.ownedBy
      
      if (ownerId == user?.id) {
        if (d.status === 'sold') {
          owned.push(d)
        } else if (d.status === 'auction') {
          auction.push(d)
        }
         else if(d.status === 'available'){
          onSale.push(d)
        }
      }
    })
    
    setOnSaleDomains(onSale)
    setOwnedDomains(owned)
    setAuctionDomains(auction)
  }, [domains, user])

  useEffect(() => {
    let filtered = []
    
    if (selectedStatuses.includes('onSale')) {
      filtered = [...filtered, ...onSaleDomains]
    }
    if (selectedStatuses.includes('owned')) {
      filtered = [...filtered, ...ownedDomains]
    }
    if (selectedStatuses.includes('onAuction')) {
      filtered = [...filtered, ...auctionDomians]
    }
    
    // Filter by category
    if (selectedCategory !== "All") {
      filtered = filtered.filter(domain => domain.category === selectedCategory)
    }
    
    // Filter by search term (name or TLD)
    if (searchTerm) {
      filtered = filtered.filter(domain => {
        const domainLower = domain.name.toLowerCase()
        const searchLower = searchTerm.toLowerCase()
        // Check if search matches domain name or TLD
        return domainLower.includes(searchLower) || 
               domainLower.split('.').some(part => part.includes(searchLower))
      })
    }
    
    setFilteredDomains(filtered)
    setCurrentPage(1)
  }, [domains, selectedCategory, selectedStatuses, searchTerm, onSaleDomains, ownedDomains, auctionDomians])

  useEffect(() => {
    if (itemsPerPage === "all") {
      setPaginatedDomains(filteredDomains)
    } else {
      const perPage = parseInt(itemsPerPage)
      const startIndex = (currentPage - 1) * perPage
      const endIndex = startIndex + perPage
      setPaginatedDomains(filteredDomains.slice(startIndex, endIndex))
    }
  }, [filteredDomains, currentPage, itemsPerPage])

  const statusOptions = [
    { id: 'owned', label: 'Owned', count: ownedDomains.length },
    { id: 'onSale', label: 'On Sale', count: onSaleDomains.length },
    { id: 'onAuction', label: 'On Auction', count: auctionDomians.length }
  ]

  const categories = [
    "All",
    ...Array.from(new Set(domains.map(d => d.category).filter(Boolean)))
  ]

  const handleStatusChange = (status) => {
    setSelectedStatuses(prev => {
      if (prev.includes(status)) {
        return prev.filter(s => s !== status)
      } else {
        return [...prev, status]
      }
    })
  }

  const getCurrentTableView = () => {
    if (selectedStatuses.length === 1 && selectedStatuses[0] === 'onAuction') {
      return 'auction'
    }
    return 'regular'
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!user) {
      alert('Please login to add domains')
      return
    }

    setIsSubmitting(true)
    
    try {
      const dataToSubmit = {
        ...formData,
        slug: formData.name.replaceAll('.','-'),
        ownedBy: user.id,
        status: isForSale ? 'available' : 'sold',
        
        ...(!isForSale ? {
          purchaseCost: null,
          minOffer: null,
          registrar: null,
          expDate: null,
          regDate: null
        } : {})
      }

      const response = await fetch('http://localhost:3000/api/domains', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(dataToSubmit)
      })

      if (!response.ok) {
        throw new Error('Failed to create domain')
      }

      setFormData({
        name: '',
        slug: '',
        category: '',
        currency: '$',
        price: '',
        cost: '',
        purchaseCost: '',
        minOffer: '',
        registrar: '',
        expDate: '',
        regDate: '',
        description: '',
        status: 'available'
      })
      setIsForSale(false)
      setIsFormOpen(false)
      
      fetchDomains()
    } catch (error) {
      console.error('Error creating domain:', error)
      alert('Failed to create domain. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleEditClick = (domain) => {
    setEditingDomain(domain)
    setIsEditModalOpen(true)
  }

  const handleDomainUpdate = (updatedDomain) => {
    fetchDomains()
    setIsEditModalOpen(false)
    setEditingDomain(null)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-green-800 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading domains...</p>
        </div>
      </div>
    )
  }
  
  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-6 py-8">
            <div className="mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  type="text"
                  placeholder="Search domain by name or TLD..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="flex gap-4 mb-6">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="justify-start">
                    <Filter className="mr-2 h-4 w-4" />
                    Filters
                    {(selectedStatuses.length > 0 || selectedCategory !== 'All') && (
                      <span className="ml-2 px-2 py-0.5 text-xs bg-green-100 text-green-800 rounded-full">
                        {selectedStatuses.length + (selectedCategory !== 'All' ? 1 : 0)}
                      </span>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-[480px] p-0" align="start">
                  <div className="p-4 border-b bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-gray-900">Filter Domains</h3>
                        <p className="text-xs text-gray-500 mt-1">Select status and category to filter your domains</p>
                      </div>
                      {(selectedStatuses.length > 0 || selectedCategory !== 'All') && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedStatuses(['owned'])
                            setSelectedCategory('All')
                          }}
                          className="text-gray-500 hover:text-gray-700"
                        >
                          Clear all
                        </Button>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex">
                    <div className="flex-1 p-4 border-r">
                      <div className="mb-3">
                        <h4 className="text-sm font-medium text-gray-700 mb-1">Domain Status</h4>
                        <p className="text-xs text-gray-500">Where your domains are currently</p>
                      </div>
                      <div className="space-y-2">
                        {statusOptions.map((status) => (
                          <label
                            key={status.id}
                            className="flex items-center p-2 rounded hover:bg-gray-50 cursor-pointer"
                          >
                            <Checkbox
                              checked={selectedStatuses.includes(status.id)}
                              onCheckedChange={() => handleStatusChange(status.id)}
                              className="mr-3"
                            />
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-medium">{status.label}</span>
                                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                                  {status.count}
                                </span>
                              </div>
                              <span className="text-xs text-gray-500">
                                {status.id === 'owned' && 'Domains you own'}
                                {status.id === 'onSale' && 'Listed for purchase'}
                                {status.id === 'onAuction' && 'Available for bidding'}
                              </span>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>
                    
                    {/* Right side - Categories */}
                    <div className="flex-1 p-4">
                      <div className="mb-3">
                        <h4 className="text-sm font-medium text-gray-700 mb-1">Category</h4>
                        <p className="text-xs text-gray-500">Filter by domain type</p>
                      </div>
                      <div className="space-y-1">
                        {categories.map(category => (
                          <button
                            key={category}
                            onClick={() => setSelectedCategory(category)}
                            className={`w-full text-left px-3 py-2 rounded text-sm transition-colors ${
                              selectedCategory === category
                                ? 'bg-green-50 text-green-800 font-medium'
                                : 'hover:bg-gray-50'
                            }`}
                          >
                            {category}
                            {category !== 'All' && (
                              <span className="text-xs text-gray-500 ml-2">
                                ({domains.filter(d => d.category === category && 
                                  (selectedStatuses.includes('owned') ? d.status === 'sold' : false) ||
                                  (selectedStatuses.includes('onSale') ? d.status === 'available' : false) ||
                                  (selectedStatuses.includes('onAuction') ? d.status === 'auction' : false)
                                ).length})
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>
              
              {(selectedStatuses.length > 0 || selectedCategory !== 'All') && (
                <div className="flex items-center gap-2 flex-wrap">
                  {selectedStatuses.map(status => {
                    const statusLabel = statusOptions.find(s => s.id === status)?.label
                    return (
                      <span key={status} className="inline-flex items-center gap-1 px-2 py-1 bg-green-50 text-green-800 rounded-md text-sm">
                        {statusLabel}
                        <button
                          onClick={() => handleStatusChange(status)}
                          className="hover:bg-green-200 rounded p-0.5"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    )
                  })}
                  {selectedCategory !== 'All' && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-50 text-green-800 rounded-md text-sm">
                      {selectedCategory}
                      <button
                        onClick={() => setSelectedCategory('All')}
                        className="hover:bg-green-200 rounded p-0.5"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  )}
                </div>
              )}

              {user && (
                <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-green-800 hover:bg-green-700">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Domain
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Add New Domain</DialogTitle>
                      <DialogDescription>
                        Add a new domain to your portfolio. Mark it for sale to list it publicly.
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4">
                      
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="forSale"
                          checked={isForSale}
                          onCheckedChange={setIsForSale}
                        />
                        <Label htmlFor="forSale" className="font-medium">
                          List for sale
                        </Label>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="name">Domain Name*</Label>
                          <Input
                            id="name"
                            name="name"
                            value={formData.name}
                            onChange={handleInputChange}
                            placeholder="example.com"
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor="slug">Slug*</Label>
                          <Input
                            id="slug"
                            name="slug"
                            value={formData.name.replaceAll('.','-')}
                            disabled
                            placeholder="example-com"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="category">Category</Label>
                          <Select
                            value={formData.category}
                            onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Bussiness">Business</SelectItem>
                              <SelectItem value="Commerce">Commerce</SelectItem>
                              <SelectItem value="Food">Food</SelectItem>
                              <SelectItem value="Medical">Medical</SelectItem>
                              <SelectItem value="Education">Education</SelectItem>
                              <SelectItem value="Agriculture">Agriculture</SelectItem>
                              <SelectItem value="AI">AI</SelectItem>
                              <SelectItem value="Grocery">Grocery</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label htmlFor="currency">Currency</Label>
                          <Select
                            value={formData.currency}
                            onValueChange={(value) => setFormData(prev => ({ ...prev, currency: value }))}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select currency" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="$">$ (USD)</SelectItem>
                              <SelectItem value="₹">₹ (INR)</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="price">Price*</Label>
                          <Input
                            id="price"
                            name="price"
                            type="number"
                            value={formData.price}
                            onChange={handleInputChange}
                            placeholder="99.99"
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor="cost">Cost</Label>
                          <Input
                            id="cost"
                            name="cost"
                            type="number"
                            value={formData.cost}
                            onChange={handleInputChange}
                            placeholder="50.00"
                          />
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="description">Description</Label>
                        <Textarea
                          id="description"
                          name="description"
                          value={formData.description}
                          onChange={handleInputChange}
                          placeholder="Describe your domain..."
                          rows={3}
                        />
                      </div>

                      {isForSale && (
                        <>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <Label htmlFor="minOffer">Minimum Offer</Label>
                              <Input
                                id="minOffer"
                                name="minOffer"
                                type="number"
                                value={formData.minOffer}
                                onChange={handleInputChange}
                                placeholder="75.00"
                              />
                            </div>
                            <div>
                              <Label htmlFor="registrar">Registrar</Label>
                              <Input
                                id="registrar"
                                name="registrar"
                                value={formData.registrar}
                                onChange={handleInputChange}
                                placeholder="GoDaddy"
                              />
                            </div>
                          </div>
                        </>
                      )}

                      <div className="flex justify-end gap-3 pt-4">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setIsFormOpen(false)}
                          disabled={isSubmitting}
                        >
                          Cancel
                        </Button>
                        <Button
                          type="submit"
                          className="bg-green-800 hover:bg-green-700"
                          disabled={isSubmitting}
                        >
                          {isSubmitting ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              Creating...
                            </>
                          ) : (
                            'Create Domain'
                          )}
                        </Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold">
                  {selectedCategory === "All" ? "All Domains" : selectedCategory}
                  <span className="text-sm font-normal text-gray-500 ml-2">({filteredDomains.length} results)</span>
                </h2>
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
              
              {selectedStatuses.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-500">Please select at least one status to view domains.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {paginatedDomains.map((domain) => {
                    const auctionData = auctions.find(a => 
                      (typeof a.domainId === 'object' ? a.domainId?.id : a.domainId) === domain.id
                    )
                    const isAuction = domain.status === 'auction'
                    
                    return (
                      <div
                        key={domain.id}
                        className="bg-white rounded-2xl shadow-sm border-2 border-gray-200 hover:shadow-lg transition-all duration-300 overflow-hidden"
                      >
                        <div className="p-6">
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center space-x-3">
                              <div className="w-12 h-12 bg-green-800 rounded-xl flex items-center justify-center">
                                <span className="text-white font-bold text-lg">
                                  {domain.name.charAt(0).toUpperCase()}
                                </span>
                              </div>
                              <div>
                                <h3 className="font-semibold text-gray-900 text-lg">
                                  {searchTerm ? highlightMatch(domain.name, searchTerm) : domain.name}
                                </h3>
                                <p className="text-sm text-gray-500">{domain.category || 'Uncategorized'}</p>
                              </div>
                            </div>
                            <button 
                              onClick={() => handleEditClick(domain)}
                              className="p-2 hover:bg-gray-100 rounded-lg transition"
                              title="Edit domain"
                            >
                              <PencilLine className="w-4 h-4 text-gray-400" />
                            </button>
                          </div>
                          
                          <div className="space-y-3">
                            {isAuction ? (
                              <>
                                <div className="flex justify-between items-center">
                                  <span className="text-sm text-gray-600">Min Bid</span>
                                  <span className="font-semibold text-gray-900">
                                    {domain.currency || '$'}{auctionData?.minBid || '0'}
                                  </span>
                                </div>
                                <div className="flex justify-between items-center">
                                  <span className="text-sm text-gray-600">Highest Bid</span>
                                  <span className="font-semibold text-green-600">
                                    {domain.currency || '$'}{auctionData?.highestBid || auctionData?.minBid || '0'}
                                  </span>
                                </div>
                                <div className="flex justify-between items-center">
                                  <span className="text-sm text-gray-600">Bids</span>
                                  <span className="font-semibold text-gray-900">
                                    {auctionData?.bids?.length || 0}
                                  </span>
                                </div>
                                <div className="flex justify-between items-center">
                                  <span className="text-sm text-gray-600">Ends</span>
                                  <span className="text-sm font-medium text-gray-900">
                                    {auctionData?.biddingTime ? new Date(auctionData.biddingTime).toLocaleDateString() : 'Not set'}
                                  </span>
                                </div>
                              </>
                            ) : (
                              <>
                                <div className="flex justify-between items-center">
                                  <span className="text-sm text-gray-600">Price</span>
                                  <span className="font-semibold text-gray-900">
                                    ${domain.price || 0}
                                  </span>
                                </div>
                                <div className="flex justify-between items-center">
                                  <span className="text-sm text-gray-600">Min Offer</span>
                                  <span className="font-semibold text-gray-900">
                                    ${domain.minOffer || 0}
                                  </span>
                                </div>
                                <div className="flex justify-between items-center">
                                  <span className="text-sm text-gray-600">Views</span>
                                  <span className="font-semibold text-gray-900">
                                    {domain.views || 0}
                                  </span>
                                </div>
                                <div className="flex justify-between items-center">
                                  <span className="text-sm text-gray-600">Registrar</span>
                                  <span className="text-sm font-medium text-gray-900">
                                    {domain.registrar || 'Unknown'}
                                  </span>
                                </div>
                              </>
                            )}
                          </div>
                          
                          <div className="mt-4 pt-4 border-t border-gray-200">
                            <div className="flex items-center justify-between">
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                domain.status === 'sold' ? 'bg-gray-100 text-gray-800' :
                                domain.status === 'available' ? 'bg-green-100 text-green-800' :
                                domain.status === 'auction' ? 'bg-blue-100 text-blue-800' :
                                'bg-gray-100 text-gray-600'
                              }`}>
                                {domain.status === 'sold' ? 'Owned' :
                                 domain.status === 'available' ? 'On Sale' :
                                 domain.status === 'auction' ? 'On Auction' :
                                 domain.status}
                              </span>
                              <Link 
                                href={`/dashboard/domains/${domain.id}`} 
                                className="px-4 py-2 bg-green-800 hover:bg-green-700 text-white font-medium rounded-lg transition-colors"
                              >
                                View Details
                              </Link>
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                  
                  {paginatedDomains.length === 0 && filteredDomains.length === 0 && (
                    <div className="col-span-full text-center py-12">
                      <p className="text-gray-500">No domains found matching your criteria.</p>
                    </div>
                  )}
                </div>
              )}
              
              {itemsPerPage !== "all" && filteredDomains.length > 0 && (
                <div className="mt-4 border-t">
                  {Math.ceil(filteredDomains.length / parseInt(itemsPerPage)) > 1 && (
                    <Pagination
                      currentPage={currentPage}
                      totalPages={Math.ceil(filteredDomains.length / parseInt(itemsPerPage))}
                      totalItems={filteredDomains.length}
                      itemsPerPage={parseInt(itemsPerPage)}
                      onPageChange={setCurrentPage}
                    />
                  )}
                </div>
              )}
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
    </div>
  )
}