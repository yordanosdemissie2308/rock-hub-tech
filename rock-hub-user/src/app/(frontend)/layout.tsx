import type { Metadata } from 'next'
import { Header, Footer } from '@/components/CompanySite'
import { ScrollToTop } from '@/components/BlogComponents'
import { RevealSections } from '@/components/RevealSections'
import './styles.css'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: { default: 'Rock Hub Technology | Beyond Every Dimension', template: '%s | Rock Hub Technology' },
  description: 'Rock Hub Technology advances Ethiopia’s digital future through cooperation, innovation, and shared progress.',
  openGraph: { title: 'Rock Hub Technology', description: 'Pioneering Ethiopia’s Tech Valley Through Cooperation.', type: 'website' },
  icons: { icon: '/rocktech-icon.svg' },
}

export default function FrontendLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-[#0E0E0E] antialiased">
        <a href="#main-content" className="skip-link">Skip to content</a>
        <Header />
        <RevealSections />
        <div id="main-content">{children}</div>
        <Footer />
        <ScrollToTop />
      </body>
    </html>
  )
}
