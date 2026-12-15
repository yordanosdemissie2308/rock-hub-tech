import type { Metadata } from 'next'
import { Header, Footer } from '@/components/CompanySite'
import { ScrollToTop } from '@/components/BlogComponents'
import { RevealSections } from '@/components/RevealSections'
import { getSiteContent } from '@/lib/site-content'
import { getPublicProjects } from '@/lib/projects'
import './styles.css'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: { default: 'Rock Hub Technology | Beyond Every Dimension', template: '%s | Rock Hub Technology' },
  description: 'Rock Hub Technology advances Ethiopia’s digital future through cooperation, innovation, and shared progress.',
  openGraph: { title: 'Rock Hub Technology', description: 'Pioneering Ethiopia’s Tech Valley Through Cooperation.', type: 'website' },
  icons: { icon: '/images/rock-hub-logo.jpg' },
}

export default async function FrontendLayout({ children }: { children: React.ReactNode }) {
  const [content, publicProjects] = await Promise.all([getSiteContent(), getPublicProjects()])
  const projects = publicProjects.length ? publicProjects : content.portfolio.projects.filter(project => project.visible)
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-[#0E0E0E] antialiased">
        <a href="#main-content" className="skip-link">Skip to content</a>
        <Header navigation={content.navigation} />
        <RevealSections />
        <div id="main-content">{children}</div>
        <Footer navigation={content.navigation} projects={projects} phones={content.contact.aside.phones} />
        <ScrollToTop />
      </body>
    </html>
  )
}
