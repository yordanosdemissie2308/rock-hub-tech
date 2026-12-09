import { ArticlePage, articleMetadata, articleStaticParams, type ArticleRouteProps } from '@/components/ArticlePage'
export function generateStaticParams() { return articleStaticParams('blog') }
export function generateMetadata(props: ArticleRouteProps) { return articleMetadata(props, 'blog') }
export default function BlogArticlePage(props: ArticleRouteProps) { return ArticlePage({ ...props, destination: 'blog' }) }
