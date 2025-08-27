'use client';

import { Typography, Spin, Card, Tag, Divider, Avatar } from 'antd';
import { ArrowLeftOutlined, CalendarOutlined, ClockCircleOutlined, UserOutlined, ShareAltOutlined, LinkedinFilled, TwitterOutlined, MailOutlined, LinkOutlined } from '@ant-design/icons';
import { useBlogStore } from '@/store/store';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useMemo, useState } from 'react';
import RichTextRenderer from '@/app/components/RichTextRenderer';

const { Title, Text, Paragraph } = Typography;

// Component to render content with images distributed on mobile
function RichTextRendererWithImages({ content, images }) {
  if (!content || !Array.isArray(content) || !images || images.length === 0) {
    return <RichTextRenderer content={content} />;
  }

  // Calculate distribution points for images
  const totalBlocks = content.length;
  const imageCount = images.length;
  const interval = Math.floor(totalBlocks / (imageCount + 1));
  
  // Create a new content array with images inserted
  const contentWithImages = [];
  let imageIndex = 0;
  
  content.forEach((block, blockIndex) => {
    // Add the content block
    contentWithImages.push(block);
    
    // Check if we should insert an image after this block
    if (imageIndex < images.length && (blockIndex + 1) % interval === 0 && blockIndex !== content.length - 1) {
      // Create an image block
      const imageBlock = {
        type: 'mobileImage',
        image: images[imageIndex],
        index: imageIndex
      };
      contentWithImages.push(imageBlock);
      imageIndex++;
    }
  });
  
  // Add remaining images at the end if any
  while (imageIndex < images.length) {
    const imageBlock = {
      type: 'mobileImage',
      image: images[imageIndex],
      index: imageIndex
    };
    contentWithImages.push(imageBlock);
    imageIndex++;
  }

  return (
    <div>
      {contentWithImages.map((block, idx) => {
        if (block.type === 'mobileImage') {
          return (
            <div key={`mobile-img-${idx}`} className="my-8 -mx-4">
              <div className="relative aspect-[4/3] bg-gray-100">
                <Image
                  src={`${process.env.NEXT_PUBLIC_BACKEND_URL}${block.image.image.url}`}
                  alt={block.image.image.alt || `Image ${block.index + 1}`}
                  fill
                  className="object-cover"
                  onError={(e) => { 
                    e.target.style.display = 'none';
                    e.target.parentElement.innerHTML = '<div class="flex items-center justify-center h-full text-gray-400">Image not available</div>';
                  }}
                />
              </div>
              {block.image.image.caption && (
                <p className="text-sm text-gray-600 mt-2 text-center italic px-4">
                  {block.image.image.caption}
                </p>
              )}
            </div>
          );
        } else {
          // Render content block normally
          return <RichTextRenderer key={`content-${idx}`} content={[block]} />;
        }
      })}
    </div>
  );
}

