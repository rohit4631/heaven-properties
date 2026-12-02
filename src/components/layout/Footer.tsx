'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Logo } from '@/components/brand/Logo'
import {
  MapPin,
  Phone,
  Mail,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Instagram,
  Linkedin,
  Twitter,
  Lock,
  AlertCircle,
  Loader2,
} from 'lucide-react'

export function Footer() {
  const pathname = usePathname()
  const [newsletterEmail, setNewsletterEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [subscribed, setSubscribed] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [company, setCompany] = useState<any>(null)

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((d) => {
        if (d.settings) setCompany(d.settings)
      })
      .catch(console.error)
  }, [])

  // Do not show public footer on Admin or Agent portals
  if (pathname?.startsWith('/admin') || pathname?.startsWith('/agent')) {
    return null
  }

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(newsletterEmail.trim())) {
      setError('Please enter a valid email address.')
      return
    }

    setLoading(true)
    try {
      // Simulate network dispatch
      await new Promise((resolve) => setTimeout(resolve, 600))
      setSubscribed(true)
      setNewsletterEmail('')
    } catch {
      setError('Unable to subscribe. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <footer className="bg-white text-[#171717] border-t border-[#EAEAEA] font-sans">
      {/* 1. Newsletter Section with #F7F7F7 Background */}
      <div className="bg-[#F7F7F7] border-b border-[#EAEAEA] py-12 sm:py-16">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 lg:gap-12">
            {/* Left: Heading and Description */}
            <div className="max-w-xl">
              <span className="text-[11px] font-bold text-[#707070] tracking-widest uppercase block mb-1.5">
                Private Advisory Dispatch
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-[#171717] tracking-tight">
                Receive Curated Luxury Market Intelligence
              </h3>
              <p className="text-sm text-[#707070] mt-2.5 leading-relaxed">
                Discover exclusive property opportunities, premium listings, and valuable real estate insights delivered directly to your inbox.
              </p>
            </div>

            {/* Right: Email Subscription Form */}
            <div className="w-full lg:w-auto lg:min-w-[420px] max-w-md">
              {subscribed ? (
                <div className="flex items-center gap-3 p-4 bg-white border border-[#EAEAEA] text-[#171717] rounded-2xl shadow-sm animate-fadeIn">
                  <CheckCircle2 className="w-5 h-5 text-[#111111] flex-shrink-0" />
                  <div className="text-xs">
                    <p className="font-semibold text-[#111111]">Subscription Confirmed</p>
                    <p className="text-[#707070] mt-0.5">Thank you for subscribing to Hevan Property Intelligence.</p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="space-y-2">
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="email"
                      required
                      value={newsletterEmail}
                      onChange={(e) => {
                        setNewsletterEmail(e.target.value)
                        if (error) setError(null)
                      }}
                      placeholder="Enter your email address"
                      className="flex-1 px-4 sm:px-5 py-3 bg-white border border-[#EAEAEA] rounded-full text-xs sm:text-sm text-[#171717] placeholder-[#999999] focus:outline-none focus:border-[#111111] transition-colors shadow-sm"
                    />
                    <button
                      type="submit"
                      disabled={loading}
                      className="px-6 py-3 bg-[#111111] hover:bg-[#303030] disabled:opacity-50 text-white font-medium text-xs sm:text-sm rounded-full transition-all flex items-center justify-center gap-2 flex-shrink-0 shadow-sm"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Subscribing...</span>
                        </>
                      ) : (
                        <>
                          <span>Subscribe</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </div>
                  {error && (
                    <div className="flex items-center gap-1.5 text-xs text-red-600 px-2 pt-1">
                      <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Main Footer Content – 4-Column Layout */}
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8 xl:gap-12 items-start">
          {/* Column 1: Brand Information */}
          <div className="space-y-4">
            <div className="flex items-center">
              <Logo variant="dark" />
            </div>

            <p className="text-[14px] text-[#707070] leading-relaxed font-normal">
              Hevan Property is a premium real estate advisory platform connecting discerning home buyers, property owners, businesses, and developers with exceptional real estate opportunities.
            </p>

            {/* Social Media Icons */}
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-[#F7F7F7] hover:bg-[#111111] border border-[#EAEAEA] flex items-center justify-center text-[#707070] hover:text-white transition-all"
                aria-label="Follow Hevan Property on Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-[#F7F7F7] hover:bg-[#111111] border border-[#EAEAEA] flex items-center justify-center text-[#707070] hover:text-white transition-all"
                aria-label="Connect with Hevan Property on LinkedIn"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-[#F7F7F7] hover:bg-[#111111] border border-[#EAEAEA] flex items-center justify-center text-[#707070] hover:text-white transition-all"
                aria-label="Follow Hevan Property on X (Twitter)"
              >
                <Twitter className="w-4 h-4" />
              </a>
            </div>

            {/* RERA Information */}
            <div className="pt-2 text-[12px] text-[#999999] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#707070] flex-shrink-0" />
              <span>RERA Registered Advisory: A51900018892</span>
            </div>
          </div>

          {/* Column 2: Explore Properties */}
          <div>
            <h4 className="text-[12px] font-bold text-[#171717] uppercase tracking-wider mb-5">
              Explore Properties
            </h4>
            <ul className="space-y-3 text-[14px] text-[#707070]">
              <li>
                <Link href="/buy" className="hover:text-[#111111] hover:underline underline-offset-4 transition-colors">
                  Buy Residences
                </Link>
              </li>
              <li>
                <Link href="/rent" className="hover:text-[#111111] hover:underline underline-offset-4 transition-colors">
                  Rent Luxury Homes
                </Link>
              </li>
              <li>
                <Link href="/commercial" className="hover:text-[#111111] hover:underline underline-offset-4 transition-colors">
                  Commercial Offices
                </Link>
              </li>
              <li>
                <Link href="/projects" className="hover:text-[#111111] hover:underline underline-offset-4 transition-colors">
                  New Project Launches
                </Link>
              </li>
              <li>
                <Link href="/buy?isLuxury=true" className="hover:text-[#111111] hover:underline underline-offset-4 transition-colors">
                  Trophy Properties
                </Link>
              </li>
              <li>
                <Link href="/list-property" className="hover:text-[#111111] hover:underline underline-offset-4 transition-colors">
                  List Your Property
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Prime Locations */}
          <div>
            <h4 className="text-[12px] font-bold text-[#171717] uppercase tracking-wider mb-5">
              Prime Locations
            </h4>
            <ul className="space-y-3 text-[14px] text-[#707070]">
              <li>
                <Link href="/buy?city=Mumbai" className="hover:text-[#111111] hover:underline underline-offset-4 transition-colors">
                  Worli & South Mumbai
                </Link>
              </li>
              <li>
                <Link href="/buy?city=Mumbai" className="hover:text-[#111111] hover:underline underline-offset-4 transition-colors">
                  Bandra West, Mumbai
                </Link>
              </li>
              <li>
                <Link href="/buy?city=Mumbai" className="hover:text-[#111111] hover:underline underline-offset-4 transition-colors">
                  JVPD Scheme, Juhu
                </Link>
              </li>
              <li>
                <Link href="/buy?city=Bengaluru" className="hover:text-[#111111] hover:underline underline-offset-4 transition-colors">
                  Whitefield, Bengaluru
                </Link>
              </li>
              <li>
                <Link href="/buy?city=Hyderabad" className="hover:text-[#111111] hover:underline underline-offset-4 transition-colors">
                  Jubilee Hills, Hyderabad
                </Link>
              </li>
              <li>
                <Link href="/buy?city=Gurgaon" className="hover:text-[#111111] hover:underline underline-offset-4 transition-colors">
                  Golf Course Road, Gurgaon
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact & Concierge */}
          <div>
            <h4 className="text-[12px] font-bold text-[#171717] uppercase tracking-wider mb-5">
              Contact & Concierge
            </h4>
            <div className="space-y-3.5 text-[14px] text-[#707070]">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#707070] flex-shrink-0 mt-1" />
                <span className="leading-relaxed">
                  {company?.address || 'One World Center, Tower 4, Level 18, Lower Parel, Mumbai 400013'}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#707070] flex-shrink-0" />
                <a
                  href={`tel:${(company?.phone || '+919820012345').replace(/\s+/g, '')}`}
                  className="hover:text-[#111111] hover:underline underline-offset-4 transition-colors"
                >
                  {company?.phone || '+91 98200 12345'}
                </a>
              </div>

              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#707070] flex-shrink-0" />
                <a
                  href={`mailto:${company?.email || 'concierge@hevanproperty.com'}`}
                  className="hover:text-[#111111] hover:underline underline-offset-4 transition-colors"
                >
                  {company?.email || 'concierge@hevanproperty.com'}
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Footer Bottom Section */}
        <div className="mt-14 pt-8 border-t border-[#EAEAEA] flex flex-col sm:flex-row items-center justify-between text-[13px] text-[#707070] gap-4">
          <p>© {new Date().getFullYear()} {company?.companyName || 'Hevan Property'}. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-x-6 gap-y-2 text-[12px] sm:text-[13px]">
            <Link href="/terms" className="hover:text-[#111111] transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-[#111111] transition-colors">
              Terms & Conditions
            </Link>
            <Link href="/contact" className="hover:text-[#111111] transition-colors">
              RERA Disclosures
            </Link>
            <Link href="/contact" className="hover:text-[#111111] transition-colors">
              Sitemap
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
