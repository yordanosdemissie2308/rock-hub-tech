'use server'

import { loadBlogPage } from '@/lib/blog'
import type { BlogPost } from '@/lib/blog-types'

export type BlogPageState = { docs: BlogPost[]; totalDocs: number; page: number; error?: string }

export async function loadBlogPageAction(input: { page: number; search?: string; category?: string; destination?: 'blog' | 'insights' }): Promise<BlogPageState> {
  return loadBlogPage(input)
}
