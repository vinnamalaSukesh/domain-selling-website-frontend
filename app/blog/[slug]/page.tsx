import BlogDetailPage from '@/components/blog-detail-page'

export default async function BlogPost({ 
  params 
}: { 
  params: Promise<{ slug: string }> 
}) {
  const resolvedParams = await params
  
  return <BlogDetailPage slug={resolvedParams.slug} />
}