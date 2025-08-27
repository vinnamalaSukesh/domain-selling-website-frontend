'use client';

import { Typography, Spin, Card, Tag, Divider, Avatar, Menu } from 'antd';
import { ArrowLeftOutlined, CalendarOutlined, ClockCircleOutlined, UserOutlined, ShareAltOutlined, LinkedinFilled, TwitterOutlined, MailOutlined, LinkOutlined, BookOutlined, FacebookFilled, InstagramOutlined, YoutubeFilled, GlobalOutlined, ShopOutlined, TeamOutlined, RocketOutlined } from '@ant-design/icons';
import { useBlogStore } from '@/store/store';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useMemo, useState } from 'react';
import RichTextRenderer from '@/app/components/RichTextRenderer';

export default function BlogPost() {
  const params = useParams();
  const router = useRouter();
  const paramId = Array.isArray(params.id) ? params.id[0] : params.id;

  const { blogs, loading: storeLoading, error: storeError, fetchBlogs } = useBlogStore();
  const [displayBlog, setDisplayBlog] = useState(null);
  const [displayedBlogsList, setDisplayedBlogsList] = useState([]);
  const [localLoading, setLocalLoading] = useState(true);
  const [localError, setLocalError] = useState(null);
  const [isCategoryView, setIsCategoryView] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Get all unique categories
  const categories = useMemo(() => {
    const cats = ['all', ...new Set(blogs.filter(b => b.category).map(b => b.category))];
    return cats;
  }, [blogs]);

  // Get blogs by category
  const blogsByCategory = useMemo(() => {
    if (selectedCategory === 'all') return blogs;
    return blogs.filter(blog => blog.category === selectedCategory);
  }, [blogs, selectedCategory]);

  // Effect to trigger initial fetch of all blogs if not already loaded
  useEffect(() => {
    if (blogs.length === 0 && !storeLoading && !storeError) {
      fetchBlogs();
    }
  }, [blogs.length, storeLoading, storeError, fetchBlogs]);

  // Effect to process the URL parameter (ID or Category) and set display content
  useEffect(() => {
    setLocalLoading(true);
    setLocalError(null);
    setDisplayBlog(null);
    setDisplayedBlogsList([]);
    setIsCategoryView(false);

    if (!paramId) {
      setLocalError('No blog ID or category provided in URL.');
      setLocalLoading(false);
      return;
    }

    // Wait for the global store to finish loading or encounter an error
    if (storeLoading) {
      return;
    }

    if (storeError) {
      setLocalError(storeError);
      setLocalLoading(false);
      return;
    }

    // Try to parse as an integer ID first
    const parsedId = parseInt(paramId, 10);

    if (!isNaN(parsedId)) {
      // If it's a number, try to find a single blog post by ID
      const foundBlog = blogs.find(b => b.id === parsedId);
      if (foundBlog) {
        setDisplayBlog(foundBlog);
        setIsCategoryView(false);
        setSelectedCategory(foundBlog.category || 'all');
      } else {
        setLocalError(`Blog post with ID "${paramId}" not found.`);
      }
      setLocalLoading(false);
    } else {
      // If not a number, treat as a category name
      const categoryName = decodeURIComponent(paramId);
      const filtered = blogs.filter(b => b.category?.toLowerCase() === categoryName.toLowerCase());

      if (filtered.length > 0) {
        setDisplayedBlogsList(filtered);
        setIsCategoryView(true);
        setSelectedCategory(categoryName);
      } else {
        setLocalError(`No blog posts found for category: "${categoryName}".`);
      }
      setLocalLoading(false);
    }
  }, [paramId, blogs, storeLoading, storeError]);

  // Navigate to a blog
  const navigateToBlog = (blogId) => {
    router.push(`/blogsD2/${blogId}`);
  };

  // Navigate to category
  const navigateToCategory = (category) => {
    if (category === 'all') {
      router.push('/blogsD2');
    } else {
      router.push(`/blogsD2/${encodeURIComponent(category.toLowerCase())}`);
    }
  };

  // Render loading state
  if (localLoading) {
    return (
      <div className="flex flex-col justify-center items-center min-h-screen bg-gray-50">
        <Spin size="large" />
      </div>
    );
  }

  // Render error state
  if (localError) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50 p-4">
        <div className="text-red-600 text-center">
          <h3 className="text-lg font-semibold mb-2">Error Loading Content</h3>
          <p className="text-sm">{localError}</p>
          <Link href="/blogsD2">
            <button className="mt-4 text-blue-600 hover:underline">Back to Blogs</button>
          </Link>
        </div>
      </div>
    );
  }

  // Category View
  if (isCategoryView) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <Link href="/blogsD2">
            <button className="text-gray-600 hover:text-gray-900 mb-8 flex items-center gap-2 text-sm font-medium">
              <ArrowLeftOutlined /> Back to all posts
            </button>
          </Link>
          
          <h1 className="text-4xl font-bold text-gray-900 mb-12">
            Category: {decodeURIComponent(paramId)}
          </h1>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {displayedBlogsList.map((blogItem) => (
              <Link href={`/blogsD2/${blogItem.id}`} key={blogItem.id}>
                <Card 
                  hoverable
                  className="h-full border-0 shadow-sm hover:shadow-lg transition-all duration-300"
                  cover={
                    blogItem.images && blogItem.images.length > 0 ? (
                      <div className="relative h-48 overflow-hidden">
                        <img
                          src={`${process.env.NEXT_PUBLIC_BACKEND_URL}${blogItem.images[0].image.url}`}
                          alt={blogItem.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="h-48 bg-gray-100 flex items-center justify-center">
                        <div className="text-gray-400">No Image</div>
                      </div>
                    )
                  }
                >
                  <div className="space-y-2">
                    <Tag color="blue">{blogItem.category}</Tag>
                    <h3 className="text-xl font-semibold text-gray-900 line-clamp-2">{blogItem.name}</h3>
                    <p className="text-sm text-gray-500">
                      {new Date(blogItem.createdAt).toLocaleDateString('en-US', { 
                        month: 'long', 
                        day: 'numeric', 
                        year: 'numeric' 
                      })}
                    </p>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 mt-5">
      {displayBlog && (
        <div className="max-w-7xl mx-auto">
          <div className="flex gap-8 px-4 py-8">
            {/* Main Content */}
            <main className="flex-1 bg-white rounded-lg shadow-sm">
              <article className="px-8 py-12">
                {/* Breadcrumb */}
                <nav className="flex items-center gap-2 text-sm text-gray-600 mb-8">
                  <Link href="/" className="hover:text-gray-900">Home</Link>
                  <span>/</span>
                  <Link href="/blogsD2" className="hover:text-gray-900">Blog</Link>
                  {displayBlog.category && (
                    <>
                      <span>/</span>
                      <Link 
                        href={`/blogsD2/${encodeURIComponent(displayBlog.category.toLowerCase())}`} 
                        className="hover:text-gray-900"
                      >
                        {displayBlog.category}
                      </Link>
                    </>
                  )}
                </nav>

                {/* Article Header - Stacked Layout */}
                <header className="mb-12">
                  <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-6 leading-tight text-center">
                    {displayBlog.name}
                  </h1>
                  
                  {/* Meta Information */}
                  <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-gray-600 mb-8">
                    <div className="flex items-center gap-2">
                      <Avatar icon={<UserOutlined />} className="bg-gray-200" />
                      <span className="font-medium">{displayBlog.author || 'Domain Insights Team'}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <CalendarOutlined />
                      <span>{new Date(displayBlog.createdAt).toLocaleDateString('en-US', { 
                        month: 'long', 
                        day: 'numeric', 
                        year: 'numeric' 
                      })}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <ClockCircleOutlined />
                      <span>{displayBlog.readTime || '5 min read'}</span>
                    </div>
                  </div>

                  {/* Main Image - Full Width */}
                  {displayBlog.images?.length > 0 && (
                    <div className="mb-8 -mx-8">
                      <div className="relative aspect-video bg-gray-100">
                        <Image
                          src={`${process.env.NEXT_PUBLIC_BACKEND_URL}${displayBlog.images[0].image.url}`}
                          alt={displayBlog.images[0].image.alt || displayBlog.name}
                          fill
                          className="object-cover"
                          priority
                          onError={(e) => { 
                            e.target.style.display = 'none';
                            e.target.parentElement.innerHTML = '<div class="flex items-center justify-center h-full text-gray-400">Image not available</div>';
                          }}
                        />
                      </div>
                    </div>
                  )}
                </header>

                {/* Short Note - Moved below heading */}
                {displayBlog.shortNote && (
                  <div className="mb-12 p-6 bg-gray-50 rounded-lg">
                    <p className="text-lg text-gray-700 leading-relaxed">
                      {displayBlog.shortNote}
                    </p>
                  </div>
                )}

                <div className="prose prose-lg max-w-none">
                  {displayBlog.images?.length > 1 && (
                    <div className="mb-12 space-y-8">
                      {displayBlog.images.slice(1).map((img, idx) => (
                        <figure key={idx} className="my-8">
                          <div className="relative aspect-video rounded-lg overflow-hidden bg-gray-100">
                            <Image
                              src={`${process.env.NEXT_PUBLIC_BACKEND_URL}${img.image.url}`}
                              alt={img.image.alt || `Image ${idx + 2}`}
                              fill
                              className="object-cover"
                              onError={(e) => { 
                                e.target.style.display = 'none';
                                e.target.parentElement.innerHTML = '<div class="flex items-center justify-center h-full text-gray-400">Image not available</div>';
                              }}
                            />
                          </div>
                          {img.image.caption && (
                            <figcaption className="text-sm text-gray-600 mt-2 text-center italic">
                              {img.image.caption}
                            </figcaption>
                          )}
                        </figure>
                      ))}
                    </div>
                  )}

                  {/* Display sections content */}
                  {displayBlog.sections && displayBlog.sections.length > 0 ? (
                    <div className="space-y-8">
                      {displayBlog.sections.map((section, idx) => (
                        <div key={idx}>
                          {section.content && (
                            <RichTextRenderer content={[{content: section.content}]} />
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-600 text-center">No content available.</p>
                  )}
                </div>

                {/* Author Bio */}
                <div className="mt-16 p-6 bg-gray-50 rounded-lg">
                  <div className="flex items-start gap-4">
                    <Avatar size={64} icon={<UserOutlined />} className="bg-gray-300" />
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">
                        {displayBlog.author || 'Domain Insights Team'}
                      </h3>
                      <p className="text-sm text-gray-600">
                        Expert in domain investing and digital entrepreneurship. Sharing insights and strategies for success in the domain industry.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Newsletter CTA */}
                <div className="mt-16 p-8 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg text-center">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Stay Updated</h3>
                  <p className="text-gray-600 mb-6">Get the latest domain insights and tips delivered to your inbox</p>
                  <button className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors">
                    Subscribe to Newsletter
                  </button>
                </div>

                {/* Don't Miss Section */}
                {displayBlog.category && (
                  <div className="mt-16">
                    <h2 className="text-2xl font-bold text-gray-900 mb-8">Don't Miss</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {blogs
                        .filter(blog => blog.category === displayBlog.category && blog.id !== displayBlog.id)
                        .slice(0, 6)
                        .map((blog) => (
                          <Card
                            key={blog.id}
                            hoverable
                            className="h-full border-0 shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer"
                            onClick={() => navigateToBlog(blog.id)}
                            cover={
                              blog.images && blog.images.length > 0 ? (
                                <div className="relative h-48 overflow-hidden">
                                  <img
                                    src={`${process.env.NEXT_PUBLIC_BACKEND_URL}${blog.images[0].image.url}`}
                                    alt={blog.name}
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                      e.target.onerror = null;
                                      e.target.src = "https://placehold.co/600x400/e2e8f0/475569?text=Blog+Image";
                                    }}
                                  />
                                </div>
                              ) : (
                                <div className="h-48 bg-gray-100 flex items-center justify-center">
                                  <div className="text-gray-400">No Image</div>
                                </div>
                              )
                            }
                          >
                            <div className="space-y-3">
                              <Tag color="blue">{blog.category}</Tag>
                              <h3 className="text-lg font-semibold text-gray-900 line-clamp-2">
                                {blog.name}
                              </h3>
                              {blog.shortNote && (
                                <p className="text-sm text-gray-600 line-clamp-2">
                                  {blog.shortNote}
                                </p>
                              )}
                              <div className="flex items-center justify-between pt-2">
                                <span className="text-sm text-gray-500">
                                  {new Date(blog.createdAt).toLocaleDateString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                    year: 'numeric'
                                  })}
                                </span>
                                <span className="text-sm text-blue-600 font-medium">
                                  Read More →
                                </span>
                              </div>
                            </div>
                          </Card>
                        ))}
                    </div>
                    {blogs.filter(blog => blog.category === displayBlog.category && blog.id !== displayBlog.id).length === 0 && (
                      <p className="text-gray-500 text-center py-8">No other posts in this category yet.</p>
                    )}
                  </div>
                )}
              </article>
            </main>

            {/* Sidebar - Fixed 300px width - Hidden on mobile */}
            <aside className="hidden lg:block w-[300px]">
              <div className="bg-white rounded-lg shadow-sm sticky top-8 max-h-[calc(100vh-4rem)] overflow-y-auto scrollbar-hide">
                <style jsx>{`
                  .scrollbar-hide {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                  }
                  .scrollbar-hide::-webkit-scrollbar {
                    display: none;
                  }
                `}</style>
                <div className="space-y-6">
                {/* Social Icons Section */}
                <div className="p-6 border-b">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Follow Us</h3>
                  <div className="flex gap-3">
                    <button className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700 transition-colors">
                      <FacebookFilled className="text-lg" />
                    </button>
                    <button className="w-10 h-10 rounded-full bg-blue-400 text-white flex items-center justify-center hover:bg-blue-500 transition-colors">
                      <TwitterOutlined className="text-lg" />
                    </button>
                    <button className="w-10 h-10 rounded-full bg-blue-700 text-white flex items-center justify-center hover:bg-blue-800 transition-colors">
                      <LinkedinFilled className="text-lg" />
                    </button>
                    <button className="w-10 h-10 rounded-full bg-pink-600 text-white flex items-center justify-center hover:bg-pink-700 transition-colors">
                      <InstagramOutlined className="text-lg" />
                    </button>
                    <button className="w-10 h-10 rounded-full bg-red-600 text-white flex items-center justify-center hover:bg-red-700 transition-colors">
                      <YoutubeFilled className="text-lg" />
                    </button>
                  </div>
                </div>

                {/* Company Info Section */}
                <div className="px-6 pb-6 border-b">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">About Poshmark</h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex items-start gap-3">
                      <ShopOutlined className="text-gray-500 mt-0.5" />
                      <div>
                        <div className="font-medium text-gray-900">Industry</div>
                        <div className="text-gray-600">Retail</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <TeamOutlined className="text-gray-500 mt-0.5" />
                      <div>
                        <div className="font-medium text-gray-900">Company size</div>
                        <div className="text-gray-600">Enterprise</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <RocketOutlined className="text-gray-500 mt-0.5" />
                      <div>
                        <div className="font-medium text-gray-900">Pain point</div>
                        <div className="text-gray-600">Time wasted on manual processes</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <GlobalOutlined className="text-gray-500 mt-0.5" />
                      <div>
                        <div className="font-medium text-gray-900">Ramp products</div>
                        <div className="text-gray-600">Corporate Cards, Expense Management, Global, Multi-Entity, Reimbursements</div>
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mt-4 leading-relaxed">
                    Poshmark is a leading fashion resale marketplace designed to make online selling fun, social, and easy. Founded in 2011, Poshmark has over 130 million users across the US and Canada.
                  </p>
                </div>

                {/* Categories Section */}
                <div className="px-6 pb-6 border-b">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <BookOutlined /> Categories
                  </h3>
                  <Menu
                    mode="vertical"
                    selectedKeys={[selectedCategory]}
                    className="border-0"
                  >
                    {categories.map(cat => (
                      <Menu.Item 
                        key={cat}
                        onClick={() => navigateToCategory(cat)}
                        className="!pl-0"
                      >
                        <span className="capitalize">
                          {cat === 'all' ? 'All Posts' : cat} 
                          <span className="text-gray-500 ml-2">
                            ({cat === 'all' ? blogs.length : blogs.filter(b => b.category === cat).length})
                          </span>
                        </span>
                      </Menu.Item>
                    ))}
                  </Menu>
                </div>

                {/* Recent Posts */}
                <div className="px-6 pb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Posts</h3>
                  <div className="space-y-3">
                    {blogsByCategory.slice(0, 5).map((blog) => (
                      <div 
                        key={blog.id}
                        onClick={() => navigateToBlog(blog.id)}
                        className={`cursor-pointer p-3 rounded-lg transition-all ${
                          blog.id === displayBlog.id 
                            ? 'bg-blue-50 border-l-4 border-blue-500' 
                            : 'hover:bg-gray-50'
                        }`}
                      >
                        <h4 className="font-medium text-gray-900 line-clamp-2 text-sm mb-1">
                          {blog.name}
                        </h4>
                        <p className="text-xs text-gray-500">
                          {new Date(blog.createdAt).toLocaleDateString('en-US', { 
                            month: 'short', 
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      )}
    </div>
  );
}