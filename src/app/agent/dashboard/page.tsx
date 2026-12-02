'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { AgentLayout } from '@/components/agent/AgentLayout'
import {
  Users,
  Building,
  Calendar,
  CheckSquare,
  Briefcase,
  BadgePercent,
  PlusCircle,
  Clock,
  ArrowUpRight,
  TrendingUp,
  MapPin,
  Eye,
  CheckCircle2,
  CalendarCheck,
  ChevronRight,
  UserCheck,
  AlertCircle,
  ShieldCheck,
} from 'lucide-react'

export default function AgentDashboardPage() {
  const [data, setData] = useState<any>(null)
  const [agent, setAgent] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  const loadDashboard = async () => {
    try {
      const [statsRes, meRes] = await Promise.all([
        fetch('/api/agent/stats'),
        fetch('/api/agent/me'),
      ])

      if (statsRes.ok) {
        const statsData = await statsRes.json()
        setData(statsData)
      }
      if (meRes.ok) {
        const meData = await meRes.json()
        setAgent(meData.agent)
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboard()
  }, [])

  const m = data?.metrics || {}

  const metricCards = [
    { title: 'Total Assigned Leads', value: m.totalLeads ?? 0, desc: 'Active customer pipeline', link: '/agent/leads' },
    { title: 'New Leads', value: m.newLeads ?? 0, desc: 'Awaiting initial contact', link: '/agent/leads?status=New' },
    { title: 'Contacted Leads', value: m.contactedLeads ?? 0, desc: 'Conversations underway', link: '/agent/leads?status=Contacted' },
    { title: 'Interested Customers', value: m.interestedLeads ?? 0, desc: 'High purchase intent', link: '/agent/leads?status=Interested' },
    { title: 'Scheduled Site Visits', value: m.scheduledVisits ?? 0, desc: 'Upcoming property tours', link: '/agent/appointments' },
    { title: 'Active Negotiations', value: m.negotiationLeads ?? 0, desc: 'Price & terms in progress', link: '/agent/leads?status=Negotiation' },
    { title: 'Total Properties Listed', value: m.totalProperties ?? 0, desc: 'Assigned & submitted listings', link: '/agent/properties' },
    { title: 'Total Active Listings', value: m.activeProperties ?? 0, desc: 'Public on marketplace', link: '/agent/properties?status=approved' },
    { title: 'Completed Deals', value: m.completedDeals ?? 0, desc: 'Approved closed transactions', link: '/agent/deals' },
    { title: 'Total Sales Value', value: m.totalSalesValueDisplay || '₹0', desc: 'Closed transaction value', link: '/agent/deals', isHighlight: true },
    { title: 'Pending Commission', value: m.pendingCommissionDisplay || '₹0', desc: 'Awaiting review/clearance', link: '/agent/commissions' },
    { title: 'Paid Commission', value: m.paidCommissionDisplay || '₹0', desc: 'Disbursed to bank account', link: '/agent/commissions', isHighlight: true },
  ]

  const todayStr = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <AgentLayout>
      <div className="space-y-8 animate-fadeIn">
        {/* Welcome Section */}
        <div className="bg-white rounded-2xl border border-[#EAEAEA] p-5 sm:p-7 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#111111] text-white flex items-center justify-center font-bold text-xl overflow-hidden border border-[#EAEAEA] shrink-0">
              {agent?.avatar ? (
                <img src={agent.avatar} alt="" className="w-full h-full object-cover" />
              ) : (
                <span>{agent?.name ? agent.name.charAt(0) : 'A'}</span>
              )}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-extrabold text-[#111111] tracking-tight">
                  Welcome back, {agent?.name || 'Agent'}
                </h1>
                <span className="px-2.5 py-0.5 bg-[#F7F7F7] border border-[#EAEAEA] text-[#111111] text-[10px] font-bold uppercase rounded-full">
                  {agent?.status || 'Active'}
                </span>
              </div>
              <div className="flex items-center gap-3 text-xs text-[#777777] mt-1.5 flex-wrap">
                <span><strong>ID:</strong> {agent?.agentCode || 'AGT-1001'}</span>
                <span>•</span>
                <span><strong>Role:</strong> {agent?.role || 'Senior Agent'}</span>
                <span>•</span>
                <span><strong>Team:</strong> {agent?.team?.name || 'Luxury Advisory'}</span>
                <span>•</span>
                <span>{todayStr}</span>
              </div>
            </div>
          </div>

          {/* Quick Action Button Bar */}
          <div className="flex items-center gap-2 flex-wrap pt-2 md:pt-0">
            <Link
              href="/agent/properties/add"
              className="px-4 py-2 bg-[#111111] hover:bg-[#303030] text-white text-xs font-semibold uppercase rounded-full transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Add Property</span>
            </Link>
            <Link
              href="/agent/deals"
              className="px-4 py-2 bg-white hover:bg-[#F7F7F7] text-[#111111] border border-[#EAEAEA] text-xs font-semibold uppercase rounded-full transition-colors flex items-center gap-1.5"
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>Record Deal</span>
            </Link>
          </div>
        </div>

        {/* 12 Analytics KPI Cards */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-[#111111] uppercase tracking-wider">
              Executive Analytics & Pipeline Metrics
            </h2>
            <span className="text-[11px] text-[#777777]">
              Conversion Rate: <strong className="text-[#111111]">{m.conversionRate || '0.0'}%</strong>
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
            {metricCards.map((card, idx) => (
              <Link
                key={idx}
                href={card.link}
                className="bg-white p-4 sm:p-5 rounded-2xl border border-[#EAEAEA] hover:border-[#111111] transition-all group shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-[#777777] uppercase tracking-wider line-clamp-1">
                      {card.title}
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#999999] group-hover:text-[#111111] transition-colors" />
                  </div>
                  <p className={`text-xl sm:text-2xl font-extrabold mt-2 tracking-tight ${
                    card.isHighlight ? 'text-[#111111]' : 'text-[#171717]'
                  }`}>
                    {card.value}
                  </p>
                </div>
                <p className="text-[11px] text-[#999999] mt-2 line-clamp-1">
                  {card.desc}
                </p>
              </Link>
            ))}
          </div>
        </div>

        {/* Quick Action Navigation Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
          {[
            { label: 'View Leads', href: '/agent/leads', icon: Users },
            { label: 'Schedule Visit', href: '/agent/appointments', icon: Calendar },
            { label: 'Create Task', href: '/agent/tasks', icon: CheckSquare },
            { label: 'Add Property', href: '/agent/properties/add', icon: PlusCircle },
            { label: 'Record Deal', href: '/agent/deals', icon: Briefcase },
            { label: 'View Earnings', href: '/agent/commissions', icon: BadgePercent },
          ].map((act, i) => {
            const Icon = act.icon
            return (
              <Link
                key={i}
                href={act.href}
                className="p-3 bg-white border border-[#EAEAEA] rounded-xl hover:border-[#111111] hover:bg-[#F7F7F7] transition-all flex items-center justify-center gap-2 text-xs font-semibold text-[#111111] text-center"
              >
                <Icon className="w-4 h-4 text-[#777777]" />
                <span>{act.label}</span>
              </Link>
            )
          })}
        </div>

        {/* 2-Column Grid: Active Leads & Upcoming Appointments */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
          {/* Recent Leads */}
          <div className="bg-white rounded-2xl border border-[#EAEAEA] p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#EAEAEA]">
              <div>
                <h3 className="text-sm font-bold text-[#111111] uppercase tracking-wider">
                  Assigned Client Leads
                </h3>
                <p className="text-xs text-[#777777] mt-0.5">Prioritized customer prospects</p>
              </div>
              <Link
                href="/agent/leads"
                className="text-xs font-semibold text-[#111111] underline underline-offset-4"
              >
                View All
              </Link>
            </div>

            <div className="space-y-3">
              {data?.recentLeads && data.recentLeads.length > 0 ? (
                data.recentLeads.map((lead: any) => (
                  <Link
                    key={lead.id}
                    href={`/agent/leads/${lead.id}`}
                    className="p-3.5 rounded-xl bg-[#F7F7F7] border border-[#EAEAEA] hover:border-[#111111] transition-all flex items-center justify-between gap-3 group block"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#111111]">{lead.customerName}</span>
                        <span className="px-2 py-0.2 bg-white border border-[#EAEAEA] text-[#777777] text-[10px] font-semibold rounded">
                          {lead.leadCode}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#777777] mt-0.5 truncate">
                        {lead.propertyTitle} • {lead.budgetRange}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-[#111111] text-white">
                        {lead.status}
                      </span>
                      <ChevronRight className="w-4 h-4 text-[#999999] group-hover:text-[#111111]" />
                    </div>
                  </Link>
                ))
              ) : (
                <p className="text-xs text-[#777777] py-6 text-center">No leads assigned yet.</p>
              )}
            </div>
          </div>

          {/* Upcoming Appointments */}
          <div className="bg-white rounded-2xl border border-[#EAEAEA] p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#EAEAEA]">
              <div>
                <h3 className="text-sm font-bold text-[#111111] uppercase tracking-wider">
                  Upcoming Site Visits
                </h3>
                <p className="text-xs text-[#777777] mt-0.5">Scheduled client inspection tours</p>
              </div>
              <Link
                href="/agent/appointments"
                className="text-xs font-semibold text-[#111111] underline underline-offset-4"
              >
                Calendar
              </Link>
            </div>

            <div className="space-y-3">
              {data?.upcomingAppointments && data.upcomingAppointments.length > 0 ? (
                data.upcomingAppointments.map((app: any) => (
                  <div
                    key={app.id}
                    className="p-3.5 rounded-xl bg-[#F7F7F7] border border-[#EAEAEA] space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#111111]">{app.clientName}</span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold uppercase bg-white border border-[#EAEAEA] text-[#111111]">
                        {app.status}
                      </span>
                    </div>
                    <p className="text-xs text-[#111111] font-medium truncate">
                      {app.property?.title}
                    </p>
                    <div className="flex items-center gap-3 text-[11px] text-[#777777]">
                      <span>Date: <strong className="text-[#111111]">{app.date}</strong></span>
                      <span>•</span>
                      <span>Time: <strong className="text-[#111111]">{app.timeSlot}</strong></span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-[#777777] py-6 text-center">No site visits scheduled.</p>
              )}
            </div>
          </div>
        </div>

        {/* 2-Column Grid: Pending Tasks & Deals */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
          {/* Pending Tasks */}
          <div className="bg-white rounded-2xl border border-[#EAEAEA] p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#EAEAEA]">
              <div>
                <h3 className="text-sm font-bold text-[#111111] uppercase tracking-wider">
                  Assigned Tasks & Action Items
                </h3>
                <p className="text-xs text-[#777777] mt-0.5">Critical deadlines & follow-ups</p>
              </div>
              <Link
                href="/agent/tasks"
                className="text-xs font-semibold text-[#111111] underline underline-offset-4"
              >
                All Tasks
              </Link>
            </div>

            <div className="space-y-3">
              {data?.recentTasks && data.recentTasks.length > 0 ? (
                data.recentTasks.map((tsk: any) => (
                  <div
                    key={tsk.id}
                    className="p-3.5 rounded-xl bg-[#F7F7F7] border border-[#EAEAEA] flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-[#111111] truncate">{tsk.title}</h4>
                      <p className="text-[11px] text-[#777777] mt-0.5">
                        Due: {tsk.dueDate || 'Today'} • Priority: {tsk.priority}
                      </p>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase shrink-0 ${
                      tsk.priority === 'Urgent' ? 'bg-[#111111] text-white' : 'bg-white border border-[#EAEAEA] text-[#111111]'
                    }`}>
                      {tsk.status}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-[#777777] py-6 text-center">No pending tasks.</p>
              )}
            </div>
          </div>

          {/* Recent Deals */}
          <div className="bg-white rounded-2xl border border-[#EAEAEA] p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#EAEAEA]">
              <div>
                <h3 className="text-sm font-bold text-[#111111] uppercase tracking-wider">
                  Recent Closed & In-Progress Deals
                </h3>
                <p className="text-xs text-[#777777] mt-0.5">Transaction milestones</p>
              </div>
              <Link
                href="/agent/deals"
                className="text-xs font-semibold text-[#111111] underline underline-offset-4"
              >
                Deals Pipeline
              </Link>
            </div>

            <div className="space-y-3">
              {data?.recentDeals && data.recentDeals.length > 0 ? (
                data.recentDeals.map((deal: any) => (
                  <div
                    key={deal.id}
                    className="p-3.5 rounded-xl bg-[#F7F7F7] border border-[#EAEAEA] space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#111111]">{deal.dealCode}</span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-[#111111] text-white">
                        {deal.dealStage}
                      </span>
                    </div>
                    <p className="text-xs text-[#111111] font-semibold truncate">
                      {deal.propertyTitle}
                    </p>
                    <div className="flex items-center justify-between text-[11px] text-[#777777]">
                      <span>Client: {deal.customerName}</span>
                      <span className="font-bold text-[#111111]">₹{deal.dealAmount.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-[#777777] py-6 text-center">No deals recorded yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </AgentLayout>
  )
}
