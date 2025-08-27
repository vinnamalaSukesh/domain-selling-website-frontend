
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, AlertCircle, List, Users, Gavel, Heart, Receipt } from 'lucide-react'

function LeftBar() {
  const pathname = usePathname()
  
  const menuItems = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/dashboard/expired', label: 'Expired/Expiring', icon: AlertCircle },
    { href: '/dashboard/domains', label: 'Domain List', icon: List },
    { href: '/dashboard/mybids', label: 'My Bids', icon: Gavel },
    { href: '/dashboard/wishlist', label: 'My Wishlist', icon: Heart },
    { href: '/dashboard/leads', label: 'Leads', icon: Users },
    { href: '/dashboard/billing', label: 'Billing History', icon: Receipt }
  ]
  
  return (
    <div className="w-64 bg-white border-r border-gray-200 h-[calc(100vh-64px)] sticky top-20">
      <div className="p-4">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Menu</h2>
        <nav className="space-y-8">
          {menuItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href
            
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${ isActive ? 'bg-green-50 text-green-800' : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'}`}>
                <Icon className="w-5 h-5" />
                {item.label}
              </Link>
            )
          })}
        </nav>
      </div>
    </div>
  )
}

export default LeftBar