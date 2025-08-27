'use client'

import { useDomainStore, useSalesStore } from "@/store/store"
import { useMemo, useState, useCallback, useEffect } from "react"

export function WidgetCard({user, widget, owned, onSale }) {
  const [filter, setFilter] = useState('30 days')
  const [isClient, setIsClient] = useState(false)
  const { domains } = useDomainStore()
  const {sales} = useSalesStore()
  const filterOptions = ['30 days', '3 months', '6 months', '9 months', '1 year', '2 years', '3 years', 'All time']
  
  useEffect(() => {
    setIsClient(true)
  }, [])
  
  const handleFilterChange = useCallback((e) => {
    setFilter(e.target.value)
  }, [])

  const getFilteredData = useCallback((data, filterValue) => {
    if (!data || !Array.isArray(data) || !isClient) return []
    
    const now = new Date()
    const filterDate = new Date()
    
    switch(filterValue) {
      case '30 days':
        filterDate.setDate(now.getDate() - 30)
        break
      case '3 months':
        filterDate.setMonth(now.getMonth() - 3)
        break
      case '6 months':
        filterDate.setMonth(now.getMonth() - 6)
        break
      case '9 months':
        filterDate.setMonth(now.getMonth() - 9)
        break
      case '1 year':
        filterDate.setFullYear(now.getFullYear() - 1)
        break
      case '2 years':
        filterDate.setFullYear(now.getFullYear() - 2)
        break
      case '3 years':
        filterDate.setFullYear(now.getFullYear() - 3)
        break
      case 'All time':
      default:
        return data
    }
    
    return data.filter(item => {
      const itemDate = new Date(item.createdAt || item.date || item.regDate)
      return itemDate >= filterDate
    })
  }, [isClient])
  
  const value = useMemo(() => {
    const soldDomains = sales?.filter((sale)=>sale.sellerId === user?.id) || []
    const filteredOwned = getFilteredData(owned, filter)
    const filteredOnSale = getFilteredData(onSale, filter)
    const allFiltered = [...filteredOwned, ...filteredOnSale]

    switch(widget.name) {
      case 'Domains':
        return filteredOwned?.length + onSale?.length
      case 'Sales':
        return sales?.length
      case 'Domain Views':
        return allFiltered?.reduce((sum, d) => sum + (d.views || 0), 0)
      case 'Costs':
        return allFiltered?.reduce((sum, d) => sum + (d.cost || 0), 0)
      case 'Revenues':
        return sales?.reduce((sum, d) => sum + (parseInt(d.price) || 0), 0)
      
      
      case 'Costs':
        return [...(owned || []), ...(onSale || [])].reduce((sum, d) => sum + (d.cost || 0), 0)
      case 'Sales Amount':
        return onSale?.reduce((sum, d) => sum + (d.price || 0), 0) || 0
      case 'Sales Revenue':
        return onSale?.reduce((sum, d) => sum + (d.price || 0), 0) || 0
      
      case 'Sales Net':
        let salesNet = 0
        soldDomains?.forEach(sale => {
          const domain = domains?.find(d => 
            d._id === sale.domainId || 
            d.id === sale.domainId || 
            d.name === sale.domainName
          )
          const salePrice = sale?.price || 0
          const purchaseCost = domain?.purchaseCost || 0
          salesNet += (salePrice - purchaseCost)
        })
        return salesNet

      case 'Total Sales':
        return soldDomains?.length || 0
      case 'Sales Platform':
        return 'Direct Sales'
      case 'Total Cost':
        return [...(owned || []), ...(onSale || [])].reduce((sum, d) => sum + (d.purchaseCost || 0), 0)

      case 'Net Profit':
        let netProfit = 0
        soldDomains?.forEach(sale => {
          const domain = domains?.find(d => 
            d._id === sale.domainId || 
            d.id === sale.domainId || 
            d.name === sale.domainName
          )
          const salePrice = sale?.price || 0
          const purchaseCost = domain?.purchaseCost || 0
          netProfit += (salePrice - purchaseCost)
        })
        return netProfit
      
      case 'Domain Per TLD':
        const tldStats = [...(owned || []), ...(onSale || [])].reduce((acc, d) => {
          const tld = d.name?.split('.').pop() || 'unknown'
          acc[tld] = (acc[tld] || 0) + 1
          return acc
        }, {})
        const topTld = Object.keys(tldStats).sort((a,b) => tldStats[b] - tldStats[a])[0]
        return topTld ? `${topTld} (${tldStats[topTld]})` : 'No data'
      
      case 'Domain Per Registrar':
        const registrarStats = [...(owned || []), ...(onSale || [])].reduce((acc, d) => {
          const registrar = d.registrar || 'Unknown'
          acc[registrar] = (acc[registrar] || 0) + 1
          return acc
        }, {})
        const topRegistrar = Object.keys(registrarStats).sort((a,b) => registrarStats[b] - registrarStats[a])[0]
        return topRegistrar ? `${topRegistrar} (${registrarStats[topRegistrar]})` : 'No data'
      default:
        return 0
    }
  }, [widget.name, owned, onSale, filter, sales, domains, user, isClient])
  
  const hasFilter = widget.period === 'month' || widget.period === 'null'
  
  return (
    <div className="group bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 p-6 border border-gray-100 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-green-50 to-transparent rounded-full -mr-12 -mt-12 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      <div className="relative">
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wider">{widget.name}</h3>
          {hasFilter && (
            <select 
              className="text-xs border border-gray-200 rounded-lg px-2 py-1 bg-gray-50 hover:bg-white transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              value={filter} 
              onChange={handleFilterChange}
            >
              {filterOptions.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          )}
        </div>
        {widget.type === 'text' ? (
          <p className="text-lg text-gray-700 font-medium">{isClient ? value : '...'}</p>
        ) : (
          <div className="flex items-baseline">
            <p className="text-3xl font-bold text-gray-900">
              {widget.prefix}{isClient ? (typeof value === 'number' ? value.toLocaleString() : value) : '...'}
            </p>
          </div>
        )}
        {/* <div className="mt-3 h-1 bg-gray-100 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-green-500 to-green-600 rounded-full transition-all duration-300" 
            style={{width: `${Math.min(100, Math.max(0, (typeof value === 'number' ? (value / 100) * 100 : 50)))}%`}}
          ></div>
        </div> */}
      </div>
    </div>
  )
}