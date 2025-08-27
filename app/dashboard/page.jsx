'use client'

import { useDomainStore, useSalesStore, useAuctionStore } from '@/store/store'
import React, { useEffect, useState, useMemo, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { ShoppingCart, TrendingUp, TrendingDown,Package, Loader2, AlertCircle,DollarSign,Eye,Filter,Wallet,PiggyBank,BarChart3} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {DropdownMenu,DropdownMenuContent,DropdownMenuItem,DropdownMenuTrigger} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import Graphs from './graphs'

function Dashboard() {
  const { fetchDomains, domains, loading, error } = useDomainStore()
  const { fetchSales, sales, monthlyCount, monthlyTotal, TotalSum } = useSalesStore()
  const { fetchAuctions, auctions } = useAuctionStore()
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [isClient, setIsClient] = useState(false)
  const [timeFilter, setTimeFilter] = useState('all')

  const ownedDomains = useMemo(() => {
    return domains?.filter((domain) => {
      const ownerId = typeof domain.ownedBy === 'object' ? domain.ownedBy?._id || domain.ownedBy?.id : domain.ownedBy
      return ownerId === user?.id && domain.status === 'sold'
    }) || []
  }, [domains, user?.id])
  
  const onSaleDomains = useMemo(() => {
    return domains?.filter((domain) => {
      const ownerId = typeof domain.ownedBy === 'object' ? domain.ownedBy?._id || domain.ownedBy?.id : domain.ownedBy
      return ownerId === user?.id && domain.status === 'available'
    }) || []
  }, [domains, user?.id])
  
  const onAuctionDomains = useMemo(() => {
    if (!auctions || !user?.id) return []
    
    return auctions
      .filter((auction) => {
        const domainOwnerId = typeof auction.domainId?.ownedBy === 'object' 
          ? auction.domainId.ownedBy?.id 
          : auction.domainId?.ownedBy
        
        return String(domainOwnerId) === String(user.id)
      })
      .map(auction => auction.domainId)
      .filter(Boolean)
  }, [auctions, user?.id])

  const allDomains = useMemo(() => {
    return [...(ownedDomains || []), ...(onSaleDomains || []), ...(onAuctionDomains || [])]
  }, [ownedDomains, onSaleDomains, onAuctionDomains])

  // Filter data based on time range
  const getFilteredData = useCallback((data, dateField = 'createdAt') => {
    if (timeFilter === 'all') return data
    
    const now = new Date()
    let startDate = new Date()
    
    switch(timeFilter) {
      case '7days':
        startDate.setDate(now.getDate() - 7)
        break
      case '30days':
        startDate.setDate(now.getDate() - 30)
        break
      case '3months':
        startDate.setMonth(now.getMonth() - 3)
        break
      case '6months':
        startDate.setMonth(now.getMonth() - 6)
        break
      case '9months':
        startDate.setMonth(now.getMonth() - 9)
        break
      case '1year':
        startDate.setFullYear(now.getFullYear() - 1)
        break
      case '2years':
        startDate.setFullYear(now.getFullYear() - 2)
        break
      default:
        return data
    }
    
    return data?.filter(item => {
      const itemDate = new Date(item[dateField] || item.purchaseDate || item.createdAt)
      return itemDate >= startDate
    }) || []
  }, [timeFilter])

  // Calculate metrics with filtering
  const filteredDomains = useMemo(() => getFilteredData(allDomains), [allDomains, getFilteredData])
  const filteredSales = useMemo(() => getFilteredData(sales), [sales, getFilteredData])
  
  const totalRevenue = useMemo(() => {
    return filteredSales?.reduce((acc, sale) => acc + parseFloat(sale.price || 0), 0) || 0
  }, [filteredSales])

  const totalCost = useMemo(() => {
    return filteredSales?.reduce((acc, sale) => {
      if (sale.buyerId === user?.id) {
        return acc + parseFloat(sale.price || 0)
      }
      return acc
    }, 0) || 0
  }, [filteredSales, user?.id])
  
  const portfolioValue = useMemo(() => {
    return filteredDomains?.reduce((acc, domain) => {
      const value = parseFloat(domain.price || domain.estimatedValue || 0)
      return acc + value
    }, 0) || 0
  }, [filteredDomains])

  const domainViews = useMemo(() => {
    return filteredDomains?.reduce((acc, domain) => {
      return acc + (domain.views)
    }, 0) || 0
  }, [filteredDomains])

  const profit = totalRevenue - totalCost
  
  // Calculate STR (Sale Through Ratio)
  const str = useMemo(() => {
    // Total listed domains = owned domains with status 'available' or 'auction'
    const listedDomains = domains?.filter((domain) => {
      const ownerId = typeof domain.ownedBy === 'object' ? domain.ownedBy?._id || domain.ownedBy?.id : domain.ownedBy
      return ownerId === user?.id && (domain.status === 'available' || domain.status === 'auction')
    }) || []
    
    // Total sold = sales where sellerId === user.id
    const soldCount = sales?.filter((sale) => {
      const sellerId = typeof sale.sellerId === 'object' ? sale.sellerId?.id : sale.sellerId
      return sellerId === user?.id
    })?.length || 0
    
    const totalListed = listedDomains.length + soldCount // Include sold in total ever listed
    
    if (totalListed === 0) return 0
    return ((soldCount / totalListed) * 100).toFixed(1)
  }, [domains, sales, user?.id])

  const stats = useMemo(() => ({
    owned: ownedDomains,
    onSale: onSaleDomains,
    onAuction: onAuctionDomains,
    totalValue: ownedDomains?.reduce((sum, domain) => sum + (domain.price || 0), 0) + onSaleDomains.reduce((sum, domain) => sum + (domain.price || 0), 0) + onAuctionDomains.reduce((sum, domain) => sum + (domain.price || 0), 0),
  }), [ownedDomains, onSaleDomains, onAuctionDomains])

  useEffect(() => {
    setIsClient(true)
    
    const storedUser = localStorage.getItem('user')
    if (!storedUser) {
      router.push('/login?return=/dashboard')
      return
    }
    
    try {
      const userData = JSON.parse(storedUser)
      setUser(userData)
    } catch (error) {
      localStorage.removeItem('user')
      router.push('/login?return=/dashboard')
    }
  }, [router])

  useEffect(() => {
    if (user) {
      fetchDomains()
      fetchSales(user.id)
      fetchAuctions()
    }
  }, [user, fetchDomains, fetchSales, fetchAuctions])
  
  const handleRetry = useCallback(() => {
    fetchDomains()
  }, [fetchDomains])

  // MetricCard Component
  const MetricCard = ({ title, value, icon: Icon, trend, trendValue }) => (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <div className="flex items-center space-x-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-5 w-5">
                <Filter className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setTimeFilter('7days')}>
                Last 7 days
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTimeFilter('30days')}>
                Last 30 days
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTimeFilter('3months')}>
                Last 3 months
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTimeFilter('6months')}>
                Last 6 months
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTimeFilter('9months')}>
                Last 9 months
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTimeFilter('1year')}>
                Last 1 year
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTimeFilter('2years')}>
                Last 2 years
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTimeFilter('all')}>
                All time
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Icon className="h-4 w-4 text-muted-foreground" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {trend !== undefined && (
          <p className="text-xs text-muted-foreground flex items-center mt-1">
            {trend > 0 ? (
              <TrendingUp className="h-3 w-3 text-green-600 mr-1" />
            ) : trend < 0 ? (
              <TrendingDown className="h-3 w-3 text-red-600 mr-1" />
            ) : null}
            <span className={trend > 0 ? 'text-green-600' : trend < 0 ? 'text-red-600' : ''}>
              {trend > 0 ? '+' : ''}{trendValue}
            </span>
          </p>
        )}
      </CardContent>
    </Card>
  )
  
  if (!isClient || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-green-800" />
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="relative">
            <div className="absolute inset-0 bg-green-800 rounded-full blur-xl opacity-20 animate-pulse"></div>
            <Loader2 className="relative w-16 h-16 animate-spin text-green-800 mx-auto mb-4" />
          </div>
          <p className="text-gray-600 font-medium">Loading your domains...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-gray-50">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg border border-gray-200 p-8">
          <div className="bg-red-50 rounded-full p-4 w-fit mx-auto mb-4">
            <AlertCircle className="w-12 h-12 text-red-500" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 text-center mb-2">Error Loading Domains</h3>
          <p className="text-gray-600 text-center mb-6">{error}</p>
          <button
            onClick={handleRetry}
            className="w-full bg-green-800 text-white py-3 rounded-lg hover:bg-green-900 transition-colors duration-300 font-medium"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }
  
  return (
    <div className="min-h-screen pt-5 px-4 sm:px-6 lg:px-8 w-8xl">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 sm:mb-8 lg:mb-10">
          <h2 className="text-3xl font-bold tracking-tight">Analytics Dashboard</h2>
          <p className="text-gray-500 mt-2 sm:mt-3 text-base sm:text-lg">Welcome back, {user.uname}!</p>
        </div>

        {/* 8 Metric Widgets - 2 rows of 4 */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
          <MetricCard 
            title="Domains" 
            value={filteredDomains.length}
            icon={Package}
            trend={5}
            trendValue="5% vs last period"
          />
          
          <MetricCard 
            title="Revenue" 
            value={`$${totalRevenue.toFixed(2)}`}
            icon={DollarSign}
            trend={totalRevenue > 0 ? 12 : 0}
            trendValue="12% vs last period"
          />
          
          <MetricCard 
            title="Portfolio Value" 
            value={`$${portfolioValue.toFixed(2)}`}
            icon={Wallet}
            trend={8}
            trendValue="8% vs last period"
          />
          
          <MetricCard 
            title="Cost" 
            value={`$${totalCost.toFixed(2)}`}
            icon={PiggyBank}
            trend={-3}
            trendValue="3% vs last period"
          />
          
          <MetricCard 
            title="Profit" 
            value={`$${profit.toFixed(2)}`}
            icon={BarChart3}
            trend={profit > 0 ? 15 : -15}
            trendValue={`${((profit / (totalCost || 1)) * 100).toFixed(0)}%`}
          />
          
          <MetricCard 
            title="Sales" 
            value={filteredSales?.length || 0}
            icon={ShoppingCart}
            trend={filteredSales?.length > 0 ? 10 : 0}
            trendValue="10% vs last period"
          />
          
          <MetricCard 
            title="Domain Views" 
            value={domainViews.toLocaleString()}
            icon={Eye}
            trend={25}
            trendValue="25% vs last period"
          />
          
          <MetricCard 
            title="STR" 
            value={`${str}%`}
            icon={TrendingUp}
            trend={parseFloat(str)}
            trendValue={`${str}% Sale Through Rate`}
          />
        </div>

        <Graphs owned={ownedDomains} onSale={onSaleDomains} onAuction={onAuctionDomains}/>
      </div>
    </div>
  )
}
export default Dashboard