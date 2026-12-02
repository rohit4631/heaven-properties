'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Logo } from '@/components/brand/Logo'
import {
  LayoutDashboard,
  Users,
  Building,
  Calendar,
  CheckSquare,
  Contact,
  BadgePercent,
  TrendingUp,
  Bell,
  User,
  LogOut,
  Menu,
  X,
  ChevronRight,
  PlusCircle,
  Briefcase,
  DollarSign,
  Shield,
  Layers,
} from 'lucide-react'

interface AgentLayoutProps {
  children: React.ReactNode
}

export function AgentLayout({ children }: AgentLayoutProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [agent, setAgent] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [unreadNotifications, setUnreadNotifications] = useState(0)

  useEffect(() => {
    document.title = 'Hevan Agent'
    async function loadAgent() {
      try {
        const res = await fetch('/api/agent/me')
        if (res.status === 401) {
          router.push('/agent/login')
          return
        }
        if (res.ok) {
          const data = await res.json()
          setAgent(data.agent)
          setUnreadNotifications(data.agent.unreadNotifications || 0)
        }
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    loadAgent()
  }, [router, pathname])

  const handleLogout = async () => {
    await fetch('/api/agent/logout', { method: 'POST' })
    router.push('/agent/login')
  }

  const navLinks = [
    { name: 'Dashboard', href: '/agent/dashboard', icon: LayoutDashboard },
    { name: 'Lead Pipeline', href: '/agent/leads', icon: Users, badge: agent?._count?.leads },
    { name: 'My Listings', href: '/agent/properties', icon: Building, badge: agent?._count?.properties },
    { name: 'Site Visits', href: '/agent/appointments', icon: Calendar, badge: agent?._count?.appointments },
    { name: 'Task Manager', href: '/agent/tasks', icon: CheckSquare, badge: agent?._count?.tasks },
    { name: 'Client Directory', href: '/agent/clients', icon: Contact },
    { name: 'Deals & Sales', href: '/agent/deals', icon: Briefcase, badge: agent?._count?.deals },
    { name: 'Commissions', href: '/agent/commissions', icon: BadgePercent },
    { name: 'Performance', href: '/agent/performance', icon: TrendingUp },
    { name: 'Notifications', href: '/agent/notifications', icon: Bell, badge: unreadNotifications },
    { name: 'Profile & Settings', href: '/agent/profile', icon: User },
  ]

  const isActive = (href: string) => {
    if (href === '/agent/dashboard') return pathname === '/agent/dashboard'
    return pathname.startsWith(href)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7F7F7] flex items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-[#111111] border-t-transparent animate-spin" />
          <p className="text-xs font-semibold text-[#777777] uppercase tracking-wider">
            Loading Hevan Agent Portal...
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F7F7F7] flex flex-col font-sans text-[#171717]">
      {/* Top Header */}
      <header className="sticky top-0 z-40 w-full bg-white border-b border-[#EAEAEA] h-[72px] px-4 sm:px-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-[#111111] hover:bg-[#F7F7F7] rounded-lg transition-colors"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Logo variant="dark" />

          <div className="hidden sm:flex items-center gap-2 pl-3 border-l border-[#EAEAEA]">
            <span className="px-2.5 py-0.5 bg-[#111111] text-white text-[10px] font-bold uppercase tracking-wider rounded-full">
              Agent Portal
            </span>
            {agent?.agentCode && (
              <span className="text-[11px] font-semibold text-[#777777]">
                ID: {agent.agentCode}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Quick Add Property Button */}
          <Link
            href="/agent/properties/add"
            className="hidden sm:inline-flex items-center gap-1.5 h-[38px] px-3.5 bg-[#111111] hover:bg-[#303030] text-white text-xs font-medium rounded-full transition-colors shadow-sm"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Add Property</span>
          </Link>

          {/* Notifications Link */}
          <Link
            href="/agent/notifications"
            className="relative w-9 h-9 flex items-center justify-center text-[#111111] hover:bg-[#F3F3F3] rounded-full transition-colors"
            title="Notifications"
          >
            <Bell className="w-4 h-4 stroke-[2]" />
            {unreadNotifications > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-600 animate-pulse" />
            )}
          </Link>

          {/* Agent Profile Capsule */}
          <div className="flex items-center gap-2.5 pl-2 border-l border-[#EAEAEA]">
            <Link href="/agent/profile" className="flex items-center gap-2 text-left group">
              <div className="w-8 h-8 rounded-full bg-[#111111] text-white flex items-center justify-center font-bold text-xs uppercase overflow-hidden border border-[#EAEAEA]">
                {agent?.avatar ? (
                  <img src={agent.avatar} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span>{agent?.name ? agent.name.charAt(0) : 'A'}</span>
                )}
              </div>
              <div className="hidden md:block leading-none">
                <p className="text-xs font-bold text-[#111111] group-hover:underline truncate max-w-[120px]">
                  {agent?.name || 'Agent'}
                </p>
                <p className="text-[10px] text-[#777777] mt-0.5 truncate max-w-[120px]">
                  {agent?.role || 'Senior Agent'}
                </p>
              </div>
            </Link>

            <button
              onClick={handleLogout}
              className="p-2 text-[#777777] hover:text-red-600 hover:bg-[#F7F7F7] rounded-lg transition-colors ml-1"
              title="Log out of Agent Portal"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Container with Sidebar */}
      <div className="flex-1 flex overflow-hidden">
        {/* Desktop Sidebar */}
        <aside className="w-64 bg-white border-r border-[#EAEAEA] hidden lg:flex flex-col justify-between p-4 shrink-0 overflow-y-auto">
          <div className="space-y-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#999999] px-3 py-1.5">
              Workstation
            </p>
            {navLinks.map((link) => {
              const Icon = link.icon
              const active = isActive(link.href)
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-[10px] text-[13.5px] font-medium transition-all ${
                    active
                      ? 'bg-[#111111] text-white font-semibold shadow-sm'
                      : 'text-[#171717] hover:bg-[#F3F3F3]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${active ? 'text-white' : 'text-[#777777]'}`} />
                    <span>{link.name}</span>
                  </div>
                  {link.badge !== undefined && link.badge > 0 && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        active
                          ? 'bg-white text-[#111111]'
                          : 'bg-[#F7F7F7] text-[#111111] border border-[#EAEAEA]'
                      }`}
                    >
                      {link.badge}
                    </span>
                  )}
                </Link>
              )
            })}
          </div>

          <div className="p-3.5 bg-[#F7F7F7] rounded-xl border border-[#EAEAEA] text-xs space-y-1 mt-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-[#111111] uppercase tracking-wide">
                {agent?.team?.name || 'Luxury Advisory'}
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
            </div>
            <p className="text-[11px] text-[#777777]">License: {agent?.reraNumber || 'Verified Agent'}</p>
            <p className="text-[10px] text-[#999999] pt-1 border-t border-[#EAEAEA]">
              Rating: ★ {agent?.rating || 4.9} ({agent?.reviewCount || 0} reviews)
            </p>
          </div>
        </aside>

        {/* Mobile Slide-in Drawer */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 z-50 lg:hidden bg-black/40 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          >
            <div
              className="w-4/5 max-w-xs bg-white h-full p-4 flex flex-col justify-between shadow-2xl animate-slideInRight"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="space-y-1 overflow-y-auto max-h-[80vh]">
                <div className="flex items-center justify-between pb-3 border-b border-[#EAEAEA]">
                  <Logo variant="dark" />
                  <button
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-1.5 text-[#111111] hover:bg-[#F7F7F7] rounded-lg"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="py-2">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#999999] px-3 py-1">
                    Agent Modules
                  </p>
                  {navLinks.map((link) => {
                    const Icon = link.icon
                    const active = isActive(link.href)
                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-[10px] text-xs font-medium transition-all ${
                          active
                            ? 'bg-[#111111] text-white font-semibold'
                            : 'text-[#171717] hover:bg-[#F3F3F3]'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <Icon className={`w-4 h-4 ${active ? 'text-white' : 'text-[#777777]'}`} />
                          <span>{link.name}</span>
                        </div>
                        {link.badge !== undefined && link.badge > 0 && (
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              active
                                ? 'bg-white text-[#111111]'
                                : 'bg-[#F7F7F7] text-[#111111] border border-[#EAEAEA]'
                            }`}
                          >
                            {link.badge}
                          </span>
                        )}
                      </Link>
                    )
                  })}
                </div>
              </div>

              <div className="pt-3 border-t border-[#EAEAEA] space-y-2">
                <Link
                  href="/agent/properties/add"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full flex items-center justify-center gap-1.5 py-2.5 bg-[#111111] text-white text-xs font-medium rounded-full"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Submit Property</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 py-2 border border-[#EAEAEA] text-red-600 text-xs font-semibold rounded-full hover:bg-red-50"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Log Out</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main Content Pane */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
