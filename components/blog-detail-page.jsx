'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { 
  ArrowLeft, 
  ArrowRight,
  Calendar, 
  Clock, 
  User, 
  Share2,
  Link2,
  Mail,
  ChevronRight,
  Twitter,
  Facebook,
  Linkedin
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { useBlogStore } from '@/store/store'
import RichTextRenderer from '@/app/components/RichTextRenderer'

export default function BlogDetailPage({ slug }) {
  const { blogs, loading, error, fetchBlogs } = useBlogStore()
  const [post, setPost] = useState(null)
  const [email, setEmail] = useState('')

  useEffect(() => {
    if (blogs.length === 0 && !loading && !error) {
      fetchBlogs()
    }
  }, [blogs.length, loading, error, fetchBlogs])

  useEffect(() => {
    if (blogs.length > 0) {
      let foundPost = null
      
      if (slug) {
        foundPost = blogs.find(p => p.slug === slug)
      }
      setPost(foundPost || null)
    }
  }, [slug, blogs])

  const handleShare = (platform) => {
    const url = window.location.href
    const text = post?.name || ''
    
    switch(platform) {
      case 'twitter':
        window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`)
        break
      case 'facebook':
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`)
        break
      case 'linkedin':
        window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`)
        break
      case 'copy':
        navigator.clipboard.writeText(url)
        break
    }
  }

  // Get related posts from the same category
  const relatedPosts = post && post.category 
    ? blogs.filter(blog => blog.category === post.category && blog.id !== post.id).slice(0, 5)
    : []

  // Get other recent posts for "You Might Have Missed"
  const recentPosts = blogs.filter(blog => blog.id !== post?.id).slice(0, 6)

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-800 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading blog post...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Error loading blog post</h1>
          <p className="text-red-600 mb-4">{error}</p>
          <Link href="/blog">
            <Button>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Blog
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  if (!post) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Blog post not found</h1>
          <p className="text-gray-600 mb-4">The blog post you're looking for doesn't exist.</p>
          <Link href="/blog">
            <Button>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Blog
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section with Full-Width Image */}
      <div className="relative h-[60vh] w-full">
        {post.images && post.images.length > 0 ? (
          <Image
            src={`${process.env.NEXT_PUBLIC_BACKEND_URL}${post.images[0].image.url}`}
            alt={post.name}
            fill
            className="object-cover"
            priority
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = "https://placehold.co/1200x600/e5f6e3/2d5016?text=Blog+Image";
            }}
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
            <svg className="w-24 h-24 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
        
        {/* Back Button */}
        <div className="absolute top-24 left-8 z-10">
          <Link href="/blog">
            <Button variant="outline" className="bg-white/10 backdrop-blur-sm border-white/20 text-white hover:bg-white/20">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Blog
            </Button>
          </Link>
        </div>

        {/* Hero Content */}
        <div className="absolute bottom-0 left-0 right-0 p-8 md:p-16">
          <div className="max-w-5xl mx-auto">
            <div className="flex gap-2 mb-4">
              {post.category && (
                <Badge variant="secondary" className="bg-green-800/20 backdrop-blur-sm text-white border-0">
                  {post.category}
                </Badge>
              )}
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-6 leading-tight">
              {post.name}
            </h1>
            {post.shortNote && (
              <p className="text-xl text-white/90 mb-8 max-w-3xl">
                {post.shortNote.length > 200 ? post.shortNote.substring(0, 200) + '...' : post.shortNote}
              </p>
            )}
            <div className="flex items-center gap-6 text-white/80">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4" />
                <span>{post.author || 'Domain Insights Team'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span>{new Date(post.createdAt).toLocaleDateString('en-US', { 
                  month: 'long', 
                  day: 'numeric', 
                  year: 'numeric' 
                })}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                <span>{post.readTime || '5 min read'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content with Sidebar */}
      <div className="max-w-7xl mx-auto px-8 py-16">
        <div className="flex gap-8">
          {/* Main Article Content */}
          <article className="flex-1 max-w-4xl">
            {/* Short Note */}
            {post.shortNote && (
              <div className="prose prose-lg max-w-none mb-16 p-6 bg-gray-50 rounded-lg">
                <p className="text-xl leading-relaxed text-gray-700 m-0">
                  {post.shortNote}
                </p>
              </div>
            )}

            {/* Additional Images */}
            {post.images && post.images.length > 1 && (
              <div className="mb-16 space-y-8">
                {post.images.slice(1).map((img, idx) => (
                  <div key={idx} className="relative h-[400px] w-full rounded-lg overflow-hidden">
                    <Image
                      src={`${process.env.NEXT_PUBLIC_BACKEND_URL}${img.image.url}`}
                      alt={img.image.alt || `Image ${idx + 2}`}
                      fill
                      className="object-cover"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "https://placehold.co/800x400/e5f6e3/2d5016?text=Blog+Image";
                      }}
                    />
                    {img.image.caption && (
                      <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white p-4">
                        <p className="text-sm">{img.image.caption}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Content Sections */}
            {post.sections && post.sections.length > 0 ? (
              <div className="prose prose-lg max-w-none">
                {post.sections.map((section, index) => (
                  <div key={index} className="mb-12">
                    {section.content && (
                      <RichTextRenderer content={[{content: section.content}]} />
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="prose prose-lg max-w-none">
                <p className="text-gray-600 text-center py-8">No content available for this blog post.</p>
              </div>
            )}
          </article>

          {/* Sidebar */}
          <aside className="w-96 space-y-6 sticky top-24 h-fit">
            {/* Share Section */}
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Share2 className="h-5 w-5 text-green-800" />
                  Share This Article
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handleShare('twitter')}
                    className="hover:bg-green-800 hover:text-white hover:border-green-800"
                  >
                    <Twitter className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handleShare('facebook')}
                    className="hover:bg-green-800 hover:text-white hover:border-green-800"
                  >
                    <Facebook className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handleShare('linkedin')}
                    className="hover:bg-green-800 hover:text-white hover:border-green-800"
                  >
                    <Linkedin className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handleShare('copy')}
                    className="hover:bg-green-800 hover:text-white hover:border-green-800"
                  >
                    <Link2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* About Company */}
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-lg">About DomainBean</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-4">
                  DomainBean is the premier platform for domain valuation and investment insights. 
                  We leverage cutting-edge AI technology to help investors make informed decisions 
                  in the digital asset marketplace.
                </p>
                <Link href="/about">
                  <Button variant="outline" className="w-full hover:bg-green-800 hover:text-white hover:border-green-800">
                    Learn More About Us
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Related Blogs */}
            {relatedPosts.length > 0 && (
              <Card>
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg">Related Articles</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                    {relatedPosts.map((relatedPost) => (
                      <Link
                        key={relatedPost.id}
                        href={`/blog/${relatedPost.id}`}
                        className="block group"
                      >
                        <div className="flex gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                          <div className="relative w-20 h-20 flex-shrink-0">
                            {relatedPost.images && relatedPost.images.length > 0 ? (
                              <Image
                                src={`${process.env.NEXT_PUBLIC_BACKEND_URL}${relatedPost.images[0].image.url}`}
                                alt={relatedPost.name}
                                fill
                                className="object-cover rounded"
                                onError={(e) => {
                                  e.target.onerror = null;
                                  e.target.src = "https://placehold.co/80x80/e5f6e3/2d5016?text=Blog";
                                }}
                              />
                            ) : (
                              <div className="w-full h-full bg-gray-200 rounded flex items-center justify-center">
                                <span className="text-xs text-gray-400">No Image</span>
                              </div>
                            )}
                          </div>
                          <div className="flex-1">
                            <h4 className="font-semibold text-sm mb-1 group-hover:text-green-800 transition-colors line-clamp-2">
                              {relatedPost.name}
                            </h4>
                            <div className="flex items-center gap-2 text-xs text-gray-500">
                              <span>{new Date(relatedPost.createdAt).toLocaleDateString('en-US', { 
                                month: 'short', 
                                day: 'numeric' 
                              })}</span>
                              <span>•</span>
                              <span>{relatedPost.readTime || '5 min read'}</span>
                            </div>
                          </div>
                          <ChevronRight className="h-4 w-4 text-gray-400 group-hover:text-green-800 transition-colors flex-shrink-0 mt-6" />
                        </div>
                        <Separator className="mt-4" />
                      </Link>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Newsletter Subscription */}
            <Card className="bg-green-50 border-green-200">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Mail className="h-5 w-5 text-green-800" />
                  Subscribe to Newsletter
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-4">
                  Get the latest domain insights and investment tips delivered to your inbox weekly.
                </p>
                <form onSubmit={(e) => {
                  e.preventDefault()
                  console.log('Subscribe:', email)
                  setEmail('')
                }} className="space-y-3">
                  <Input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="bg-white"
                    required
                  />
                  <Button type="submit" className="w-full bg-green-800 hover:bg-green-900">
                    Subscribe Now
                  </Button>
                </form>
              </CardContent>
            </Card>
          </aside>
        </div>
      </div>

      {/* You Might Have Missed Section */}
      {recentPosts.length > 0 && (
        <section className="bg-gray-50 py-16">
          <div className="max-w-7xl mx-auto px-8">
            <h2 className="text-3xl font-bold mb-8 text-gray-900">You Might Have Missed</h2>
            
            {/* Horizontal Scrollable Container */}
            <div className="relative">
              <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-hide" style={{ scrollBehavior: 'smooth' }}>
                {recentPosts.map((recentPost) => (
                  <Link
                    key={recentPost.id}
                    href={`/blog/${recentPost.id}`}
                    className="flex-shrink-0 w-80 group"
                  >
                    <article className="bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-lg transition-shadow h-full">
                      <div className="relative h-48 w-full">
                        {recentPost.images && recentPost.images.length > 0 ? (
                          <Image
                            src={`${process.env.NEXT_PUBLIC_BACKEND_URL}${recentPost.images[0].image.url}`}
                            alt={recentPost.name}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-300"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = "https://placehold.co/320x192/e5f6e3/2d5016?text=Blog+Image";
                            }}
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                            <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                          </div>
                        )}
                        {recentPost.category && (
                          <Badge className="absolute top-4 left-4 bg-green-800 text-white">
                            {recentPost.category}
                          </Badge>
                        )}
                      </div>
                      <div className="p-6">
                        <h3 className="text-xl font-semibold mb-2 group-hover:text-green-800 transition-colors line-clamp-2">
                          {recentPost.name}
                        </h3>
                        <p className="text-gray-600 mb-4 line-clamp-2">
                          {recentPost.shortNote && recentPost.shortNote.length > 100 
                            ? recentPost.shortNote.substring(0, 100) + '...'
                            : recentPost.shortNote || 'Discover valuable insights in this blog post.'
                          }
                        </p>
                        <div className="flex items-center justify-between text-sm text-gray-500">
                          <span>{new Date(recentPost.createdAt).toLocaleDateString('en-US', { 
                            month: 'short', 
                            day: 'numeric',
                            year: 'numeric'
                          })}</span>
                          <span>{recentPost.readTime || '5 min read'}</span>
                        </div>
                      </div>
                    </article>
                  </Link>
                ))}
              </div>
              
              {/* Scroll Indicators */}
              <div className="absolute right-0 top-0 bottom-4 w-20 bg-gradient-to-l from-gray-50 to-transparent pointer-events-none" />
              <div className="absolute left-0 top-0 bottom-4 w-20 bg-gradient-to-r from-gray-50 to-transparent pointer-events-none" />
            </div>
            
            {/* View All Button */}
            <div className="text-center mt-8">
              <Link href="/blog">
                <Button variant="outline" className="hover:bg-green-800 hover:text-white hover:border-green-800">
                  View All Blog Posts
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}