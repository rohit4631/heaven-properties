'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Logo } from '@/components/brand/Logo'
import { ShareButton } from '@/components/common/ShareButton'
import { useAuth } from '@/context/AuthContext'
import { useWishlist } from '@/context/WishlistContext'
import {
  Heart,
  Plus,
  User as UserIcon,
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  Building,
  ChevronRight,
} from 'lucide-react'

const navLinks = [
  { name: 'Home', href: '/' },
  { name: 'Buy', href: '/buy' },
  { name: 'Rent', href: '/rent' },
  { name: 'Commercial', href: '/commercial' },
  { name: 'New Projects', href: '/projects' },
  { name: 'Agents', href: '/agents' },
  { name: 'About', href: '/about' },
  { name: 'Contact', href: '/contact' },
]

export function Header() {
  const pathname = usePathname()
  const { user, openAuthModal, logout } = useAuth()
  const { wishlistCount } = useWishlist()
  const [isScrolled, setIsScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [userDropdownOpen, setUserDropdownOpen] = useState(false)

  // Track scroll position for subtle shadow and elevation
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 8)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Close menus on route change
  useEffect(() => {
    setMobileMenuOpen(false)
    setUserDropdownOpen(false)
  }, [pathname])

  // Prevent background scrolling when mobile menu is open & close on Escape
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden'
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') setMobileMenuOpen(false)
      }
      window.addEventListener('keydown', handleKeyDown)
      return () => {
        document.body.style.overflow = 'unset'
        window.removeEventListener('keydown', handleKeyDown)
      }
    } else {
      document.body.style.overflow = 'unset'
    }
  }, [mobileMenuOpen])

  // Active state matching current route consistently
  const isActive = (href: string) => {
    if (href === '/') return pathname === '/'
    return pathname === href || pathname.startsWith(`${href}/`)
  }

  // Do not show public header on Admin or Agent portals
  if (pathname?.startsWith('/admin') || pathname?.startsWith('/agent')) {
    return null
  }

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full bg-white transition-all duration-200 ${
          isScrolled
            ? 'border-b border-[#EAEAEA] shadow-[0_2px_12px_rgba(0,0,0,0.03)] h-[76px]'
            : 'border-b border-[#EAEAEA] h-[80px]'
        }`}
      >
        <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-6 lg:px-8 xl:px-10 flex items-center justify-between">
          {/* Left: Brand Logo & Desktop Navigation */}
          <div className="flex items-center">
            {/* HEVAN PROPERTY Logo */}
            <div className="flex-shrink-0 flex items-center">
              <Logo />
            </div>

            {/* Logo-to-Navigation Gap: 32px (within 28-36px specification) */}
            <div className="hidden xl:block w-[32px] shrink-0" aria-hidden="true" />

            {/* Desktop Navigation Tabs */}
            <nav className="hidden xl:flex items-center gap-1.5 2xl:gap-2">
              {navLinks.map((link) => {
                const active = isActive(link.href)
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`h-[38px] px-3.5 flex items-center justify-center text-[14px] font-medium rounded-[10px] whitespace-nowrap transition-colors duration-150 shrink-0 ${
                      active
                        ? 'bg-[#111111] text-white font-medium'
                        : 'text-[#171717] hover:text-[#111111] hover:bg-[#F3F3F3]'
                    }`}
                  >
                    {link.name}
                  </Link>
                )
              })}
            </nav>
          </div>

          {/* Right: Actions (Wishlist, List Your Property, Login / Sign Up, Mobile Toggle) */}
          <div className="flex items-center gap-3 sm:gap-3.5 shrink-0">
            {/* Wishlist Icon */}
            <Link
              href="/wishlist"
              className="relative w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center text-[#111111] hover:bg-[#F3F3F3] rounded-full transition-colors shrink-0"
              title="Saved Wishlist"
              aria-label={`Wishlist (${wishlistCount} items)`}
            >
              <Heart className="w-5 h-5 stroke-[1.75]" />
              {wishlistCount > 0 && (
                <span className="absolute top-1.5 right-1.5 flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold text-white bg-[#111111] rounded-full shadow-sm">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Share Website Button */}
            <ShareButton />

            {/* Primary CTA: "＋ List Your Property" Button */}
            <Link
              href="/list-property"
              className="hidden sm:inline-flex items-center justify-center gap-1.5 h-[48px] px-5 min-w-[168px] max-w-[180px] bg-[#111111] text-white text-[13.5px] font-medium rounded-full hover:bg-[#303030] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 shadow-sm"
            >
              <Plus className="w-4 h-4 stroke-[2.2] shrink-0" />
              <span>List Your Property</span>
            </Link>

            {/* Compact Authentication / User Profile Button */}
            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="hidden sm:inline-flex items-center gap-2.5 h-[46px] px-3.5 rounded-full border border-[#E5E5E5] hover:border-[#111111] transition-colors bg-white text-left shrink-0"
                  aria-expanded={userDropdownOpen}
                >
                  <div className="w-7 h-7 rounded-full bg-[#111111] text-white flex items-center justify-center font-bold text-xs uppercase shrink-0">
                    {user.fullName ? user.fullName.charAt(0) : 'U'}
                  </div>
                  <div className="hidden lg:block text-left leading-none max-w-[100px] truncate">
                    <p className="text-[13px] font-medium text-[#111111] truncate">
                      {user.fullName || 'Account'}
                    </p>
                  </div>
                </button>

                {/* Dropdown Menu */}
                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-dropdown border border-[#EAEAEA] py-2 z-50 animate-fadeIn">
                    <div className="px-4 py-2.5 border-b border-[#EAEAEA]">
                      <p className="text-xs font-bold text-[#111111] truncate">{user.fullName || 'Account'}</p>
                      <p className="text-[11px] text-[#777777] truncate mt-0.5">{user.phone}</p>
                    </div>
                    <Link
                      href="/dashboard"
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-[#171717] hover:bg-[#F3F3F3] font-medium transition-colors"
                    >
                      <LayoutDashboard className="w-4 h-4 text-[#777777]" />
                      Client Dashboard
                    </Link>
                    <Link
                      href="/wishlist"
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-[#171717] hover:bg-[#F3F3F3] font-medium transition-colors"
                    >
                      <Heart className="w-4 h-4 text-[#777777]" />
                      Saved Wishlist ({wishlistCount})
                    </Link>
                    <Link
                      href="/list-property"
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-[#171717] hover:bg-[#F3F3F3] font-medium transition-colors"
                    >
                      <Plus className="w-4 h-4 text-[#777777]" />
                      Submit New Property
                    </Link>
                    <div className="border-t border-[#EAEAEA] mt-1 pt-1">
                      <button
                        type="button"
                        onClick={logout}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs text-red-600 hover:bg-red-50 font-medium text-left transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        Log Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal('Log in to access your dashboard and saved listings')}
                className="hidden sm:inline-flex items-center justify-center gap-2 h-[46px] min-w-[130px] max-w-[140px] px-3.5 bg-white border border-[#E5E5E5] text-[#111111] text-[13px] font-medium rounded-full hover:bg-[#F7F7F7] hover:border-[#D0D0D0] transition-colors whitespace-nowrap shrink-0"
              >
                <UserIcon className="w-4 h-4 text-[#111111] stroke-[1.8] shrink-0" />
                <span>Login / Sign Up</span>
              </button>
            )}

            {/* Mobile / Tablet Hamburger Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="xl:hidden w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center text-[#111111] hover:bg-[#F3F3F3] rounded-full transition-colors shrink-0"
              aria-label="Open mobile navigation menu"
            >
              <Menu className="w-5 h-5 stroke-[2]" />
            </button>
          </div>
        </div>
      </header>

      {/* Responsive Mobile / Tablet Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden fixed inset-0 z-50 bg-black/50 backdrop-blur-sm animate-fadeIn">
          {/* Backdrop click to close */}
          <div
            className="absolute inset-0"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />

          {/* Drawer panel */}
          <div className="fixed inset-y-0 right-0 w-full max-w-sm bg-white shadow-2xl flex flex-col justify-between overflow-y-auto animate-slideInRight">
            {/* Top drawer header */}
            <div className="p-6">
              <div className="flex items-center justify-between pb-5 border-b border-[#EAEAEA]">
                <Logo />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-9 h-9 flex items-center justify-center text-[#111111] hover:bg-[#F3F3F3] rounded-full transition-colors"
                  aria-label="Close navigation menu"
                >
                  <X className="w-5 h-5 stroke-[2]" />
                </button>
              </div>

              {/* Drawer Navigation Links */}
              <nav className="mt-6 space-y-1">
                {navLinks.map((link) => {
                  const active = isActive(link.href)
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center justify-between px-4 py-3 rounded-[10px] text-[14.5px] font-medium transition-all ${
                        active
                          ? 'bg-[#111111] text-white font-medium'
                          : 'text-[#171717] hover:bg-[#F3F3F3]'
                      }`}
                    >
                      <span>{link.name}</span>
                      <ChevronRight className={`w-4 h-4 ${active ? 'text-white' : 'text-[#777777]'}`} />
                    </Link>
                  )
                })}
              </nav>
            </div>

            {/* Bottom drawer actions */}
            <div className="p-6 border-t border-[#EAEAEA] bg-[#FAFAFA] space-y-3">
              <Link
                href="/list-property"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full flex items-center justify-center gap-2 h-[48px] bg-[#111111] text-white text-[14px] font-medium rounded-full shadow-sm hover:bg-[#303030] transition-colors"
              >
                <Plus className="w-4 h-4 stroke-[2.2]" />
                <span>List Your Property</span>
              </Link>

              {!user ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false)
                    openAuthModal('Log in to access your dashboard')
                  }}
                  className="w-full h-[46px] bg-white border border-[#E5E5E5] text-[#111111] text-[14px] font-medium rounded-full hover:bg-[#F3F3F3] transition-colors flex items-center justify-center gap-2"
                >
                  <UserIcon className="w-4 h-4 stroke-[1.8]" />
                  <span>Login / Sign Up</span>
                </button>
              ) : (
                <div className="flex items-center justify-between pt-1 text-xs text-[#777777]">
                  <span>Logged in as <strong className="text-[#111111]">{user.fullName || user.phone}</strong></span>
                  <button
                    type="button"
                    onClick={() => {
                      logout()
                      setMobileMenuOpen(false)
                    }}
                    className="text-red-600 font-semibold hover:underline"
                  >
                    Logout
                  </button>
                </div>
              )}

              <div className="text-center pt-2">
                <p className="text-[11px] text-[#777777]">Private Concierge: +91 98200 12345</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
