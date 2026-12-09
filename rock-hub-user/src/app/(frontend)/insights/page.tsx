import type { Metadata } from 'next'
import { PageIntro } from '@/components/CompanySite'
import { BlogExplorer } from '@/components/BlogComponents'
import { getBlogCategories, getBlogPosts } from '@/lib/blog'

export const metadata: Metadata = { title: 'Insights', description: 'Stories and perspectives on technology, financial innovation, digital platforms, and cooperation in Ethiopia.' }

export default async function InsightsPage() {
  const [result, categories] = await Promise.all([getBlogPosts(), getBlogCategories()])
  return <main><PageIntro kicker="Blog and insights" title="Ideas move forward when we share them." description="Perspectives on technology, digital innovation, and the opportunities created through cooperation."/><BlogExplorer posts={result.docs} totalDocs={result.totalDocs} categories={categories} available={result.available} destination="insights"/></main>
}
