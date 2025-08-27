'use client'

import { useLeadsStore } from '@/store/store'
import { useEffect, useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { Users, UserCheck, TrendingUp, Package, Loader2, AlertCircle, MessagesSquare, Send, Download, ArrowUpRight, ArrowDownRight } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import ChatDialog from '@/components/ChatDialog'

function LeadsPage() {
  const { fetchLeads, leads, loading, error, updateLead } = useLeadsStore()
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [isClient, setIsClient] = useState(false)
  const [selectedLead, setSelectedLead] = useState(null)
  const [chatOpen, setChatOpen] = useState(false)

  useEffect(() => {
    setIsClient(true)
    
    const storedUser = localStorage.getItem('user')
    if (!storedUser) {
      router.push('/login?return=/leads')
      return
    }
    
    try {
      const userData = JSON.parse(storedUser)
      setUser(userData)
    } catch (error) {
      localStorage.removeItem('user')
      router.push('/login?return=/leads')
    }
  }, [router])

  useEffect(() => {
    if (user?.id) {
      fetchLeads(user.id)
    }
  }, [user?.id])

  const stats = useMemo(() => {
    if (!leads || !Array.isArray(leads) || !isClient) return {
      total: 0,
      thisMonth: 0,
      lastMonth: 0,
      offerThisMonth: 0,
      offerLastMonth: 0,
      binThisMonth: 0,
      binLastMonth: 0
    }

    const now = new Date()
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1)
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0)

    const thisMonthLeads = leads.filter(lead => {
      const leadDate = new Date(lead.createdAt || lead.date)
      return leadDate >= thisMonthStart && leadDate <= now
    })

    const lastMonthLeads = leads.filter(lead => {
      const leadDate = new Date(lead.createdAt || lead.date)
      return leadDate >= lastMonthStart && leadDate <= lastMonthEnd
    })

    const offerThisMonth = thisMonthLeads.filter(lead => 
      lead.type === 'offer' || lead.type === 'Offer'
    ).length

    const offerLastMonth = lastMonthLeads.filter(lead => 
      lead.type === 'offer' || lead.type === 'Offer'
    ).length

    const binThisMonth = thisMonthLeads.filter(lead => 
      lead.type === 'bin' || lead.type === 'BIN' || lead.type === 'Bin'
    ).length

    const binLastMonth = lastMonthLeads.filter(lead => 
      lead.type === 'bin' || lead.type === 'BIN' || lead.type === 'Bin'
    ).length

    return {
      total: leads.length,
      thisMonth: thisMonthLeads.length,
      lastMonth: lastMonthLeads.length,
      offerThisMonth,
      offerLastMonth,
      binThisMonth,
      binLastMonth
    }
  }, [leads, isClient])

  const handleOpenChat = (lead) => {
    setSelectedLead(lead)
    setChatOpen(true)
  }

  const handleCloseChat = () => {
    setChatOpen(false)
    setSelectedLead(null)
  }

  const handleSendMessage = async (leadId, message) => {
    try {
      const response = await fetch('http://localhost:3000/leads/message', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          leadId,
          userId: user.id,
          message
        })
      })

      if (!response.ok) {
        throw new Error('Failed to send message')
      }

      const data = await response.json()
      
      // Update the lead in the store with new chat message
      const updatedLead = {
        ...selectedLead,
        chats: [
          ...(selectedLead.chats || []),
          {
            userId: user.id,
            message: message
          }
        ]
      }
      
      setSelectedLead(updatedLead)
      
      // Update the lead in the store
      if (updateLead) {
        updateLead(leadId, updatedLead)
      }
      
      return data
    } catch (error) {
      console.error('Error sending message:', error)
      throw error
    }
  }

  if (!isClient || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-green-800" />
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-green-800 mx-auto mb-4" />
          <p className="text-gray-600">Loading your leads...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center text-center">
              <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
              <h3 className="text-lg font-semibold mb-2">Error Loading Leads</h3>
              <p className="text-sm text-muted-foreground mb-4">{error}</p>
              <Button onClick={() => fetchLeads(user.id)} variant="outline">
                Try Again
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen pt-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Leads Dashboard</h1>
          <p className="text-muted-foreground mt-2">Manage and track your domain leads</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Leads</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.total || 0}</div>
              <p className="text-xs text-muted-foreground">
                {stats?.lastMonth || 0} last month
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Monthly Leads</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.thisMonth || 0}</div>
              <p className="text-xs text-muted-foreground">
                {stats?.lastMonth || 0} last month
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Offer Leads</CardTitle>
              <UserCheck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.offerThisMonth || 0}</div>
              <p className="text-xs text-muted-foreground">
                {stats?.offerLastMonth || 0} last month
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">BIN Leads</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.binThisMonth || 0}</div>
              <p className="text-xs text-muted-foreground">
                {stats?.binLastMonth || 0} last month
              </p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Recent Leads</CardTitle>
            <CardDescription>View and manage your domain inquiries</CardDescription>
          </CardHeader>
          <CardContent>
            {leads && leads.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Domain</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Message</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {leads.slice(0, 10).map((lead, index) => {
                    const domainName = typeof lead.domainId === 'object' 
                      ? lead.domainId?.name || lead.domainId?.id 
                      : lead.domainId || 'N/A';
                    
                    const leadDate = new Date(lead.createdAt || lead.date);
                    const formattedDate = isClient ? leadDate.toLocaleDateString() : '...';
                    
                    // Check if the lead was sent by the current user (user is the buyer)
                    const isSent = lead.buyerId === user?.id || 
                                  (typeof lead.buyerId === 'object' && lead.buyerId?.id === user?.id);
                    
                    return (
                      <TableRow key={lead.id || lead._id || index}>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            {isSent ? (
                              <ArrowUpRight className="w-4 h-4 text-blue-500" />
                            ) : (
                              <ArrowDownRight className="w-4 h-4 text-green-500" />
                            )}
                            {domainName}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={
                            lead.type === 'offer' || lead.type === 'Offer' 
                              ? 'default'
                              : lead.type === 'bin' || lead.type === 'BIN' || lead.type === 'Bin'
                              ? 'secondary'
                              : 'outline'
                          }>
                            {lead.type}
                          </Badge>
                        </TableCell>
                        <TableCell className="max-w-xs truncate">
                          {lead.chats && lead.chats[0]?.message || 'N/A'}
                        </TableCell>
                        <TableCell>{formattedDate}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-green-600">
                            {lead.status || 'New'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button 
                            onClick={() => handleOpenChat(lead)}
                            variant="ghost"
                            size="sm"
                          >
                            <MessagesSquare className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            ) : (
              <div className="text-center py-12">
                <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Leads Yet</h3>
                <p className="text-sm text-muted-foreground">Start generating leads for your domains</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Chat Dialog */}
      <ChatDialog
        isOpen={chatOpen}
        onClose={handleCloseChat}
        lead={selectedLead}
        currentUser={user}
        onSendMessage={handleSendMessage}
      />
    </div>
  )
}

export default LeadsPage