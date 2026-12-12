import { ArticlePage, articleMetadata, articleStaticParams, type ArticleRouteProps } from '@/components/ArticlePage'
export const dynamicParams = true
export function generateStaticParams() { return articleStaticParams('insights') }
export function generateMetadata(props: ArticleRouteProps) { return articleMetadata(props, 'insights') }
export default function InsightsArticlePage(props: ArticleRouteProps) { return ArticlePage({ ...props, destination: 'insights' }) }
