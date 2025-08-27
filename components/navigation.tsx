"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Menu, X, Globe, LogOut, User, ShoppingCart } from "lucide-react"
import { toast } from "sonner"
import { useCartStore } from "@/store/store"

export function Navigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [user, setUser] = useState<any>(null)
  const pathname = usePathname()
  const router = useRouter()
  const { getCartCount, fetchCart } = useCartStore()

  const navItems = user ? [
    { href: "/dashboard", label: "Dashboard", protected: true },
    { href: "/marketplace", label: "Marketplace" },
    // { href: "/portfolio", label: "Portfolio", protected: true },
    { href: "/blog", label: 'Blogs' }
  ] : [
    { href: "/", label: "Home" },
    { href: "/marketplace", label: "Marketplace" },
    { href: "/blog", label: 'Blogs' }
  ]

  useEffect(() => {
    const checkUser = () => {
      const storedUser = localStorage.getItem('user')
      fetchCart()
      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser))
        } catch (error) {
          localStorage.removeItem('user')
          setUser(null)
        }
      } else {
        setUser(null)
      }
    }

    checkUser()

    window.addEventListener('storage', checkUser)

    window.addEventListener('focus', checkUser)

    return () => {
      window.removeEventListener('storage', checkUser)
      window.removeEventListener('focus', checkUser)
    }
  }, [])

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, item: any) => {
    if (item.protected && !user) {
      e.preventDefault()
      router.push(`/login?return=${encodeURIComponent(item.href)}`)
    }
  }

  const handleLogout = async () => {
    try {
      await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3000'}/api/customers/logout`, {
        method: 'POST',
        credentials: 'include',
      })
    } catch (error) {
      console.error('Logout error:', error)
    }

    localStorage.removeItem('user')
    setUser(null)

    // Trigger storage event for same-tab updates
    window.dispatchEvent(new Event('storage'))

    toast.success('Logged out successfully')
    router.push('/')
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200">
      <div className="max-w-9xl mx-auto px-6">
        <div className="flex items-center lg:justify-around justify-between h-16">
          <Link href="/" className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-green-800 rounded-xl flex items-center justify-center">
              <Globe className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-gray-900">
              Domain<span className="text-green-800">Bean</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={(e) => handleNavClick(e, item)}
                className={`relative py-5 text-sm font-medium transition-colors ${pathname === item.href ? "text-gray-900" : "text-gray-600 hover:text-gray-900"}`}
              >
                {item.label}
                {pathname === item.href && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-green-800" />
                )}
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center space-x-4">
            <Link
              href="/cart"
              className="relative p-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ShoppingCart className="w-5 h-5" />
              {getCartCount() > 0 && (
                <span className="absolute -top-1 -right-1 bg-green-800 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-semibold">
                  {getCartCount()}
                </span>
              )}
            </Link>
            {user ? (
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <User className="w-4 h-4 text-gray-600" />
                  <span className="text-sm font-medium text-gray-700">{user.uname}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 flex items-center space-x-2"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="px-5 py-2 bg-green-800 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors"
              >
                Login/Register
              </Link>
            )}
          </div>

          <button className="md:hidden p-2" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {isMenuOpen && (
          <div className="md:hidden py-4 space-y-1 border-t border-gray-200">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={(e) => handleNavClick(e, item)}
                className={`block px-4 py-3 text-sm font-medium transition-colors ${pathname === item.href ? "text-gray-900 bg-green-50 border-l-2 border-green-800" : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"}`}>
                {item.label}
              </Link>
            ))}
            <Link
              href="/cart"
              className={`block px-4 py-3 text-sm font-medium transition-colors ${pathname === "/cart" ? "text-gray-900 bg-green-50 border-l-2 border-green-800" : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"}`}
            >
              Cart {getCartCount() > 0 && `(${getCartCount()})`}
            </Link>
            {user ? (
              <>
                <div className="px-4 py-3 text-sm font-medium text-gray-500 border-t border-gray-100">
                  Logged in as: {user.uname}
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-3 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="block px-4 py-3 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors"
              >
                Login/Register
              </Link>
            )}
          </div>
        )}
      </div>
    </nav>
  )
}
