'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Logo } from '@/components/brand/Logo'
import {
  LayoutDashboard,
  Building,
  PlusCircle,
  Clock,
  Users,
  UserCheck,
  MessageSquare,
  Calendar,
  Layers,
  MapPin,
  FolderKanban,
  BookOpen,
  Quote,
  Image as ImageIcon,
  Star,
  BarChart3,
  Bell,
  Settings,
  Shield,
  LogOut,
  CheckCircle2,
  XCircle,
  Eye,
  Trash2,
  Search,
  Filter,
  RefreshCw,
  Edit,
  ExternalLink,
  ChevronRight,
  Menu,
  X,
  Briefcase,
  DollarSign,
  Zap,
} from 'lucide-react'

export default function AdminPage() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<string>('dashboard')
  const [loading, setLoading] = useState(true)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [metrics, setMetrics] = useState<any>({
    totalProperties: 8,
    activeProperties: 8,
    pendingProperties: 0,
    rejectedProperties: 0,
    totalUsers: 2,
    totalAgents: 3,
    totalEnquiries: 1,
    scheduledVisits: 1,
  })

  const [properties, setProperties] = useState<any[]>([])
  const [enquiries, setEnquiries] = useState<any[]>([])
  const [appointments, setAppointments] = useState<any[]>([])
  const [users, setUsers] = useState<any[]>([])
  const [agents, setAgents] = useState<any[]>([])
  const [activityLogs, setActivityLogs] = useState<any[]>([])
  const [actionNotice, setActionNotice] = useState<string | null>(null)

  // Enquiry detail & reply modal state
  const [selectedEnquiry, setSelectedEnquiry] = useState<any | null>(null)
  const [adminReplyText, setAdminReplyText] = useState('')
  const [sendingReply, setSendingReply] = useState(false)

  // Edit Property modal state
  const [editingProperty, setEditingProperty] = useState<any | null>(null)
  const [savingProperty, setSavingProperty] = useState(false)

  // Company & Website Settings state
  const [savingSettings, setSavingSettings] = useState(false)
  const [uploadingLogo, setUploadingLogo] = useState(false)
  const [settingsForm, setSettingsForm] = useState({
    companyName: 'Hevan Property',
    tagline: "Find a Place You'll Love to Call Home",
    logoUrl: '/logo.svg',
    phone: '+91 98200 12345',
    whatsappNumber: '+91 98200 12345',
    email: 'concierge@hevanproperty.com',
    address: 'Tower 4, Level 18, One World Center, Lower Parel, Mumbai, Maharashtra 400013',
    officeHours: 'Mon - Sun: 10:00 AM - 7:30 PM IST',
    facebookUrl: '',
    instagramUrl: '',
    linkedinUrl: '',
    twitterUrl: '',
    metaTitle: '',
    metaDesc: '',
    termsAndConditions: '',
    privacyPolicy: '',
  })

  // Quick form for Add Property in Admin
  const [newPropTitle, setNewPropTitle] = useState('')
  const [newPropPrice, setNewPropPrice] = useState('')
  const [newPropCity, setNewPropCity] = useState('Mumbai')
  const [newPropLocality, setNewPropLocality] = useState('')
  const [newPropType, setNewPropType] = useState('Apartment')
  const [newPropPurpose, setNewPropPurpose] = useState('sale')

  const loadData = async () => {
    setLoading(true)
    try {
      const [statsRes, propRes, enqRes, appRes, settingsRes, usersRes] = await Promise.all([
        fetch('/api/admin/stats'),
        fetch('/api/properties?limit=50&status=all'),
        fetch('/api/enquiries'),
        fetch('/api/appointments'),
        fetch('/api/settings'),
        fetch('/api/admin/users'),
      ])

      if (statsRes.status === 401) {
        router.push('/admin/login')
        return
      }

      const [statsData, propData, enqData, appData, settingsData, usersData] = await Promise.all([
        statsRes.ok ? statsRes.json() : null,
        propRes.ok ? propRes.json() : null,
        enqRes.ok ? enqRes.json() : null,
        appRes.ok ? appRes.json() : null,
        settingsRes.ok ? settingsRes.json() : null,
        usersRes.ok ? usersRes.json() : null,
      ])

      if (statsData) {
        setMetrics(statsData.metrics || metrics)
        setActivityLogs(statsData.recentLogs || [])
      }
      if (propData) setProperties(propData.properties || [])
      if (usersData) setUsers(usersData.users || [])
      if (enqData) {
        setEnquiries(enqData.enquiries || [])
        if (selectedEnquiry) {
          const refreshed = (enqData.enquiries || []).find((e: any) => e.id === selectedEnquiry.id)
          if (refreshed) setSelectedEnquiry(refreshed)
        }
      }
      if (appData) setAppointments(appData.appointments || [])
      if (settingsData?.settings) {
        const s = settingsData.settings
        setSettingsForm({
          companyName: s.companyName || 'Hevan Property',
          tagline: s.tagline || '',
          logoUrl: s.logoUrl || '/logo.svg',
          phone: s.phone || '',
          whatsappNumber: s.whatsappNumber || '',
          email: s.email || '',
          address: s.address || '',
          officeHours: s.officeHours || '',
          facebookUrl: s.facebookUrl || '',
          instagramUrl: s.instagramUrl || '',
          linkedinUrl: s.linkedinUrl || '',
          twitterUrl: s.twitterUrl || '',
          metaTitle: s.metaTitle || '',
          metaDesc: s.metaDesc || '',
          termsAndConditions: s.termsAndConditions || '',
          privacyPolicy: s.privacyPolicy || '',
        })
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    document.title = 'Hevan Admin'
    loadData()
  }, [])

  const handleApproveProperty = async (propertyId: string, status: string) => {
    try {
      const res = await fetch('/api/properties/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ propertyId, status }),
      })
      if (res.ok) {
        setActionNotice(`Property status updated to: ${status}`)
        setTimeout(() => setActionNotice(null), 3000)
        loadData()
      }
    } catch (e) {
      console.error(e)
    }
  }

  const handleDeleteProperty = async (propertyId: string) => {
    if (!confirm('Are you sure you want to delete this property?')) return
    try {
      const res = await fetch(`/api/properties/${propertyId}`, {
        method: 'DELETE',
      })
      if (res.ok) {
        setActionNotice('Property deleted successfully.')
        setTimeout(() => setActionNotice(null), 3000)
        loadData()
      }
    } catch (e) {
      console.error(e)
    }
  }

  const handleUpdateEnquiryStatus = async (id: string, status: string) => {
    try {
      const res = await fetch('/api/enquiries', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      })
      if (res.ok) {
        setActionNotice(`Enquiry status changed to: ${status}`)
        setTimeout(() => setActionNotice(null), 3000)
        loadData()
      }
    } catch (e) {
      console.error(e)
    }
  }

  const handleSendEnquiryReply = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedEnquiry || !adminReplyText.trim()) return
    setSendingReply(true)
    try {
      const res = await fetch('/api/enquiries', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedEnquiry.id,
          reply: adminReplyText.trim(),
        }),
      })
      const data = await res.json()
      if (res.ok && data.enquiry) {
        setSelectedEnquiry(data.enquiry)
        setAdminReplyText('')
        setActionNotice('Reply sent to customer and saved!')
        setTimeout(() => setActionNotice(null), 3000)
        loadData()
      }
    } catch (err) {
      console.error(err)
    } finally {
      setSendingReply(false)
    }
  }

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingSettings(true)
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settingsForm),
      })
      if (res.ok) {
        setActionNotice('Company details, contact info & terms saved!')
        setTimeout(() => setActionNotice(null), 3500)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setSavingSettings(false)
    }
  }

  const handleUpdateProperty = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingProperty) return
    setSavingProperty(true)
    try {
      const res = await fetch(`/api/properties/${editingProperty.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingProperty),
      })
      if (res.ok) {
        setActionNotice('Property updated successfully!')
        setTimeout(() => setActionNotice(null), 3000)
        setEditingProperty(null)
        loadData()
      }
    } catch (err) {
      console.error(err)
    } finally {
      setSavingProperty(false)
    }
  }

  const handleDeleteEnquiry = async (id: string) => {
    if (!confirm('Delete this enquiry?')) return
    try {
      const res = await fetch(`/api/enquiries?id=${encodeURIComponent(id)}`, { method: 'DELETE' })
      if (res.ok) {
        setActionNotice('Enquiry deleted.')
        setTimeout(() => setActionNotice(null), 3000)
        loadData()
      }
    } catch (err) {
      console.error(err)
    }
  }

  const handleDeleteAppointment = async (id: string) => {
    if (!confirm('Delete this scheduled visit?')) return
    try {
      const res = await fetch(`/api/appointments?id=${encodeURIComponent(id)}`, { method: 'DELETE' })
      if (res.ok) {
        setActionNotice('Appointment deleted.')
        setTimeout(() => setActionNotice(null), 3000)
        loadData()
      }
    } catch (err) {
      console.error(err)
    }
  }

  const handleToggleUserBlock = async (userId: string, isBlocked: boolean) => {
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: userId, isBlocked }),
      })
      if (res.ok) {
        setActionNotice(isBlocked ? 'User blocked.' : 'User unblocked.')
        setTimeout(() => setActionNotice(null), 3000)
        loadData()
      }
    } catch (err) {
      console.error(err)
    }
  }

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Delete this registered user?')) return
    try {
      const res = await fetch(`/api/admin/users?id=${encodeURIComponent(userId)}`, { method: 'DELETE' })
      if (res.ok) {
        setActionNotice('User deleted.')
        setTimeout(() => setActionNotice(null), 3000)
        loadData()
      }
    } catch (err) {
      console.error(err)
    }
  }

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingLogo(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch('/api/upload', { method: 'POST', body: fd })
      const data = await res.json()
      if (res.ok && data.url) {
        setSettingsForm((prev) => ({ ...prev, logoUrl: data.url }))
      }
    } catch (err) {
      console.error(err)
    } finally {
      setUploadingLogo(false)
    }
  }

  const handleUpdateAppointmentStatus = async (id: string, status: string) => {
    try {
      const res = await fetch('/api/appointments', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      })
      if (res.ok) {
        setActionNotice(`Appointment status changed to: ${status}`)
        setTimeout(() => setActionNotice(null), 3000)
        loadData()
      }
    } catch (e) {
      console.error(e)
    }
  }

  const handleAdminLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/admin/login')
  }

  const sidebarItems = [
    { id: 'dashboard', label: 'Dashboard Overview', icon: LayoutDashboard },
    { id: 'properties', label: 'All Properties', icon: Building, badge: properties.length },
    { id: 'add_property', label: 'Add New Property', icon: PlusCircle },
    { id: 'pending', label: 'Pending Approvals', icon: Clock, badge: properties.filter(p => p.status === 'pending').length },
    { id: 'enquiries', label: 'Customer Enquiries', icon: MessageSquare, badge: enquiries.length },
    { id: 'appointments', label: 'Scheduled Visits', icon: Calendar, badge: appointments.length },
    { id: 'users', label: 'Registered Users', icon: Users, badge: users.length },
    { id: 'settings', label: 'Website Settings', icon: Settings },
  ]

  const agentNavItems = [
    { href: '/admin/agents', label: 'Agent Directory', icon: Users },
    { href: '/admin/agents/add', label: 'Onboard New Agent', icon: PlusCircle },
    { href: '/admin/agent-assignments', label: 'Lead & Inventory Allocation', icon: UserCheck },
    { href: '/admin/agent-deals', label: 'Deal Approvals & Pipeline', icon: Briefcase },
    { href: '/admin/commissions', label: 'Commission Disbursements', icon: DollarSign },
    { href: '/admin/agent-teams', label: 'Teams & Divisions', icon: Layers },
    { href: '/admin/agent-reports', label: 'Leaderboard & Reports', icon: BarChart3 },
  ]

  return (
    <div className="min-h-screen bg-[#F7F7F7] flex flex-col font-sans">
      {/* Admin Top Navbar */}
      <header className="bg-white text-[#111111] sticky top-0 z-40 border-b border-[#EAEAEA] px-4 sm:px-6 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-4 sm:gap-6">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-[#111111] hover:bg-[#F7F7F7] rounded-lg"
            aria-label="Toggle admin menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <Logo variant="dark" />
          <span className="hidden sm:inline-block px-2.5 py-0.5 bg-[#F7F7F7] border border-[#EAEAEA] text-[#111111] text-[10px] font-bold uppercase tracking-widest rounded-full">
            Admin Console
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          <button
            onClick={loadData}
            className="p-2 text-[#777777] hover:text-[#111111] hover:bg-[#F7F7F7] rounded-xl transition-colors"
            title="Refresh database"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <Link
            href="/"
            target="_blank"
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-[#F7F7F7] hover:bg-[#EAEAEA] text-[#111111] text-xs font-semibold rounded-full border border-[#EAEAEA] transition-colors"
          >
            <span>Live Website</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <div className="flex items-center gap-2.5 pl-2 border-l border-[#EAEAEA]">
            <div className="w-8 h-8 rounded-full bg-[#111111] text-white font-bold text-xs flex items-center justify-center">
              A
            </div>
            <div className="hidden md:block text-left text-xs leading-none">
              <p className="font-bold text-[#111111]">Aditya S.</p>
              <p className="text-[10px] text-[#777777] mt-0.5">superadmin</p>
            </div>
          </div>
          <button
            onClick={handleAdminLogout}
            className="p-2 text-[#777777] hover:text-[#111111] hover:bg-[#F7F7F7] rounded-xl transition-colors"
            title="Log Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Admin Workspace with Sidebar */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar Desktop */}
        <aside className="w-64 bg-white border-r border-[#EAEAEA] hidden md:flex flex-col justify-between p-4 flex-shrink-0 overflow-y-auto">
          <div className="space-y-4">
            <div className="space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#777777] px-3 py-1">
                Management Platform
              </p>
              {sidebarItems.map((item) => {
                const Icon = item.icon
                const active = activeTab === item.id
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-medium transition-all text-left ${
                      active
                        ? 'bg-[#111111] text-white font-semibold shadow-sm'
                        : 'text-[#171717] hover:bg-[#F7F7F7]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`w-4 h-4 ${active ? 'text-white' : 'text-[#777777]'}`} />
                      <span className="truncate">{item.label}</span>
                    </div>
                    {item.badge !== undefined && item.badge > 0 && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          active ? 'bg-white text-[#111111]' : 'bg-[#F7F7F7] text-[#111111] border border-[#EAEAEA]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>

            <div className="space-y-1 pt-3 border-t border-[#EAEAEA]">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#777777] px-3 py-1">
                Agent CRM & Portal
              </p>
              {agentNavItems.map((item) => {
                const Icon = item.icon
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-medium text-[#171717] hover:bg-[#F7F7F7] transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="w-4 h-4 text-[#777777]" />
                      <span className="truncate">{item.label}</span>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-[#999999]" />
                  </Link>
                )
              })}
            </div>
          </div>

          <div className="p-3 bg-[#F7F7F7] rounded-xl border border-[#EAEAEA] text-xs text-[#777777] space-y-1 mt-4">
            <p className="font-bold text-[#111111]">Hevan Core Engine</p>
            <p className="text-[11px]">Database: Active SQLite / Prisma</p>
            <p className="text-[11px] text-[#111111] font-semibold flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-black inline-block animate-pulse" />
              System Operational
            </p>
          </div>
        </aside>

        {/* Mobile Navigation Drawer / Tabs */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-30 md:hidden bg-black/40 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)}>
            <div
              className="w-4/5 max-w-xs bg-white h-full p-4 flex flex-col justify-between shadow-2xl overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="space-y-4">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#777777] px-3 py-2">
                    Admin Navigation
                  </p>
                  {sidebarItems.map((item) => {
                    const Icon = item.icon
                    const active = activeTab === item.id
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          setActiveTab(item.id)
                          setMobileMenuOpen(false)
                        }}
                        className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs transition-all text-left ${
                          active
                            ? 'bg-[#111111] text-white font-semibold'
                            : 'text-[#171717] hover:bg-[#F7F7F7]'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <Icon className={`w-4 h-4 ${active ? 'text-white' : 'text-[#777777]'}`} />
                          <span>{item.label}</span>
                        </div>
                        {item.badge !== undefined && item.badge > 0 && (
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              active ? 'bg-white text-[#111111]' : 'bg-[#F7F7F7] text-[#111111] border border-[#EAEAEA]'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>

                <div className="space-y-1 pt-3 border-t border-[#EAEAEA]">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#777777] px-3 py-1">
                    Agent Portal & CRM
                  </p>
                  {agentNavItems.map((item) => {
                    const Icon = item.icon
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs text-[#171717] hover:bg-[#F7F7F7]"
                      >
                        <div className="flex items-center gap-3">
                          <Icon className="w-4 h-4 text-[#777777]" />
                          <span>{item.label}</span>
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 text-[#999999]" />
                      </Link>
                    )
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-[#EAEAEA]">
                <button
                  onClick={handleAdminLogout}
                  className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs text-red-600 font-semibold hover:bg-red-50"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Log Out of Admin</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          {actionNotice && (
            <div className="mb-6 p-4 bg-[#111111] text-white text-xs font-medium rounded-xl flex items-center gap-2 animate-fadeIn shadow-sm">
              <CheckCircle2 className="w-4 h-4 text-white flex-shrink-0" />
              <span>{actionNotice}</span>
            </div>
          )}

          {/* TAB 1: DASHBOARD OVERVIEW */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6 sm:space-y-8">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111111] tracking-tight">Executive Dashboard</h1>
                <p className="text-xs text-[#777777] mt-1">Real-time marketplace metrics and client conversion activity.</p>
              </div>

              {/* Analytics Metric Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#EAEAEA] shadow-sm">
                  <span className="text-[11px] font-bold text-[#777777] uppercase tracking-wider">Total Properties</span>
                  <p className="text-2xl sm:text-3xl font-extrabold text-[#111111] mt-2">{metrics.totalProperties}</p>
                  <span className="text-[11px] text-[#777777] font-medium mt-1 inline-block">Active in Catalog</span>
                </div>

                <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#EAEAEA] shadow-sm">
                  <span className="text-[11px] font-bold text-[#777777] uppercase tracking-wider">Pending Review</span>
                  <p className="text-2xl sm:text-3xl font-extrabold text-[#111111] mt-2">
                    {properties.filter((p) => p.status === 'pending').length}
                  </p>
                  <button onClick={() => setActiveTab('pending')} className="text-[11px] text-[#111111] font-semibold underline underline-offset-2 mt-1">
                    Review submissions →
                  </button>
                </div>

                <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#EAEAEA] shadow-sm">
                  <span className="text-[11px] font-bold text-[#777777] uppercase tracking-wider">Inquiries</span>
                  <p className="text-2xl sm:text-3xl font-extrabold text-[#111111] mt-2">{enquiries.length}</p>
                  <button onClick={() => setActiveTab('enquiries')} className="text-[11px] text-[#111111] font-semibold underline underline-offset-2 mt-1">
                    Manage leads →
                  </button>
                </div>

                <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#EAEAEA] shadow-sm">
                  <span className="text-[11px] font-bold text-[#777777] uppercase tracking-wider">Scheduled Visits</span>
                  <p className="text-2xl sm:text-3xl font-extrabold text-[#111111] mt-2">{appointments.length}</p>
                  <button onClick={() => setActiveTab('appointments')} className="text-[11px] text-[#111111] font-semibold underline underline-offset-2 mt-1">
                    View schedule →
                  </button>
                </div>
              </div>

              {/* Two Column Grid: Recent Submissions & Recent Inquiries */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
                {/* Recent Submissions */}
                <div className="bg-white rounded-2xl border border-[#EAEAEA] p-5 sm:p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[#EAEAEA]">
                    <h3 className="text-sm font-bold text-[#111111] uppercase tracking-wider">Recent Property Listings</h3>
                    <button onClick={() => setActiveTab('properties')} className="text-xs text-[#111111] font-semibold underline underline-offset-2">
                      View All
                    </button>
                  </div>

                  <div className="space-y-3">
                    {properties.slice(0, 5).map((p) => (
                      <div key={p.id} className="p-3.5 rounded-xl bg-[#F7F7F7] border border-[#EAEAEA] flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <h4 className="text-xs font-bold text-[#111111] truncate">{p.title}</h4>
                          <p className="text-[11px] text-[#777777] mt-0.5">{p.city} • {p.priceDisplay} • {p.propertyType}</p>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                            p.status === 'approved' ? 'bg-[#111111] text-white' : 'bg-white border border-[#EAEAEA] text-[#111111]'
                          }`}>
                            {p.status}
                          </span>
                          <Link href={`/property/${p.slug}`} target="_blank" className="p-1.5 text-[#777777] hover:text-[#111111] rounded-lg">
                            <Eye className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Enquiries with Rapid Status Change */}
                <div className="bg-white rounded-2xl border border-[#EAEAEA] p-5 sm:p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[#EAEAEA]">
                    <h3 className="text-sm font-bold text-[#111111] uppercase tracking-wider">Recent Inquiries & Leads</h3>
                    <button onClick={() => setActiveTab('enquiries')} className="text-xs text-[#111111] font-semibold underline underline-offset-2">
                      Manage Leads
                    </button>
                  </div>

                  <div className="space-y-3">
                    {enquiries.slice(0, 5).map((enq) => (
                      <div key={enq.id} className="p-3.5 rounded-xl bg-[#F7F7F7] border border-[#EAEAEA] space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[#111111]">{enq.name} ({enq.phone})</span>
                          <select
                            value={enq.status}
                            onChange={(e) => handleUpdateEnquiryStatus(enq.id, e.target.value)}
                            className="px-2 py-1 bg-white border border-[#EAEAEA] rounded text-[10px] font-semibold text-[#111111]"
                          >
                            <option value="New">New</option>
                            <option value="Contacted">Contacted</option>
                            <option value="Interested">Interested</option>
                            <option value="Site Visit Scheduled">Visit Scheduled</option>
                            <option value="Converted">Converted</option>
                            <option value="Closed">Closed</option>
                          </select>
                        </div>
                        <p className="text-[11px] text-[#777777] line-clamp-1 italic">"{enq.message}"</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Agent Architecture & CRM Command Center */}
              <div className="bg-white rounded-2xl border border-[#EAEAEA] p-6 shadow-sm space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EAEAEA]">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      <h3 className="text-sm font-bold uppercase tracking-wider text-[#111111]">
                        Agent Network & Sales Architecture
                      </h3>
                    </div>
                    <p className="text-xs text-[#777777]">
                      Comprehensive 3-role infrastructure for agent onboarding, pipeline tracking, lead balancing, and commission disbursements.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      href="/agent/login"
                      target="_blank"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F7F7F7] hover:bg-[#EAEAEA] border border-[#EAEAEA] text-xs font-semibold rounded-xl text-[#111111] transition-colors"
                    >
                      <span>Agent Portal Login</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                    <Link
                      href="/admin/agents/add"
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#111111] hover:bg-black text-white text-xs font-bold rounded-xl transition-colors shadow-sm"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      <span>Onboard Agent</span>
                    </Link>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Link
                    href="/admin/agents"
                    className="p-4 rounded-xl bg-[#F7F7F7] border border-[#EAEAEA] hover:border-black/30 transition-all group"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <Users className="w-4 h-4 text-[#777777] group-hover:text-black transition-colors" />
                      <ChevronRight className="w-3.5 h-3.5 text-[#999999]" />
                    </div>
                    <h4 className="text-xs font-bold text-[#111111]">Agent Directory</h4>
                    <p className="text-[11px] text-[#777777] mt-0.5">Profiles, RERA licenses, status controls, and dossiers</p>
                  </Link>

                  <Link
                    href="/admin/agent-assignments"
                    className="p-4 rounded-xl bg-[#F7F7F7] border border-[#EAEAEA] hover:border-black/30 transition-all group"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <UserCheck className="w-4 h-4 text-[#777777] group-hover:text-black transition-colors" />
                      <ChevronRight className="w-3.5 h-3.5 text-[#999999]" />
                    </div>
                    <h4 className="text-xs font-bold text-[#111111]">Lead Distribution</h4>
                    <p className="text-[11px] text-[#777777] mt-0.5">Automated round-robin and single/bulk assignment</p>
                  </Link>

                  <Link
                    href="/admin/agent-deals"
                    className="p-4 rounded-xl bg-[#F7F7F7] border border-[#EAEAEA] hover:border-black/30 transition-all group"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <Briefcase className="w-4 h-4 text-[#777777] group-hover:text-black transition-colors" />
                      <ChevronRight className="w-3.5 h-3.5 text-[#999999]" />
                    </div>
                    <h4 className="text-xs font-bold text-[#111111]">Deal Approvals</h4>
                    <p className="text-[11px] text-[#777777] mt-0.5">Sales verification, contract audits, and closing reviews</p>
                  </Link>

                  <Link
                    href="/admin/commissions"
                    className="p-4 rounded-xl bg-[#F7F7F7] border border-[#EAEAEA] hover:border-black/30 transition-all group"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <DollarSign className="w-4 h-4 text-[#777777] group-hover:text-black transition-colors" />
                      <ChevronRight className="w-3.5 h-3.5 text-[#999999]" />
                    </div>
                    <h4 className="text-xs font-bold text-[#111111]">Commission Payouts</h4>
                    <p className="text-[11px] text-[#777777] mt-0.5">TDS withholding, NEFT reference logging, and disbursements</p>
                  </Link>

                  <Link
                    href="/admin/agent-teams"
                    className="p-4 rounded-xl bg-[#F7F7F7] border border-[#EAEAEA] hover:border-black/30 transition-all group"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <Layers className="w-4 h-4 text-[#777777] group-hover:text-black transition-colors" />
                      <ChevronRight className="w-3.5 h-3.5 text-[#999999]" />
                    </div>
                    <h4 className="text-xs font-bold text-[#111111]">Teams & Squads</h4>
                    <p className="text-[11px] text-[#777777] mt-0.5">Regional divisions, team leads, and territory allocations</p>
                  </Link>

                  <Link
                    href="/admin/agent-reports"
                    className="p-4 rounded-xl bg-[#F7F7F7] border border-[#EAEAEA] hover:border-black/30 transition-all group"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <BarChart3 className="w-4 h-4 text-[#777777] group-hover:text-black transition-colors" />
                      <ChevronRight className="w-3.5 h-3.5 text-[#999999]" />
                    </div>
                    <h4 className="text-xs font-bold text-[#111111]">Executive Intelligence</h4>
                    <p className="text-[11px] text-[#777777] mt-0.5">Sales leaderboards, conversion ratios, and CSV audit export</p>
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: ALL PROPERTIES */}
          {activeTab === 'properties' && (
            <div className="bg-white rounded-2xl border border-[#EAEAEA] p-5 sm:p-8 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#111111] tracking-tight">Property Catalog ({properties.length})</h2>
                  <p className="text-xs text-[#777777] mt-0.5">Manage, review, verify, and publish real estate listings.</p>
                </div>
                <button
                  onClick={() => setActiveTab('add_property')}
                  className="px-4 py-2.5 bg-[#111111] hover:bg-[#303030] text-white text-xs font-semibold uppercase rounded-full flex items-center gap-1.5 w-fit transition-colors"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Add Property</span>
                </button>
              </div>

              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F7F7F7] text-[#777777] uppercase font-bold border-b border-[#EAEAEA]">
                    <tr>
                      <th className="p-3.5">Property</th>
                      <th className="p-3.5">City / Locality</th>
                      <th className="p-3.5">Price</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5">Type</th>
                      <th className="p-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAEAEA]">
                    {properties.map((p) => (
                      <tr key={p.id} className="hover:bg-[#F7F7F7]/60 transition-colors">
                        <td className="p-3.5 font-bold text-[#111111] max-w-xs truncate">
                          {p.title}
                        </td>
                        <td className="p-3.5 text-[#777777]">{p.locality}, {p.city}</td>
                        <td className="p-3.5 font-bold text-[#111111]">{p.priceDisplay}</td>
                        <td className="p-3.5">
                          <span className={`px-2.5 py-0.5 rounded text-[10px] font-semibold uppercase ${
                            p.status === 'approved' ? 'bg-[#111111] text-white' : 'bg-[#F7F7F7] border border-[#EAEAEA] text-[#111111]'
                          }`}>
                            {p.status}
                          </span>
                        </td>
                        <td className="p-3.5 text-[#777777]">{p.propertyType}</td>
                        <td className="p-3.5 text-right space-x-2">
                          <Link
                            href={`/property/${p.slug}`}
                            target="_blank"
                            className="p-1.5 bg-[#F7F7F7] hover:bg-[#EAEAEA] border border-[#EAEAEA] rounded-lg inline-block text-[#111111]"
                            title="View Public Page"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setEditingProperty({ ...p })}
                            className="p-1.5 bg-[#F7F7F7] hover:bg-[#EAEAEA] border border-[#EAEAEA] rounded-lg inline-block text-[#111111]"
                            title="Edit Property"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          {p.status !== 'approved' && (
                            <button
                              onClick={() => handleApproveProperty(p.id, 'approved')}
                              className="px-2.5 py-1 bg-[#111111] hover:bg-[#303030] text-white rounded-lg text-[11px] font-semibold"
                              title="Approve"
                            >
                              Approve
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteProperty(p.id)}
                            className="p-1.5 bg-white hover:bg-red-50 text-red-600 border border-[#EAEAEA] rounded-lg inline-block"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Stacked Record Cards (<768px) */}
              <div className="md:hidden space-y-3">
                {properties.map((p) => (
                  <div key={p.id} className="p-4 bg-[#F7F7F7] rounded-xl border border-[#EAEAEA] space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-xs font-bold text-[#111111]">{p.title}</h4>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase flex-shrink-0 ${
                        p.status === 'approved' ? 'bg-[#111111] text-white' : 'bg-white border border-[#EAEAEA] text-[#111111]'
                      }`}>
                        {p.status}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#777777] space-y-0.5">
                      <p><strong className="text-[#111111]">Location:</strong> {p.locality}, {p.city}</p>
                      <p><strong className="text-[#111111]">Price:</strong> {p.priceDisplay}</p>
                      <p><strong className="text-[#111111]">Classification:</strong> {p.propertyType} • {p.purpose}</p>
                    </div>
                    <div className="pt-2 border-t border-[#EAEAEA] flex items-center justify-between gap-2">
                      <Link
                        href={`/property/${p.slug}`}
                        target="_blank"
                        className="px-3 py-1 bg-white border border-[#EAEAEA] rounded text-[11px] font-semibold text-[#111111] flex items-center gap-1"
                      >
                        <Eye className="w-3 h-3" />
                        <span>View</span>
                      </Link>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingProperty({ ...p })}
                          className="px-2.5 py-1 bg-white border border-[#EAEAEA] rounded text-[11px] font-semibold text-[#111111] flex items-center gap-1"
                        >
                          <Edit className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                        {p.status !== 'approved' && (
                          <button
                            onClick={() => handleApproveProperty(p.id, 'approved')}
                            className="px-3 py-1 bg-[#111111] text-white rounded text-[11px] font-semibold"
                          >
                            Approve
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteProperty(p.id)}
                          className="p-1 text-red-600 hover:text-red-800"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: PENDING APPROVALS */}
          {activeTab === 'pending' && (
            <div className="bg-white rounded-2xl border border-[#EAEAEA] p-5 sm:p-8 shadow-sm space-y-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#111111] tracking-tight">Pending Property Submissions</h2>
                <p className="text-xs text-[#777777] mt-0.5">Review owner-submitted properties before they appear publicly.</p>
              </div>

              {properties.filter((p) => p.status === 'pending').length === 0 ? (
                <div className="p-12 text-center bg-[#F7F7F7] rounded-xl border border-[#EAEAEA]">
                  <CheckCircle2 className="w-10 h-10 text-[#111111] mx-auto mb-2" />
                  <p className="text-sm font-bold text-[#111111]">All Submissions Approved</p>
                  <p className="text-xs text-[#777777] mt-1">There are no pending submissions in the moderation queue.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {properties.filter((p) => p.status === 'pending').map((p) => (
                    <div key={p.id} className="p-5 rounded-xl border border-[#EAEAEA] bg-[#F7F7F7] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-[#111111]">{p.title}</h4>
                          <span className="px-2 py-0.5 bg-white border border-[#EAEAEA] text-[#111111] text-[10px] font-bold rounded">
                            Pending Review
                          </span>
                        </div>
                        <p className="text-xs text-[#777777] mt-1">
                          {p.locality}, {p.city} • {p.priceDisplay} • Submitted by: {p.ownerName || 'Client'} ({p.ownerPhone || 'N/A'})
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleApproveProperty(p.id, 'approved')}
                          className="px-4 py-2 bg-[#111111] hover:bg-[#303030] text-white text-xs font-semibold uppercase rounded-full shadow-sm transition-colors"
                        >
                          Approve Listing
                        </button>
                        <button
                          onClick={() => handleApproveProperty(p.id, 'rejected')}
                          className="px-4 py-2 bg-white hover:bg-neutral-100 text-[#111111] border border-[#EAEAEA] text-xs font-semibold uppercase rounded-full transition-colors"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: ADD NEW PROPERTY (ADMIN) */}
          {activeTab === 'add_property' && (
            <div className="bg-white rounded-2xl border border-[#EAEAEA] p-5 sm:p-8 shadow-sm space-y-6 max-w-2xl">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#111111] tracking-tight">Direct Admin Property Publish</h2>
                <p className="text-xs text-[#777777] mt-0.5">Instantly publish verified signature properties to the catalog.</p>
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault()
                  const res = await fetch('/api/properties', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      title: newPropTitle,
                      price: parseFloat(newPropPrice),
                      city: newPropCity,
                      locality: newPropLocality,
                      propertyType: newPropType,
                      purpose: newPropPurpose,
                      carpetArea: 2200,
                      bedrooms: 3,
                      bathrooms: 3,
                    }),
                  })
                  if (res.ok) {
                    setActionNotice('Property successfully published by Admin!')
                    setNewPropTitle('')
                    setNewPropPrice('')
                    setNewPropLocality('')
                    loadData()
                    setActiveTab('properties')
                  }
                }}
                className="space-y-4 text-xs"
              >
                <div>
                  <label className="block font-semibold text-[#111111] uppercase mb-1.5">Title</label>
                  <input
                    type="text"
                    required
                    value={newPropTitle}
                    onChange={(e) => setNewPropTitle(e.target.value)}
                    placeholder="e.g. Signature Sea Villa"
                    className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium text-[#111111] focus:outline-none focus:border-[#111111]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-[#111111] uppercase mb-1.5">Price (₹)</label>
                    <input
                      type="number"
                      required
                      value={newPropPrice}
                      onChange={(e) => setNewPropPrice(e.target.value)}
                      placeholder="125000000"
                      className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium text-[#111111] focus:outline-none focus:border-[#111111]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#111111] uppercase mb-1.5">Purpose</label>
                    <select
                      value={newPropPurpose}
                      onChange={(e) => setNewPropPurpose(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium text-[#111111]"
                    >
                      <option value="sale">Sale</option>
                      <option value="rent">Rent</option>
                      <option value="lease">Commercial Lease</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-[#111111] uppercase mb-1.5">City</label>
                    <select
                      value={newPropCity}
                      onChange={(e) => setNewPropCity(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium text-[#111111]"
                    >
                      <option value="Mumbai">Mumbai</option>
                      <option value="Bengaluru">Bengaluru</option>
                      <option value="Hyderabad">Hyderabad</option>
                      <option value="Gurgaon">Gurgaon</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-[#111111] uppercase mb-1.5">Locality</label>
                    <input
                      type="text"
                      required
                      value={newPropLocality}
                      onChange={(e) => setNewPropLocality(e.target.value)}
                      placeholder="e.g. Worli Sea Face"
                      className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium text-[#111111] focus:outline-none focus:border-[#111111]"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full sm:w-auto px-6 py-3 bg-[#111111] hover:bg-[#303030] text-white font-bold uppercase rounded-full shadow-sm transition-colors"
                  >
                    Publish Immediately
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 5: ENQUIRIES */}
          {activeTab === 'enquiries' && (
            <div className="bg-white rounded-2xl border border-[#EAEAEA] p-5 sm:p-8 shadow-sm space-y-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#111111] tracking-tight">Customer Enquiries & CRM Pipeline ({enquiries.length})</h2>
                <p className="text-xs text-[#777777] mt-0.5">Update lead qualification statuses in real-time.</p>
              </div>

              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F7F7F7] text-[#777777] uppercase font-bold border-b border-[#EAEAEA]">
                    <tr>
                      <th className="p-3.5">Customer</th>
                      <th className="p-3.5">Property / Subject</th>
                      <th className="p-3.5">Message</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5">Date</th>
                      <th className="p-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAEAEA]">
                    {enquiries.map((enq) => (
                      <tr key={enq.id} className="hover:bg-[#F7F7F7]/60 transition-colors">
                        <td className="p-3.5 font-bold text-[#111111]">
                          <div className="flex items-center gap-1.5">
                            <span>{enq.name}</span>
                            {enq.source === 'autobot' && (
                              <span className="px-1.5 py-0.5 bg-[#111111] text-white text-[9px] font-bold uppercase rounded">
                                Bot
                              </span>
                            )}
                          </div>
                          <span className="block text-[11px] text-[#777777] font-normal">{enq.phone}</span>
                        </td>
                        <td className="p-3.5 text-[#111111] font-semibold">{enq.property?.title || enq.subject}</td>
                        <td className="p-3.5 text-[#777777] max-w-xs">
                          <p className="truncate">"{enq.message}"</p>
                          {enq.adminReply && (
                            <span className="inline-block mt-1 text-[10px] text-emerald-700 font-semibold">
                              ✓ Replied
                            </span>
                          )}
                        </td>
                        <td className="p-3.5">
                          <select
                            value={enq.status}
                            onChange={(e) => handleUpdateEnquiryStatus(enq.id, e.target.value)}
                            className="px-2.5 py-1 bg-[#F7F7F7] border border-[#EAEAEA] rounded text-xs font-semibold text-[#111111]"
                          >
                            <option value="New">New</option>
                            <option value="Contacted">Contacted</option>
                            <option value="Interested">Interested</option>
                            <option value="Site Visit Scheduled">Site Visit Scheduled</option>
                            <option value="Converted">Converted</option>
                            <option value="Closed">Closed</option>
                          </select>
                        </td>
                        <td className="p-3.5 text-[#777777]">{new Date(enq.createdAt).toLocaleDateString()}</td>
                        <td className="p-3.5 text-right space-x-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedEnquiry(enq)
                              setAdminReplyText('')
                            }}
                            className="px-3 py-1.5 bg-[#111111] hover:bg-[#303030] text-white text-[11px] font-semibold rounded-lg transition-colors"
                          >
                            View & Reply
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteEnquiry(enq.id)}
                            className="p-1.5 bg-white hover:bg-red-50 text-red-600 border border-[#EAEAEA] rounded-lg inline-flex align-middle"
                            title="Delete Enquiry"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Stacked Record Cards */}
              <div className="md:hidden space-y-3">
                {enquiries.map((enq) => (
                  <div key={enq.id} className="p-4 bg-[#F7F7F7] rounded-xl border border-[#EAEAEA] space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h4 className="text-xs font-bold text-[#111111]">{enq.name}</h4>
                          {enq.source === 'autobot' && (
                            <span className="px-1.5 py-0.5 bg-[#111111] text-white text-[9px] font-bold uppercase rounded">
                              Bot
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#777777]">{enq.phone}</p>
                      </div>
                      <select
                        value={enq.status}
                        onChange={(e) => handleUpdateEnquiryStatus(enq.id, e.target.value)}
                        className="px-2 py-1 bg-white border border-[#EAEAEA] rounded text-[10px] font-semibold text-[#111111]"
                      >
                        <option value="New">New</option>
                        <option value="Contacted">Contacted</option>
                        <option value="Interested">Interested</option>
                        <option value="Site Visit Scheduled">Visit Scheduled</option>
                        <option value="Converted">Converted</option>
                        <option value="Closed">Closed</option>
                      </select>
                    </div>
                    <p className="text-xs text-[#111111] font-medium">{enq.property?.title || enq.subject}</p>
                    <p className="text-[11px] text-[#777777] italic">"{enq.message}"</p>
                    <div className="flex items-center justify-between pt-2 border-t border-[#EAEAEA]">
                      <p className="text-[10px] text-[#777777]">
                        {new Date(enq.createdAt).toLocaleDateString()} {enq.adminReply ? '• ✓ Replied' : ''}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedEnquiry(enq)
                          setAdminReplyText('')
                        }}
                        className="px-3 py-1 bg-[#111111] text-white text-[11px] font-semibold rounded-lg"
                      >
                        View & Reply
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: APPOINTMENTS */}
          {activeTab === 'appointments' && (
            <div className="bg-white rounded-2xl border border-[#EAEAEA] p-5 sm:p-8 shadow-sm space-y-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#111111] tracking-tight">Scheduled Property Visits ({appointments.length})</h2>
                <p className="text-xs text-[#777777] mt-0.5">Coordinate client inspection tours with designated luxury advisors.</p>
              </div>

              <div className="space-y-4">
                {appointments.map((app) => (
                  <div key={app.id} className="p-4 sm:p-5 rounded-xl border border-[#EAEAEA] bg-[#F7F7F7] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-[#111111]">{app.property?.title}</span>
                        <span className={`px-2.5 py-0.5 rounded text-[10px] font-semibold uppercase ${
                          app.status === 'Confirmed' ? 'bg-[#111111] text-white' : 'bg-white border border-[#EAEAEA] text-[#111111]'
                        }`}>
                          {app.status}
                        </span>
                      </div>
                      <p className="text-xs text-[#111111] mt-1">
                        Client: <strong className="font-bold">{app.clientName}</strong> ({app.clientPhone})
                      </p>
                      <p className="text-xs text-[#777777] mt-0.5">
                        Inspection Date: <strong className="text-[#111111]">{app.date}</strong> at <strong className="text-[#111111]">{app.timeSlot}</strong>
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {app.status !== 'Confirmed' && (
                        <button
                          onClick={() => handleUpdateAppointmentStatus(app.id, 'Confirmed')}
                          className="px-3.5 py-1.5 bg-[#111111] hover:bg-[#303030] text-white text-xs font-semibold uppercase rounded-full transition-colors"
                        >
                          Confirm Visit
                        </button>
                      )}
                      {app.status !== 'Completed' && (
                        <button
                          onClick={() => handleUpdateAppointmentStatus(app.id, 'Completed')}
                          className="px-3.5 py-1.5 bg-white hover:bg-[#F7F7F7] text-[#111111] border border-[#EAEAEA] text-xs font-semibold uppercase rounded-full transition-colors"
                        >
                          Mark Completed
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteAppointment(app.id)}
                        className="p-2 bg-white hover:bg-red-50 text-red-600 border border-[#EAEAEA] rounded-full transition-colors"
                        title="Delete Visit"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: REGISTERED USERS */}
          {activeTab === 'users' && (
            <div className="bg-white rounded-2xl border border-[#EAEAEA] p-5 sm:p-8 shadow-sm space-y-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#111111] tracking-tight">
                  Registered Customers & Users ({users.length})
                </h2>
                <p className="text-xs text-[#777777] mt-0.5">
                  View all registered accounts, activity counts, block/unblock access, or remove users.
                </p>
              </div>

              {users.length === 0 ? (
                <p className="text-xs text-[#777777]">No registered users found.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#F7F7F7] text-[#777777] uppercase font-bold border-b border-[#EAEAEA]">
                      <tr>
                        <th className="p-3.5">User</th>
                        <th className="p-3.5">Contact</th>
                        <th className="p-3.5">City</th>
                        <th className="p-3.5">Activity</th>
                        <th className="p-3.5">Status</th>
                        <th className="p-3.5">Joined</th>
                        <th className="p-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EAEAEA]">
                      {users.map((u) => (
                        <tr key={u.id} className="hover:bg-[#F7F7F7]/60 transition-colors">
                          <td className="p-3.5 font-bold text-[#111111]">
                            {u.fullName || 'Unnamed User'}
                            <span className="block text-[10px] text-[#777777] font-normal uppercase">{u.role}</span>
                          </td>
                          <td className="p-3.5 text-[#111111]">
                            <span className="font-medium block">{u.phone}</span>
                            {u.email && <span className="text-[11px] text-[#777777]">{u.email}</span>}
                          </td>
                          <td className="p-3.5 text-[#777777]">{u.profile?.city || '—'}</td>
                          <td className="p-3.5 text-[11px] text-[#555555]">
                            {u._count?.enquiries || 0} Enquiries • {u._count?.appointments || 0} Visits • {u._count?.properties || 0} Listings
                          </td>
                          <td className="p-3.5">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                u.isBlocked
                                  ? 'bg-red-100 text-red-700'
                                  : u.isVerified
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-[#F7F7F7] text-[#111111] border border-[#EAEAEA]'
                              }`}
                            >
                              {u.isBlocked ? 'Blocked' : u.isVerified ? 'Verified' : 'Active'}
                            </span>
                          </td>
                          <td className="p-3.5 text-[#777777]">{new Date(u.createdAt).toLocaleDateString()}</td>
                          <td className="p-3.5 text-right space-x-2">
                            <button
                              type="button"
                              onClick={() => handleToggleUserBlock(u.id, !u.isBlocked)}
                              className="px-2.5 py-1 bg-[#F7F7F7] hover:bg-[#EAEAEA] border border-[#EAEAEA] rounded-lg text-[11px] font-semibold text-[#111111]"
                            >
                              {u.isBlocked ? 'Unblock' : 'Block'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteUser(u.id)}
                              className="p-1.5 bg-white hover:bg-red-50 text-red-600 border border-[#EAEAEA] rounded-lg inline-flex align-middle"
                              title="Delete User"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 7: SETTINGS */}
          {activeTab === 'settings' && (
            <form onSubmit={handleSaveSettings} className="bg-white rounded-2xl border border-[#EAEAEA] p-5 sm:p-8 shadow-sm space-y-6 max-w-3xl">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#111111] tracking-tight">Company Details, Contact & Terms</h2>
                <p className="text-xs text-[#777777] mt-0.5">Changes update the live Contact Us page, Footer, and Terms & Conditions across the platform.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-semibold text-[#111111] uppercase mb-1.5">Company Name</label>
                  <input
                    type="text"
                    value={settingsForm.companyName}
                    onChange={(e) => setSettingsForm({ ...settingsForm, companyName: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium text-[#111111]"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#111111] uppercase mb-1.5">Brand Tagline</label>
                  <input
                    type="text"
                    value={settingsForm.tagline}
                    onChange={(e) => setSettingsForm({ ...settingsForm, tagline: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium text-[#111111]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold text-[#111111] uppercase mb-1.5">Company Logo URL / Upload</label>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                    {settingsForm.logoUrl && (
                      <div className="h-11 px-3 rounded-xl border border-[#EAEAEA] bg-[#F7F7F7] flex items-center justify-center shrink-0">
                        <img src={settingsForm.logoUrl} alt="Company logo" className="h-7 w-auto object-contain" />
                      </div>
                    )}
                    <input
                      type="text"
                      value={settingsForm.logoUrl}
                      onChange={(e) => setSettingsForm({ ...settingsForm, logoUrl: e.target.value })}
                      placeholder="/logo.svg or https://..."
                      className="flex-1 w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium text-[#111111]"
                    />
                    <label className="px-4 py-2.5 bg-[#F7F7F7] hover:bg-[#EAEAEA] border border-[#EAEAEA] rounded-xl font-semibold cursor-pointer shrink-0">
                      {uploadingLogo ? 'Uploading...' : 'Upload Logo'}
                      <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-[#111111] uppercase mb-1.5">Primary Phone</label>
                  <input
                    type="text"
                    value={settingsForm.phone}
                    onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium text-[#111111]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#111111] uppercase mb-1.5">WhatsApp Concierge Number</label>
                  <input
                    type="text"
                    value={settingsForm.whatsappNumber}
                    onChange={(e) => setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium text-[#111111]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#111111] uppercase mb-1.5">Support / Contact Email</label>
                  <input
                    type="email"
                    value={settingsForm.email}
                    onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium text-[#111111]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#111111] uppercase mb-1.5">Office Hours</label>
                  <input
                    type="text"
                    value={settingsForm.officeHours}
                    onChange={(e) => setSettingsForm({ ...settingsForm, officeHours: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium text-[#111111]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold text-[#111111] uppercase mb-1.5">Official Address</label>
                  <input
                    type="text"
                    value={settingsForm.address}
                    onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium text-[#111111]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#111111] uppercase mb-1.5">Instagram URL</label>
                  <input
                    type="text"
                    value={settingsForm.instagramUrl}
                    onChange={(e) => setSettingsForm({ ...settingsForm, instagramUrl: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium text-[#111111]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#111111] uppercase mb-1.5">LinkedIn URL</label>
                  <input
                    type="text"
                    value={settingsForm.linkedinUrl}
                    onChange={(e) => setSettingsForm({ ...settingsForm, linkedinUrl: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium text-[#111111]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold text-[#111111] uppercase mb-1.5">Terms & Conditions</label>
                  <textarea
                    rows={6}
                    value={settingsForm.termsAndConditions}
                    onChange={(e) => setSettingsForm({ ...settingsForm, termsAndConditions: e.target.value })}
                    placeholder="Enter your platform Terms & Conditions..."
                    className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium text-[#111111] leading-relaxed"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold text-[#111111] uppercase mb-1.5">Privacy Policy</label>
                  <textarea
                    rows={4}
                    value={settingsForm.privacyPolicy}
                    onChange={(e) => setSettingsForm({ ...settingsForm, privacyPolicy: e.target.value })}
                    placeholder="Enter your Privacy Policy..."
                    className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium text-[#111111] leading-relaxed"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={savingSettings}
                className="px-6 py-2.5 bg-[#111111] hover:bg-[#303030] disabled:opacity-50 text-white text-xs font-semibold uppercase rounded-full shadow-sm transition-colors"
              >
                {savingSettings ? 'Saving...' : 'Save Global Settings'}
              </button>
            </form>
          )}
        </main>
      </div>

      {/* Enquiry Detail & Reply Modal */}
      {selectedEnquiry && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedEnquiry(null)}
        >
          <div
            className="bg-white rounded-2xl border border-[#EAEAEA] max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#EAEAEA] pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-extrabold text-[#111111]">{selectedEnquiry.name}</h3>
                  {selectedEnquiry.source === 'autobot' && (
                    <span className="px-2 py-0.5 bg-[#111111] text-white text-[10px] font-bold uppercase rounded">
                      Auto-Bot Lead
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#777777] mt-0.5">
                  {selectedEnquiry.phone} {selectedEnquiry.email ? `• ${selectedEnquiry.email}` : ''}
                </p>
                <p className="text-xs font-semibold text-[#111111] mt-1">
                  Property: {selectedEnquiry.property?.title || selectedEnquiry.subject}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEnquiry(null)}
                className="p-1.5 rounded-lg hover:bg-[#F7F7F7] text-[#777777]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Direct Contact Quick Actions */}
            <div className="flex flex-wrap gap-2">
              <a
                href={`tel:${selectedEnquiry.phone}`}
                className="px-3.5 py-2 bg-[#F7F7F7] hover:bg-[#EAEAEA] border border-[#EAEAEA] rounded-lg text-xs font-semibold text-[#111111]"
              >
                Call Customer
              </a>
              <a
                href={`https://wa.me/${selectedEnquiry.phone.replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg text-xs font-semibold text-emerald-800"
              >
                WhatsApp Customer
              </a>
              {selectedEnquiry.email && (
                <a
                  href={`mailto:${selectedEnquiry.email}`}
                  className="px-3.5 py-2 bg-[#F7F7F7] hover:bg-[#EAEAEA] border border-[#EAEAEA] rounded-lg text-xs font-semibold text-[#111111]"
                >
                  Email Customer
                </a>
              )}
            </div>

            {/* Auto-Bot Buying Profile */}
            {selectedEnquiry.botTranscript && (() => {
              try {
                const parsed = JSON.parse(selectedEnquiry.botTranscript)
                if (!Array.isArray(parsed) || parsed.length === 0) return null
                return (
                  <div className="p-4 bg-[#F7F7F7] rounded-xl border border-[#EAEAEA] space-y-2">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#777777]">
                      Auto-Bot Collected Buying Profile
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {parsed.map((item: any, idx: number) => (
                        <div key={idx} className="bg-white p-2.5 rounded-lg border border-[#EAEAEA]">
                          <p className="text-[10px] text-[#777777] font-semibold">{item.question}</p>
                          <p className="text-xs font-bold text-[#111111] mt-0.5">{item.answer}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              } catch {
                return null
              }
            })()}

            {/* Conversation Thread */}
            <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#777777]">
                Enquiry Conversation
              </p>
              {(selectedEnquiry.messages && selectedEnquiry.messages.length > 0
                ? selectedEnquiry.messages
                : [{ id: 'init', sender: 'customer', message: selectedEnquiry.message, createdAt: selectedEnquiry.createdAt }]
              ).map((msg: any) => (
                <div
                  key={msg.id}
                  className={`p-3 rounded-xl text-xs whitespace-pre-line ${
                    msg.sender === 'admin'
                      ? 'bg-[#111111] text-white ml-6'
                      : msg.sender === 'bot'
                      ? 'bg-[#F0F0F0] text-[#333333] border border-[#EAEAEA]'
                      : 'bg-[#F7F7F7] text-[#111111] border border-[#EAEAEA] mr-6'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] opacity-70 mb-1">
                    <span className="font-bold uppercase">
                      {msg.sender === 'admin' ? 'Admin Reply' : msg.sender === 'bot' ? 'Auto-Bot Summary' : selectedEnquiry.name}
                    </span>
                    <span>{new Date(msg.createdAt).toLocaleString()}</span>
                  </div>
                  <p>{msg.message}</p>
                </div>
              ))}
            </div>

            {/* Admin Reply Box */}
            <form onSubmit={handleSendEnquiryReply} className="space-y-3 border-t border-[#EAEAEA] pt-4">
              <label className="block text-xs font-bold uppercase text-[#111111]">
                Send Reply to Customer
              </label>
              <textarea
                rows={3}
                value={adminReplyText}
                onChange={(e) => setAdminReplyText(e.target.value)}
                placeholder="Write your reply (visible in the customer's My Enquiries dashboard)..."
                className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs text-[#111111]"
                required
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedEnquiry(null)}
                  className="px-4 py-2 bg-[#F7F7F7] text-[#111111] text-xs font-semibold rounded-lg"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={sendingReply || !adminReplyText.trim()}
                  className="px-5 py-2 bg-[#111111] hover:bg-[#303030] disabled:opacity-50 text-white text-xs font-semibold rounded-lg"
                >
                  {sendingReply ? 'Sending...' : 'Send Reply'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Edit Property Modal */}
      {editingProperty && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setEditingProperty(null)}
        >
          <form
            onSubmit={handleUpdateProperty}
            className="bg-white rounded-2xl border border-[#EAEAEA] max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-2xl text-xs"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-3">
              <h3 className="text-base font-extrabold text-[#111111]">Edit Property</h3>
              <button
                type="button"
                onClick={() => setEditingProperty(null)}
                className="p-1.5 rounded-lg hover:bg-[#F7F7F7] text-[#777777]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block font-semibold text-[#111111] uppercase mb-1">Title</label>
                <input
                  type="text"
                  value={editingProperty.title || ''}
                  onChange={(e) => setEditingProperty({ ...editingProperty, title: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl"
                  required
                />
              </div>
              <div>
                <label className="block font-semibold text-[#111111] uppercase mb-1">Numeric Price</label>
                <input
                  type="number"
                  value={editingProperty.price ?? ''}
                  onChange={(e) => setEditingProperty({ ...editingProperty, price: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl"
                  required
                />
              </div>
              <div>
                <label className="block font-semibold text-[#111111] uppercase mb-1">Display Price</label>
                <input
                  type="text"
                  value={editingProperty.priceDisplay || ''}
                  onChange={(e) => setEditingProperty({ ...editingProperty, priceDisplay: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#111111] uppercase mb-1">Bedrooms</label>
                <input
                  type="number"
                  value={editingProperty.bedrooms ?? 0}
                  onChange={(e) => setEditingProperty({ ...editingProperty, bedrooms: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#111111] uppercase mb-1">Carpet Area (sq.ft)</label>
                <input
                  type="number"
                  value={editingProperty.carpetArea ?? 0}
                  onChange={(e) => setEditingProperty({ ...editingProperty, carpetArea: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#111111] uppercase mb-1">Status</label>
                <select
                  value={editingProperty.status || 'approved'}
                  onChange={(e) => setEditingProperty({ ...editingProperty, status: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl"
                >
                  <option value="approved">approved</option>
                  <option value="pending">pending</option>
                  <option value="rejected">rejected</option>
                </select>
              </div>
              <div className="flex items-center gap-4 pt-5">
                <label className="flex items-center gap-1.5 font-semibold">
                  <input
                    type="checkbox"
                    checked={Boolean(editingProperty.isFeatured)}
                    onChange={(e) => setEditingProperty({ ...editingProperty, isFeatured: e.target.checked })}
                  />
                  Featured
                </label>
                <label className="flex items-center gap-1.5 font-semibold">
                  <input
                    type="checkbox"
                    checked={Boolean(editingProperty.isVerified)}
                    onChange={(e) => setEditingProperty({ ...editingProperty, isVerified: e.target.checked })}
                  />
                  Verified
                </label>
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-[#111111] uppercase mb-1">Description</label>
                <textarea
                  rows={3}
                  value={editingProperty.description || ''}
                  onChange={(e) => setEditingProperty({ ...editingProperty, description: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[#EAEAEA]">
              <button
                type="button"
                onClick={() => setEditingProperty(null)}
                className="px-4 py-2 bg-[#F7F7F7] text-[#111111] font-semibold rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingProperty}
                className="px-5 py-2 bg-[#111111] hover:bg-[#303030] disabled:opacity-50 text-white font-semibold rounded-lg"
              >
                {savingProperty ? 'Saving...' : 'Save Property Changes'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
