'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import { useWishlist } from '@/context/WishlistContext'
import { ShareButton } from '@/components/common/ShareButton'
import {
  LayoutDashboard,
  Building,
  MessageSquare,
  Calendar,
  Heart,
  Settings,
  Plus,
  LogOut,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  ChevronRight,
} from 'lucide-react'

export default function UserDashboardPage() {
  const router = useRouter()
  const { user, isLoading, logout, openAuthModal, refreshUser } = useAuth()
  const { wishlistIds } = useWishlist()

  const [activeTab, setActiveTab] = useState<
    | 'overview'
    | 'properties'
    | 'enquiries'
    | 'appointments'
    | 'wishlist'
    | 'settings'
  >('overview')

  const [myProperties, setMyProperties] = useState<any[]>([])
  const [myEnquiries, setMyEnquiries] = useState<any[]>([])
  const [myAppointments, setMyAppointments] = useState<any[]>([])
  const [loadingData, setLoadingData] = useState(false)

  // Profile edit state
  const [profileName, setProfileName] = useState('')
  const [profileCity, setProfileCity] = useState('')
  const [profileLocation, setProfileLocation] = useState('')
  const [profileEmail, setProfileEmail] = useState('')
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [savingProfile, setSavingProfile] = useState(false)
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({})
  const [sendingCustomerReply, setSendingCustomerReply] = useState<string | null>(null)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      const tab = params.get('tab')
      if (tab && ['overview', 'properties', 'enquiries', 'appointments', 'wishlist', 'settings'].includes(tab)) {
        setActiveTab(tab as any)
      }
    }
  }, [])

  useEffect(() => {
    if (!isLoading && !user) {
      openAuthModal('Please log in with mobile OTP to access your dashboard')
    }
  }, [user, isLoading])

  useEffect(() => {
    if (user) {
      setProfileName(user.fullName || '')
      setProfileCity(user.city || 'Mumbai')
      setProfileLocation(user.preferredLocation || '')
      setProfileEmail(user.email || '')

      const loadUserData = async () => {
        setLoadingData(true)
        try {
          const enqRes = await fetch('/api/enquiries')
          if (enqRes.ok) {
            const data = await enqRes.json()
            setMyEnquiries(data.enquiries || [])
          }

          const appRes = await fetch('/api/appointments')
          if (appRes.ok) {
            const data = await appRes.json()
            setMyAppointments(data.appointments || [])
          }

          const propRes = await fetch('/api/properties?mine=true')
          if (propRes.ok) {
            const data = await propRes.json()
            setMyProperties(data.properties || [])
          }
        } catch (e) {
          console.error(e)
        } finally {
          setLoadingData(false)
        }
      }

      loadUserData()
    }
  }, [user])

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-xs text-muted">Loading your client studio...</p>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center">
        <ShieldCheck className="w-12 h-12 text-primary mx-auto mb-4 stroke-[1.5]" />
        <h2 className="text-xl font-bold text-primary font-sans">Authentication Required</h2>
        <p className="text-xs text-muted mt-2 mb-6">
          Access your personal concierge dashboard, booked visits, and property portfolio.
        </p>
        <button
          onClick={() => openAuthModal('Log in to access your dashboard')}
          className="w-full py-3 bg-primary hover:bg-[#303030] text-white text-xs font-semibold rounded-full shadow-sm"
        >
          Sign In with Mobile OTP
        </button>
      </div>
    )
  }

  const navItems = [
    { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
    { id: 'enquiries', label: 'My Inquiries', icon: MessageSquare, badge: myEnquiries.length },
    { id: 'appointments', label: 'Scheduled Visits', icon: Calendar, badge: myAppointments.length },
    { id: 'properties', label: 'My Listed Properties', icon: Building, badge: myProperties.length },
    { id: 'wishlist', label: 'Saved Wishlist', icon: Heart, badge: wishlistIds.length },
    { id: 'settings', label: 'Account Profile', icon: Settings },
  ]

  return (
    <div className="bg-background-alt min-h-screen py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Header Card */}
        <div className="bg-white rounded-3xl border border-border p-5 sm:p-8 shadow-sm mb-6 sm:mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-primary text-white flex items-center justify-center font-bold text-lg uppercase flex-shrink-0">
              {user.fullName ? user.fullName.charAt(0) : 'U'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-2xl font-bold font-sans text-primary">
                  {user.fullName || 'Hevan Client'}
                </h1>
                <span className="px-2 py-0.5 bg-[#F5F5F5] text-charcoal text-[10px] font-bold uppercase rounded-md border border-border">
                  Verified Client
                </span>
              </div>
              <p className="text-xs text-muted mt-0.5">{user.phone} • {user.email || 'Email not linked'}</p>
              <p className="text-[11px] text-muted mt-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-muted" />
                {user.city || 'Mumbai'}, {user.preferredLocation || 'Prime Corridors'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <ShareButton
              variant="pill"
              label="Share Site"
              url="https://heaven-propertiy.vercel.app"
              title="Hevan Property | Luxury Real Estate & Management Platform"
              text="Find a Place You'll Love to Call Home. Explore curated luxury properties."
            />
            <Link
              href="/list-property"
              className="px-5 py-2.5 bg-primary hover:bg-[#303030] text-white text-xs font-semibold rounded-full transition-all shadow-sm flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>List Property</span>
            </Link>
            <button
              onClick={logout}
              className="p-2.5 text-muted hover:text-red-600 hover:bg-[#F5F5F5] border border-border rounded-full transition-colors"
              title="Log Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mobile Horizontal Tabs */}
        <div className="lg:hidden flex items-center gap-2 overflow-x-auto pb-4 mb-4 scrollbar-none">
          {navItems.map((item) => {
            const active = activeTab === item.id
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
                  active
                    ? 'bg-primary text-white border-primary shadow-sm'
                    : 'bg-white text-charcoal border-border hover:bg-[#F9F9F9]'
                }`}
              >
                {item.label} {item.badge !== undefined && item.badge > 0 ? `(${item.badge})` : ''}
              </button>
            )
          })}
        </div>

        {/* Dashboard Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          {/* Desktop Navigation Sidebar */}
          <div className="hidden lg:block lg:col-span-3 bg-white rounded-3xl border border-border p-3 shadow-sm space-y-1">
            {navItems.map((tab) => {
              const Icon = tab.icon
              const active = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-xs font-semibold transition-all text-left ${
                    active
                      ? 'bg-primary text-white shadow-sm'
                      : 'text-charcoal hover:bg-[#F7F7F7]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </div>
                  {tab.badge !== undefined && tab.badge > 0 && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        active ? 'bg-white text-primary' : 'bg-[#F0F0F0] text-charcoal'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          {/* Main Content Pane */}
          <div className="lg:col-span-9 space-y-6">
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* Metric Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                  <div className="bg-white p-4 sm:p-5 rounded-2xl border border-border shadow-sm">
                    <span className="text-[10px] sm:text-[11px] font-bold text-muted uppercase">Wishlist Items</span>
                    <p className="text-xl sm:text-2xl font-extrabold text-primary mt-1">{wishlistIds.length}</p>
                    <Link href="/wishlist" className="text-[11px] text-charcoal hover:underline font-semibold mt-2 inline-block">
                      View Wishlist →
                    </Link>
                  </div>
                  <div className="bg-white p-4 sm:p-5 rounded-2xl border border-border shadow-sm">
                    <span className="text-[10px] sm:text-[11px] font-bold text-muted uppercase">Inquiries</span>
                    <p className="text-xl sm:text-2xl font-extrabold text-primary mt-1">{myEnquiries.length}</p>
                    <button onClick={() => setActiveTab('enquiries')} className="text-[11px] text-charcoal hover:underline font-semibold mt-2 inline-block">
                      View Messages →
                    </button>
                  </div>
                  <div className="bg-white p-4 sm:p-5 rounded-2xl border border-border shadow-sm">
                    <span className="text-[10px] sm:text-[11px] font-bold text-muted uppercase">Booked Visits</span>
                    <p className="text-xl sm:text-2xl font-extrabold text-primary mt-1">{myAppointments.length}</p>
                    <button onClick={() => setActiveTab('appointments')} className="text-[11px] text-charcoal hover:underline font-semibold mt-2 inline-block">
                      Schedule Details →
                    </button>
                  </div>
                  <div className="bg-white p-4 sm:p-5 rounded-2xl border border-border shadow-sm">
                    <span className="text-[10px] sm:text-[11px] font-bold text-muted uppercase">Submissions</span>
                    <p className="text-xl sm:text-2xl font-extrabold text-primary mt-1">{myProperties.length}</p>
                    <Link href="/list-property" className="text-[11px] text-charcoal hover:underline font-semibold mt-2 inline-block">
                      Submit Listing →
                    </Link>
                  </div>
                </div>

                {/* Upcoming Visits Preview */}
                <div className="bg-white rounded-3xl border border-border p-5 sm:p-6 shadow-sm">
                  <h3 className="text-sm sm:text-base font-bold text-primary font-sans mb-4">
                    Upcoming Scheduled Property Visits
                  </h3>
                  {myAppointments.length === 0 ? (
                    <p className="text-xs text-muted">No site visits scheduled yet. Browse properties to book a private tour.</p>
                  ) : (
                    <div className="space-y-3">
                      {myAppointments.map((app) => (
                        <div key={app.id} className="p-4 rounded-2xl bg-[#F9F9F9] border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div>
                            <span className="text-xs font-bold text-charcoal">{app.property?.title}</span>
                            <p className="text-xs text-muted flex items-center gap-1.5 mt-0.5">
                              <Calendar className="w-3.5 h-3.5" /> Date: {app.date} ({app.timeSlot})
                            </p>
                          </div>
                          <span className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase w-fit bg-white border border-border text-charcoal">
                            {app.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Recent Enquiries Preview */}
                <div className="bg-white rounded-3xl border border-border p-5 sm:p-6 shadow-sm">
                  <h3 className="text-sm sm:text-base font-bold text-primary font-sans mb-4">
                    Recent Inquiries & Communications
                  </h3>
                  {myEnquiries.length === 0 ? (
                    <p className="text-xs text-muted">You haven't sent any inquiries yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {myEnquiries.map((enq) => (
                        <div key={enq.id} className="p-4 rounded-2xl bg-[#F9F9F9] border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div>
                            <span className="text-xs font-bold text-charcoal">{enq.property?.title || enq.subject}</span>
                            <p className="text-xs text-muted mt-0.5 line-clamp-1 italic font-light">"{enq.message}"</p>
                          </div>
                          <span className="px-2.5 py-1 bg-white border border-border rounded-md text-[10px] font-bold uppercase w-fit">
                            {enq.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Enquiries Tab */}
            {activeTab === 'enquiries' && (
              <div className="bg-white rounded-3xl border border-border p-5 sm:p-8 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-primary font-sans">
                      My Property Enquiries & Replies ({myEnquiries.length})
                    </h3>
                    <p className="text-xs text-muted">Track your property queries, Auto-Bot summaries, and Admin replies.</p>
                  </div>
                </div>
                {myEnquiries.length === 0 ? (
                  <p className="text-xs text-muted">No inquiries recorded yet.</p>
                ) : (
                  <div className="space-y-4">
                    {myEnquiries.map((enq) => {
                      const handleSendFollowUp = async (e: React.FormEvent) => {
                        e.preventDefault()
                        const text = (replyDrafts[enq.id] || '').trim()
                        if (!text) return
                        setSendingCustomerReply(enq.id)
                        try {
                          const res = await fetch('/api/enquiries', {
                            method: 'PATCH',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ id: enq.id, customerReply: text }),
                          })
                          const data = await res.json()
                          if (res.ok && data.enquiry) {
                            setMyEnquiries((prev) =>
                              prev.map((item) => (item.id === enq.id ? data.enquiry : item))
                            )
                            setReplyDrafts((prev) => ({ ...prev, [enq.id]: '' }))
                          }
                        } catch (err) {
                          console.error(err)
                        } finally {
                          setSendingCustomerReply(null)
                        }
                      }

                      return (
                        <div key={enq.id} className="p-4 sm:p-5 rounded-2xl border border-border bg-[#F9F9F9] space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              {enq.property?.slug ? (
                                <Link
                                  href={`/property/${enq.property.slug}`}
                                  className="text-xs sm:text-sm font-bold text-primary hover:underline"
                                >
                                  {enq.property.title}
                                </Link>
                              ) : (
                                <span className="text-xs sm:text-sm font-bold text-charcoal">
                                  {enq.subject || 'General Enquiry'}
                                </span>
                              )}
                              <p className="text-[10px] text-muted mt-0.5">
                                Submitted on {new Date(enq.createdAt).toLocaleDateString()}
                                {enq.source === 'autobot' ? ' • Via Property Auto-Bot' : ''}
                              </p>
                            </div>
                            <span className="px-2.5 py-0.5 bg-primary text-white text-[10px] font-bold uppercase rounded-md">
                              {enq.status}
                            </span>
                          </div>

                          {/* Conversation Thread */}
                          <div className="space-y-2 pt-1">
                            {(enq.messages && enq.messages.length > 0
                              ? enq.messages
                              : [{ id: 'init', sender: 'customer', message: enq.message, createdAt: enq.createdAt }]
                            ).map((msg: any) => (
                              <div
                                key={msg.id}
                                className={`p-3 rounded-xl text-xs whitespace-pre-line ${
                                  msg.sender === 'admin'
                                    ? 'bg-[#111111] text-white'
                                    : msg.sender === 'bot'
                                    ? 'bg-white border border-border text-charcoal'
                                    : 'bg-white border border-border text-charcoal'
                                }`}
                              >
                                <div className="flex items-center justify-between text-[10px] opacity-70 mb-1">
                                  <span className="font-bold uppercase">
                                    {msg.sender === 'admin'
                                      ? 'Admin Reply'
                                      : msg.sender === 'bot'
                                      ? 'Auto-Bot Summary'
                                      : 'Your Message'}
                                  </span>
                                  <span>{new Date(msg.createdAt).toLocaleString()}</span>
                                </div>
                                <p>{msg.message}</p>
                              </div>
                            ))}
                          </div>

                          {/* Customer Follow-up Reply */}
                          <form onSubmit={handleSendFollowUp} className="flex gap-2 pt-1">
                            <input
                              type="text"
                              value={replyDrafts[enq.id] || ''}
                              onChange={(e) =>
                                setReplyDrafts((prev) => ({ ...prev, [enq.id]: e.target.value }))
                              }
                              placeholder="Send a follow-up message to Admin..."
                              className="flex-1 px-3 py-2 bg-white border border-border rounded-xl text-xs text-charcoal"
                            />
                            <button
                              type="submit"
                              disabled={sendingCustomerReply === enq.id || !(replyDrafts[enq.id] || '').trim()}
                              className="px-4 py-2 bg-primary hover:bg-[#303030] disabled:opacity-50 text-white text-xs font-semibold rounded-xl transition-colors"
                            >
                              {sendingCustomerReply === enq.id ? 'Sending...' : 'Reply'}
                            </button>
                          </form>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Appointments Tab */}
            {activeTab === 'appointments' && (
              <div className="bg-white rounded-3xl border border-border p-5 sm:p-8 shadow-sm space-y-4">
                <h3 className="text-base sm:text-lg font-bold text-primary font-sans">
                  Scheduled Property Visits ({myAppointments.length})
                </h3>
                {myAppointments.length === 0 ? (
                  <p className="text-xs text-muted">No visits scheduled.</p>
                ) : (
                  <div className="space-y-3">
                    {myAppointments.map((app) => (
                      <div key={app.id} className="p-4 sm:p-5 rounded-2xl border border-border bg-[#F9F9F9] space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-charcoal">{app.property?.title}</span>
                          <span className="px-2.5 py-0.5 bg-white border border-border text-[10px] font-bold uppercase rounded-md">
                            {app.status}
                          </span>
                        </div>
                        <p className="text-xs text-muted">
                          Scheduled for: <strong className="text-charcoal font-semibold">{app.date}</strong> ({app.timeSlot})
                        </p>
                        {app.note && <p className="text-xs text-muted font-light">Note: {app.note}</p>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Listed Properties Tab */}
            {activeTab === 'properties' && (
              <div className="bg-white rounded-3xl border border-border p-5 sm:p-8 shadow-sm space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-base sm:text-lg font-bold text-primary font-sans">
                    My Listed Properties ({myProperties.length})
                  </h3>
                  <Link
                    href="/list-property"
                    className="px-4 py-2 bg-primary text-white text-xs font-semibold rounded-full flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>List New</span>
                  </Link>
                </div>

                {myProperties.length === 0 ? (
                  <div className="p-8 text-center bg-[#F9F9F9] rounded-2xl border border-border">
                    <Building className="w-8 h-8 text-muted mx-auto mb-2" />
                    <p className="text-xs text-muted mb-4 font-light">You have not submitted any properties yet.</p>
                    <Link
                      href="/list-property"
                      className="px-5 py-2.5 bg-primary text-white text-xs font-semibold rounded-full inline-block"
                    >
                      Submit Property
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {myProperties.map((prop) => (
                      <div key={prop.id} className="p-4 rounded-2xl border border-border bg-[#F9F9F9] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <Link href={`/property/${prop.slug}`} className="text-xs font-bold text-charcoal hover:underline">
                            {prop.title}
                          </Link>
                          <p className="text-[11px] text-muted">{prop.locality}, {prop.city} • {prop.priceDisplay}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-0.5 bg-white border border-border rounded-md text-[10px] font-bold uppercase w-fit">
                            {prop.status}
                          </span>
                          <button
                            type="button"
                            onClick={async () => {
                              if (!confirm('Delete this property listing?')) return
                              const res = await fetch(`/api/properties/${prop.id}`, { method: 'DELETE' })
                              if (res.ok) {
                                setMyProperties((prev) => prev.filter((item) => item.id !== prop.id))
                              }
                            }}
                            className="px-2.5 py-1 bg-white hover:bg-red-50 text-red-600 border border-border rounded-md text-[10px] font-semibold"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Wishlist Tab Shortcut */}
            {activeTab === 'wishlist' && (
              <div className="bg-white rounded-3xl border border-border p-8 shadow-sm text-center">
                <Heart className="w-10 h-10 text-primary mx-auto mb-3 stroke-[1.75]" />
                <h3 className="text-base sm:text-lg font-bold text-primary font-sans">
                  Saved Wishlist ({wishlistIds.length})
                </h3>
                <p className="text-xs text-muted mt-1 mb-6 font-light">
                  Compare properties side-by-side or manage saved items in the dedicated Wishlist Studio.
                </p>
                <Link
                  href="/wishlist"
                  className="px-6 py-2.5 bg-primary text-white text-xs font-semibold rounded-full inline-block hover:bg-[#303030]"
                >
                  Open Wishlist Studio
                </Link>
              </div>
            )}

            {/* Settings Tab */}
            {activeTab === 'settings' && (
              <div className="bg-white rounded-3xl border border-border p-5 sm:p-8 shadow-sm space-y-6">
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-primary font-sans">Account Profile</h3>
                  <p className="text-xs text-muted font-light">Manage your contact particulars and preferred micro-markets.</p>
                </div>

                {saveSuccess && (
                  <div className="p-3 bg-[#F9F9F9] border border-border text-charcoal text-xs rounded-xl flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-primary" />
                    <span>Profile settings updated successfully.</span>
                  </div>
                )}

                <div className="space-y-4 text-xs">
                  <div>
                    <label className="block font-bold text-charcoal uppercase mb-1">Full Name</label>
                    <input
                      type="text"
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#F9F9F9] border border-border rounded-xl font-medium focus:outline-none focus:border-primary"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-charcoal uppercase mb-1">Verified Mobile (Locked)</label>
                    <input
                      type="text"
                      disabled
                      value={user.phone}
                      className="w-full px-3.5 py-2.5 bg-[#F0F0F0] border border-border rounded-xl text-muted font-mono"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-charcoal uppercase mb-1">Email Address</label>
                    <input
                      type="email"
                      value={profileEmail}
                      onChange={(e) => setProfileEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#F9F9F9] border border-border rounded-xl font-medium focus:outline-none focus:border-primary"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold text-charcoal uppercase mb-1">City</label>
                      <input
                        type="text"
                        value={profileCity}
                        onChange={(e) => setProfileCity(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#F9F9F9] border border-border rounded-xl font-medium focus:outline-none focus:border-primary"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-charcoal uppercase mb-1">Preferred Locality</label>
                      <input
                        type="text"
                        value={profileLocation}
                        onChange={(e) => setProfileLocation(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#F9F9F9] border border-border rounded-xl font-medium focus:outline-none focus:border-primary"
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={savingProfile}
                    onClick={async () => {
                      setSavingProfile(true)
                      try {
                        const res = await fetch('/api/auth/profile', {
                          method: 'PUT',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            fullName: profileName,
                            email: profileEmail,
                            city: profileCity,
                            preferredLocation: profileLocation,
                          }),
                        })
                        if (res.ok) {
                          await refreshUser()
                          setSaveSuccess(true)
                          setTimeout(() => setSaveSuccess(false), 2500)
                        }
                      } catch (e) {
                        console.error(e)
                      } finally {
                        setSavingProfile(false)
                      }
                    }}
                    className="px-6 py-2.5 bg-primary hover:bg-[#303030] disabled:opacity-50 text-white font-semibold rounded-full transition-all shadow-sm mt-2"
                  >
                    {savingProfile ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
