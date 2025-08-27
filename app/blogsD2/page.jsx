'use client'; 

import React, { useEffect, useState } from 'react';
import { useBlogStore } from '@/store/store'; 
import Link from 'next/link';
import { CalendarOutlined, ClockCircleOutlined, ArrowRightOutlined, TagOutlined, BookOutlined } from '@ant-design/icons';
import { Spin, Card, Button, Badge, Menu, Divider, Tag } from 'antd';

function BlogListingPage() {
  const { fetchBlogs, blogs, loading, error } = useBlogStore();
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {fetchBlogs();}, [fetchBlogs]);

  // Get unique categories
  const categories = ['all', ...new Set(blogs.filter(b => b.category).map(b => b.category))];

  // Get blogs by category
  const filteredBlogs = selectedCategory === 'all' 
    ? blogs 
    : blogs.filter(blog => blog.category === selectedCategory);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50">
        <Spin size="large" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50">
        <div className="text-red-600">Error loading blogs: {error}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 mt-10">
      <div className="flex">
        {/* Sidebar - Fixed 300px width - Hidden on mobile */}
        <aside className="hidden lg:block w-[300px] bg-white border-r border-gray-200 min-h-screen">
          <div className="sticky top-0 p-6 max-h-screen overflow-y-auto">
            {/* Blog Title */}
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Domain Insights</h2>
              <p className="text-sm text-gray-600">Expert tips for domain investors</p>
            </div>

            <Divider />

            {/* Categories Section */}
            <div className="mb-8">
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
                    onClick={() => setSelectedCategory(cat)}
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

            <Divider />

            {/* Recent Posts */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Posts</h3>
              <div className="space-y-4">
                {blogs.slice(0, 5).map((blog) => (
                  <Link href={`/blogsD2/${blog.id}`} key={blog.id}>
                    <div className="cursor-pointer p-3 rounded-lg transition-all hover:bg-gray-50">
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
                  </Link>
                ))}
              </div>
            </div>

            {/* Newsletter CTA */}
            <div className="mt-8 p-4 bg-blue-50 rounded-lg">
              <h4 className="font-semibold text-gray-900 mb-2">Stay Updated</h4>
              <p className="text-xs text-gray-600 mb-3">Get domain insights delivered to your inbox</p>
              <button className="w-full px-3 py-2 bg-blue-600 text-white text-sm font-medium rounded hover:bg-blue-700 transition-colors">
                Subscribe
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 px-6 py-12">
          <div className="max-w-6xl mx-auto">
            {/* Page Header */}
            <div className="text-center mb-12">
              <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
                {selectedCategory === 'all' ? 'All Blog Posts' : `${selectedCategory} Articles`}
              </h1>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                {selectedCategory === 'all' 
                  ? 'Expert insights, industry trends, and valuable tips for domain investors'
                  : `Explore our latest articles about ${selectedCategory.toLowerCase()}`
                }
              </p>
            </div>

            {/* Blog Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredBlogs.map((post) => (
                <Link href={`/blogsD2/${post.id}`} key={post.id}>
                  <Card 
                    hoverable
                    className="h-full border-0 shadow-sm hover:shadow-lg transition-all duration-300"
                    cover={
                      post.images && post.images.length > 0 ? (
                        <div className="relative h-48 overflow-hidden">
                          <img
                            src={`${process.env.NEXT_PUBLIC_BACKEND_URL}${post.images[0].image.url}`}
                            alt={post.name}
                            className="w-full h-full object-cover"
                            onError={(e) => { 
                              e.target.onerror = null; 
                              e.target.src="https://placehold.co/600x400/e2e8f0/475569?text=Blog+Image"; 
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
                      {post.category && (
                        <Tag color="blue">{post.category}</Tag>
                      )}
                      <h3 className="text-xl font-semibold text-gray-900 line-clamp-2">{post.name}</h3>
                      {post.shortNote && (
                        <p className="text-sm text-gray-600 line-clamp-3">
                          {post.shortNote}
                        </p>
                      )}
                      <div className="flex items-center justify-between pt-2">
                        <span className="text-sm text-gray-500">
                          {new Date(post.createdAt).toLocaleDateString('en-US', { 
                            month: 'short', 
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </span>
                        <span className="text-sm text-gray-500">
                          {post.readTime || '5 min read'}
                        </span>
                      </div>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>

            {/* Empty State */}
            {filteredBlogs.length === 0 && (
              <div className="text-center py-12">
                <div className="text-gray-400 mb-4">
                  <svg className="w-24 h-24 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No posts found</h3>
                <p className="text-gray-600">
                  {selectedCategory === 'all' 
                    ? 'There are no blog posts yet.' 
                    : `No posts found in the ${selectedCategory} category.`
                  }
                </p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default BlogListingPage;