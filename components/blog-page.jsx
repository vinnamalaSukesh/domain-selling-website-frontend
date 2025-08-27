"use client"

import { Calendar, Clock, ArrowRight, Tag } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import Link from "next/link"
import { useEffect, useState } from "react"
import { useBlogStore } from "@/store/store"

export function BlogPage() {
  const { blogs, loading, error, fetchBlogs } = useBlogStore()
  const [selectedCategory, setSelectedCategory] = useState("All")

  useEffect(() => {
    if (blogs.length === 0 && !loading && !error) {
      fetchBlogs()
    }
  }, [])

  // Get unique categories from blogs
  const categories = ["All", ...new Set(blogs.filter(b => b.category).map(b => b.category))]

  // Filter blogs by category
  const filteredBlogs = selectedCategory === "All" 
    ? blogs 
    : blogs.filter(blog => blog.category === selectedCategory)

  // Get featured blogs (first 6)
  const featuredBlogs = blogs.slice(0, 6)

  // Group blogs by category for category sections
  const blogsByCategory = categories.reduce((acc, category) => {
    if (category !== 'All') {
      acc[category] = blogs.filter(blog => blog.category === category)
    }
    return acc
  }, {})

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-20 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-800 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading blog posts...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 py-20 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">Error loading blog posts: {error}</p>
          <Button onClick={fetchBlogs} variant="outline">
            Try Again
          </Button>
        </div>
      </div>
    )
  }

  if (blogs.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 py-20 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">No blog posts yet</h2>
          <p className="text-gray-600">Check back soon for new content!</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-20">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            Domain Insights Blog
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Expert insights, industry trends, and valuable tips for domain investors and digital entrepreneurs
          </p>
        </div>

        {/* Featured Zigzag Section */}
        {featuredBlogs.length > 0 && (
          <div className="space-y-24 mb-24">
            {featuredBlogs.map((post, index) => (
              <div key={post.id} className={`flex flex-col lg:flex-row gap-12 items-center ${index % 2 === 1 ? 'lg:flex-row-reverse' : ''}`}>
                {/* Large Image Side */}
                <div className="lg:w-1/2">
                  <div className="relative h-96 rounded-3xl overflow-hidden group">
                    {post.images && post.images.length > 0 ? (
                      <img 
                        src={`${process.env.NEXT_PUBLIC_BACKEND_URL}${post.images[0].image.url}`}
                        alt={post.name}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        onError={(e) => { 
                          e.target.onerror = null; 
                          e.target.src = "https://placehold.co/800x600/e5f6e3/2d5016?text=Blog+Image"; 
                        }}
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                        <svg className="w-24 h-24 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    {post.category && (
                      <Badge className="absolute top-6 left-6 bg-green-800 text-white">
                        {post.category}
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Multiple Cards Side */}
                <div className="lg:w-1/2 space-y-6">
                  <Card className="bg-white border-2 border-gray-200 hover:shadow-lg transition-all duration-300">
                    <CardContent className="p-8">
                      <h2 className="text-3xl font-bold text-gray-900 mb-4">{post.name}</h2>
                      <p className="text-gray-600 mb-6 text-lg leading-relaxed">
                        {(post.shortNote || 'Discover valuable insights and expert knowledge in this comprehensive blog post about domain investing and digital entrepreneurship.').length > 300 
                          ? (post.shortNote || 'Discover valuable insights and expert knowledge in this comprehensive blog post about domain investing and digital entrepreneurship.').substring(0, 300) + '...'
                          : (post.shortNote || 'Discover valuable insights and expert knowledge in this comprehensive blog post about domain investing and digital entrepreneurship.')
                        }
                      </p>
                      
                      <div className="flex items-center gap-6 text-sm text-gray-500 mb-6">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          <span>{new Date(post.createdAt).toLocaleDateString('en-US', { 
                            month: 'long', 
                            day: 'numeric',
                            year: 'numeric'
                          })}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4" />
                          <span>{post.readTime || '5 min read'}</span>
                        </div>
                      </div>

                      <Link href={`/blog/${post.slug}`}>
                        <Button className="bg-green-800 hover:bg-green-900 text-white group">
                          Read More
                          <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>

                  {/* Related mini cards */}
                  {index < featuredBlogs.length - 2 && blogs.slice(6 + index * 2, 6 + index * 2 + 2).length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {blogs.slice(6 + index * 2, 6 + index * 2 + 2).map((relatedPost) => (
                        <Card key={relatedPost.id} className="bg-white border border-gray-200 hover:shadow-md transition-all duration-300">
                          <CardContent className="p-4">
                            <Link href={`/blog/${relatedPost.slug}`}>
                              <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 hover:text-green-800 transition-colors">{relatedPost.name}</h3>
                              <div className="flex items-center gap-2 text-xs text-gray-500">
                                <Clock className="w-3 h-3" />
                                <span>{relatedPost.readTime || '5 min read'}</span>
                              </div>
                            </Link>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Categorized Blogs Section */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">Browse by Category</h2>
          
          {/* Category Tabs */}
          <div className="flex flex-wrap justify-center gap-4 mb-12">
            {categories.map((category) => (
              <Button
                key={category}
                variant="outline"
                onClick={() => setSelectedCategory(category)}
                className={`border-2 ${selectedCategory === category 
                  ? 'border-green-800 text-green-800 bg-green-50 hover:bg-green-800 hover:text-white' 
                  : 'border-gray-300 hover:border-gray-400'}`}
              >
                {category}
                {category !== 'All' && (
                  <span className="ml-2 text-xs bg-gray-200 text-gray-600 px-2 py-1 rounded-full">
                    {blogs.filter(b => b.category === category).length}
                  </span>
                )}
              </Button>
            ))}
          </div>

          {/* Display blogs by selected category */}
          {selectedCategory === 'All' ? (
            // Show all categories when "All" is selected
            Object.entries(blogsByCategory).map(([category, categoryPosts]) => {
              if (categoryPosts.length === 0) return null;
              
              return (
                <div key={category} className="mb-16">
                  <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <Tag className="w-6 h-6 text-green-800" />
                    {category}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {categoryPosts.map((post) => (
                      <Card key={post.id} className="bg-white border-2 border-gray-200 hover:shadow-lg transition-all duration-300 group">
                        <div className="relative h-48 overflow-hidden">
                          {post.images && post.images.length > 0 ? (
                            <img 
                              src={`${process.env.NEXT_PUBLIC_BACKEND_URL}${post.images[0].image.url}`}
                              alt={post.name}
                              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                              onError={(e) => { 
                                e.target.onerror = null; 
                                e.target.src = "https://placehold.co/600x400/e5f6e3/2d5016?text=Blog+Image"; 
                              }}
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                              <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                            </div>
                          )}
                        </div>
                        <CardContent className="p-6">
                          <h3 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2">{post.name}</h3>
                          <p className="text-gray-600 mb-4 line-clamp-3">
                            {(post.shortNote || 'Explore cutting-edge insights and expert knowledge in this comprehensive blog post about domain investing and digital entrepreneurship.').length > 300 
                              ? (post.shortNote || 'Explore cutting-edge insights and expert knowledge in this comprehensive blog post about domain investing and digital entrepreneurship.').substring(0, 300) + '...'
                              : (post.shortNote || 'Explore cutting-edge insights and expert knowledge in this comprehensive blog post about domain investing and digital entrepreneurship.')
                            }
                          </p>
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-500">{post.readTime || '5 min read'}</span>
                            <Link href={`/blog/${post.slug}`} className="text-green-800 font-semibold hover:underline">
                              Read More →
                            </Link>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              );
            })
          ) : (
            // Show only selected category
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredBlogs.map((post) => (
                <Card key={post.id} className="bg-white border-2 border-gray-200 hover:shadow-lg transition-all duration-300 group">
                  <div className="relative h-48 overflow-hidden">
                    {post.images && post.images.length > 0 ? (
                      <img 
                        src={`${process.env.NEXT_PUBLIC_BACKEND_URL}${post.images[0].image.url}`}
                        alt={post.name}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        onError={(e) => { 
                          e.target.onerror = null; 
                          e.target.src = "https://placehold.co/600x400/e5f6e3/2d5016?text=Blog+Image"; 
                        }}
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                        <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}
                  </div>
                  <CardContent className="p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2">{post.name}</h3>
                    <p className="text-gray-600 mb-4 line-clamp-3">
                      {(post.shortNote || 'Explore cutting-edge insights and expert knowledge in this comprehensive blog post about domain investing and digital entrepreneurship.').length > 300 
                        ? (post.shortNote || 'Explore cutting-edge insights and expert knowledge in this comprehensive blog post about domain investing and digital entrepreneurship.').substring(0, 300) + '...'
                        : (post.shortNote || 'Explore cutting-edge insights and expert knowledge in this comprehensive blog post about domain investing and digital entrepreneurship.')
                      }
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">{post.readTime || '5 min read'}</span>
                      <Link href={`/blog/${post.slug}`} className="text-green-800 font-semibold hover:underline">
                        Read More →
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Empty state for selected category */}
          {selectedCategory !== 'All' && filteredBlogs.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500">No posts found in the {selectedCategory} category.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}