export default function BlogPost() {
  const params = useParams();
  const paramId = Array.isArray(params.id) ? params.id[0] : params.id;

  const { blogs, loading: storeLoading, error: storeError, fetchBlogs } = useBlogStore();
  const [displayBlog, setDisplayBlog] = useState(null);
  const [displayedBlogsList, setDisplayedBlogsList] = useState([]);
  const [localLoading, setLocalLoading] = useState(true);
  const [localError, setLocalError] = useState(null);
  const [isCategoryView, setIsCategoryView] = useState(false);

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
      } else {
        setLocalError(`No blog posts found for category: "${categoryName}".`);
      }
      setLocalLoading(false);
    }
  }, [paramId, blogs, storeLoading, storeError]);

  // Get related blogs from the same category
  const relatedBlogs = useMemo(() => {
    if (!displayBlog || !displayBlog.category) return [];
    return blogs
      .filter(blog => blog.category === displayBlog.category && blog.id !== displayBlog.id)
      .slice(0, 3);
  }, [blogs, displayBlog]);

  // Render loading state
  if (localLoading) {
    return (
      <div className="flex flex-col justify-center items-center min-h-screen bg-white">
        <Spin size="large" />
      </div>
    );
  }

  // Render error state
  if (localError) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-white p-4">
        <div className="text-red-600 text-center">
          <h3 className="text-lg font-semibold mb-2">Error Loading Content</h3>
          <p className="text-sm">{localError}</p>
          <Link href="/blogs">
            <button className="mt-4 text-blue-600 hover:underline">Back to Blogs</button>
          </Link>
        </div>
      </div>
    );
  }

  // Category View
  if (isCategoryView) {
    return (
      <div className="min-h-screen bg-white">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <Link href="/blogs">
            <button className="text-gray-600 hover:text-gray-900 mb-8 flex items-center gap-2 text-sm font-medium">
              <ArrowLeftOutlined /> Back to all posts
            </button>
          </Link>
          
          <h1 className="text-4xl font-bold text-gray-900 mb-12">
            Category: {decodeURIComponent(paramId)}
          </h1>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {displayedBlogsList.map((blogItem) => (
              <Link href={`/blogs/${blogItem.id}`} key={blogItem.id}>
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

  // Single Blog Post View
  return (
    <div className="min-h-screen bg-white">
      {displayBlog && (
        <>
          {/* Hero Section */}
          <div className="bg-gradient-to-b from-gray-50 to-white">
            <div className="max-w-7xl mx-auto px-4 pt-12 pb-8">
              {/* Breadcrumb */}
              <nav className="flex items-center gap-2 text-sm text-gray-600 mb-8">
                <Link href="/" className="hover:text-gray-900">Home</Link>
                <span>/</span>
                <Link href="/blogs" className="hover:text-gray-900">Blog</Link>
                {displayBlog.category && (
                  <>
                    <span>/</span>
                    <Link href={`/blogs/${encodeURIComponent(displayBlog.category.toLowerCase())}`} className="hover:text-gray-900">
                      {displayBlog.category}
                    </Link>
                  </>
                )}
              </nav>

              {/* Title, Meta and Image Layout */}
              <div className="lg:flex lg:gap-12 lg:items-center">
                {/* Left Side - Title and Meta */}
                <div className="lg:flex-1">
                  <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 leading-tight">
                    {displayBlog.name}
                  </h1>
                  
                  {/* Short Note */}
                  {displayBlog.shortNote && (
                    <p className="text-sm text-gray-600 mb-6 leading-relaxed">
                      {displayBlog.shortNote}
                    </p>
                  )}
                  
                  <div className="flex flex-wrap items-center gap-6 text-sm text-gray-600 mb-8">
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

                  <div className="flex items-center gap-4">
                    <span className="text-sm text-gray-600">Share:</span>
                    <button className="text-gray-600 hover:text-blue-600 transition-colors">
                      <LinkedinFilled className="text-xl" />
                    </button>
                    <button className="text-gray-600 hover:text-blue-400 transition-colors">
                      <TwitterOutlined className="text-xl" />
                    </button>
                    <button className="text-gray-600 hover:text-gray-900 transition-colors">
                      <MailOutlined className="text-xl" />
                    </button>
                    <button className="text-gray-600 hover:text-gray-900 transition-colors">
                      <LinkOutlined className="text-xl" />
                    </button>
                  </div>
                </div>

                {/* Right Side - Main Image (Desktop) */}
                {displayBlog.images?.length > 0 && (
                  <div className="hidden lg:block lg:w-[500px]">
                    <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-gray-100 shadow-xl">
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
              </div>

              {/* Mobile Image - Below title on mobile */}
              {displayBlog.images?.length > 0 && (
                <div className="lg:hidden mt-8 -mx-4">
                  <div className="relative aspect-[16/9] bg-gray-100">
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
            </div>
          </div>

          {/* Main Content */}
          <div className="max-w-7xl mx-auto px-4 py-8">
            {/* Render sections based on new structure or fallback to old */}
            {displayBlog.sections && displayBlog.sections.length > 0 ? (
              // New sections-based layout
              <div className="space-y-16">
                {displayBlog.sections.map((section, idx) => (
                  <div key={idx} className="section">
                    {section.image ? (
                      // Layout with image on left and content on right
                      <div>
                        {/* Section Heading (if exists) */}
                        {section.heading && (
                          <h2 className="text-2xl md:text-3xl font-semibold text-gray-900 mb-8 text-center lg:text-left">
                            {section.heading}
                          </h2>
                        )}
                        
                        <div className="lg:flex lg:gap-8">
                          {/* Left Image - Sticky on Desktop */}
                          <div className="lg:w-1/4 mb-8 lg:mb-0">
                            <div className="lg:sticky lg:top-24">
                              <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-gray-100 shadow-lg">
                                <Image
                                  src={`${process.env.NEXT_PUBLIC_BACKEND_URL}${section.image.url}`}
                                  alt={section.image.alt || section.heading || `Section ${idx + 1} image`}
                                  fill
                                  className="object-cover"
                                  onError={(e) => { 
                                    e.target.style.display = 'none';
                                    e.target.parentElement.innerHTML = '<div class="flex items-center justify-center h-full text-gray-400">Image not available</div>';
                                  }}
                                />
                              </div>
                              {section.image.caption && (
                                <p className="text-sm text-gray-600 mt-3 text-center italic">
                                  {section.image.caption}
                                </p>
                              )}
                            </div>
                          </div>

                          {/* Right Content */}
                          <div className="lg:w-2/3">
                            {section.content && (
                              <div className="prose prose-lg max-w-none">
                                <RichTextRenderer content={[{content: section.content}]} />
                              </div>
                            )}
                          </div>
                          
                          {/* Empty space */}
                          <div className="hidden lg:block lg:w-1/12"></div>
                        </div>
                      </div>
                    ) : (
                      // Full-width layout without image
                      <div className="max-w-4xl mx-auto">
                        {/* Section Heading (if exists) */}
                        {section.heading && (
                          <h2 className="text-2xl md:text-3xl font-semibold text-gray-900 mb-6 text-center">
                            {section.heading}
                          </h2>
                        )}
                        
                        {/* Full-width Content */}
                        {section.content && (
                          <div className="prose prose-lg max-w-none">
                            <RichTextRenderer content={[{content: section.content}]} />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              // Fallback to old structure
              displayBlog.description ? (
                <div className="prose prose-lg max-w-none">
                  <RichTextRenderer content={displayBlog.description} />
                </div>
              ) : (
                <p className="text-gray-600 text-center">No content available.</p>
              )
            )}

            {/* Author Bio (if available) */}
            <div className="mt-12 p-6 bg-gray-50 rounded-lg">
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

            {/* Related Articles */}
            {relatedBlogs.length > 0 && (
              <div className="mt-16 mb-8">
                <Divider />
                <h2 className="text-2xl font-bold text-gray-900 mb-8">Related Articles</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {relatedBlogs.map((blog) => (
                    <Link href={`/blogs/${blog.id}`} key={blog.id}>
                      <Card 
                        hoverable
                        className="h-full border-0 shadow-sm hover:shadow-lg transition-all duration-300"
                      >
                        {blog.images && blog.images.length > 0 ? (
                          <div className="relative h-40 -mx-6 -mt-6 mb-4">
                            <img
                              src={`${process.env.NEXT_PUBLIC_BACKEND_URL}${blog.images[0].image.url}`}
                              alt={blog.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ) : (
                          <div className="h-40 -mx-6 -mt-6 mb-4 bg-gray-100 flex items-center justify-center">
                            <div className="text-gray-400">No Image</div>
                          </div>
                        )}
                        <h3 className="font-semibold text-gray-900 line-clamp-2 mb-2">{blog.name}</h3>
                        <p className="text-sm text-gray-500">
                          {new Date(blog.createdAt).toLocaleDateString('en-US', { 
                            month: 'short', 
                            day: 'numeric' 
                          })}
                        </p>
                      </Card>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Newsletter CTA */}
            <div className="mt-16 p-8 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg text-center">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Stay Updated</h3>
              <p className="text-gray-600 mb-6">Get the latest domain insights and tips delivered to your inbox</p>
              <button className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors">
                Subscribe to Newsletter
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}