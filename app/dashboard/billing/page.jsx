'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ArrowUpRight, ArrowDownLeft, Calendar, DollarSign } from 'lucide-react'
import { useSalesStore } from '@/store/store'

function BillingHistoryPage() {
  const { sales, fetchSales, loading } = useSalesStore()
  const [user, setUser] = useState(null)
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
    }
  }, [])

  useEffect(() => {
    if (user?.id) {
      fetchSales(user.id)
    }
  }, [user, fetchSales])

  if (!mounted || loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-200px)]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-800"></div>
      </div>
    )
  }
  const transactions = sales.map(sale => {
    const sellerIdValue = typeof sale.sellerId === 'object' ? sale.sellerId?.id : sale.sellerId
    const isIncoming = sellerIdValue === user?.id
    return {
      ...sale,
      type: isIncoming ? 'incoming' : 'outgoing',
      amount: sale.price || 0
    }
  })

  const totalIncoming = transactions
    .filter(t => t.type === 'incoming')
    .reduce((sum, t) => sum + parseFloat(t.amount), 0)

  const totalOutgoing = transactions
    .filter(t => t.type === 'outgoing')
    .reduce((sum, t) => sum + parseFloat(t.amount), 0)

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }
  console.log(sales)
  return (
    <div className="container mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Billing History</h1>
        <p className="text-gray-500 mt-2">View all your domain transactions</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Income</p>
                <p className="text-2xl font-bold text-green-600">
                  ${totalIncoming.toFixed(2)}
                </p>
              </div>
              <ArrowDownLeft className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Expenses</p>
                <p className="text-2xl font-bold text-red-600">
                  ${totalOutgoing.toFixed(2)}
                </p>
              </div>
              <ArrowUpRight className="w-8 h-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Net Balance</p>
                <p className="text-2xl font-bold text-gray-900">
                  ${(totalIncoming - totalOutgoing).toFixed(2)}
                </p>
              </div>
              <DollarSign className="w-8 h-8 text-gray-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Type</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Domain</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Amount</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Status</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Date</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Details</th>
                </tr>
              </thead>
              <tbody>
                {transactions.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-8 text-gray-500">
                      No transactions found
                    </td>
                  </tr>
                ) : (
                  transactions.map((transaction) => (
                    <tr key={transaction.id || transaction._id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          {transaction.type === 'incoming' ? (
                            <>
                              <ArrowDownLeft className="w-4 h-4 text-green-600" />
                              <span className="text-green-600 font-medium">Incoming</span>
                            </>
                          ) : (
                            <>
                              <ArrowUpRight className="w-4 h-4 text-red-600" />
                              <span className="text-red-600 font-medium">Outgoing</span>
                            </>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-medium">{transaction.domainId.name || 'N/A'}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`font-semibold ${transaction.type === 'incoming' ? 'text-green-600' : 'text-red-600'}`}>
                          {transaction.type === 'incoming' ? '+' : '-'}${parseFloat(transaction.amount).toFixed(2)}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant={transaction.status === 'completed' ? 'default' : 'secondary'}>
                          {transaction.status || 'Completed'}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-gray-600">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          <span className="text-sm">{formatDate(transaction.createdAt)}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-sm text-gray-600">
                          {transaction.type === 'incoming' ? (
                            <span>Sold to: {(typeof transaction.buyerId === 'object' ? transaction.buyerId?.id : transaction.buyerId) === user?.id ? 'You' : 'Customer'}</span>
                          ) : (
                            <span>Purchased from: {typeof transaction.sellerId === 'object' ? transaction.sellerId?.uname : (transaction.sellerId || 'Seller')}</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default BillingHistoryPage