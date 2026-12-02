import type { Metadata } from 'next'
import './globals.css'
import { AuthProvider } from '@/context/AuthContext'
import { WishlistProvider } from '@/context/WishlistContext'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { AuthModal } from '@/components/auth/AuthModal'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://heaven-propertiy.vercel.app'),
  title: 'Hevan Property | Luxury Real Estate & Management Platform',
  description:
    "Find a Place You'll Love to Call Home. Curated luxury apartments, penthouses, bespoke villas, and Grade-A commercial spaces.",
  icons: {
    icon: '/logo.svg',
  },
  openGraph: {
    type: 'website',
    siteName: 'Hevan Property',
    title: 'Hevan Property | Luxury Real Estate & Management Platform',
    description:
      "Find a Place You'll Love to Call Home. Curated luxury apartments, penthouses, bespoke villas, and Grade-A commercial spaces.",
    images: [
      {
        url: '/opengraph-image',
        width: 1200,
        height: 630,
        alt: 'Hevan Property — Luxury Real Estate Platform',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Hevan Property | Luxury Real Estate & Management Platform',
    description:
      "Find a Place You'll Love to Call Home. Curated luxury apartments, penthouses, bespoke villas, and Grade-A commercial spaces.",
    images: ['/opengraph-image'],
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://images.unsplash.com" />
        <link rel="dns-prefetch" href="https://images.unsplash.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=Playfair+Display:ital,wght@0,600;0,700;1,600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col bg-background text-charcoal font-sans antialiased selection:bg-[#111111] selection:text-white">
        <AuthProvider>
          <WishlistProvider>
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
            <AuthModal />
          </WishlistProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
