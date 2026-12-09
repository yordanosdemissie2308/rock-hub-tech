import type { Metadata } from 'next'
import { PageIntro } from '@/components/CompanySite'
import { BlogExplorer } from '@/components/BlogComponents'
import { getBlogCategories, getBlogPosts } from '@/lib/blog'

export const metadata: Metadata = { title: 'Blog', description: 'Read Rock Hub Technology perspectives on software, digital products, and technology in Ethiopia.' }

export default async function BlogPage() {
  const [result, categories] = await Promise.all([getBlogPosts('blog'), getBlogCategories()])
  return <main><PageIntro kicker="Rock Hub Technology · Blog" title="Ideas move forward when we share them." description="Perspectives on software engineering, digital products, and the opportunities created through cooperation."/><BlogExplorer posts={result.docs} totalDocs={result.totalDocs} categories={categories} available={result.available} destination="blog"/></main>
}
