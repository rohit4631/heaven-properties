'use client'

import React, { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Logo } from '@/components/brand/Logo'
import {
  Users,
  ArrowLeft,
  Shield,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  Award,
  Globe,
  Calendar,
  DollarSign,
  TrendingUp,
  Clock,
  PlusCircle,
  Lock,
  ChevronRight,
  ExternalLink,
  Edit,
  FileText,
  UserCheck,
  CheckSquare,
  Building,
} from 'lucide-react'

export default function AdminAgentDetailPage() {
  const params = useParams()
  const router = useRouter()
  const agentId = params.id as string

  const [agent, setAgent] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<
    'overview' | 'leads' | 'properties' | 'tasks' | 'appointments' | 'deals' | 'commissions' | 'activities'
  >('overview')
  const [notice, setNotice] = useState<string | null>(null)

  // Modals
  const [resetModalOpen, setResetModalOpen] = useState(false)
  const [newPassword, setNewPassword] = useState('agent123')
  const [taskModalOpen, setTaskModalOpen] = useState(false)
  const [newTaskTitle, setNewTaskTitle] = useState('')
  const [newTaskDesc, setNewTaskDesc] = useState('')
  const [newTaskPriority, setNewTaskPriority] = useState('High')
  const [newTaskDueDate, setNewTaskDueDate] = useState('')

  const loadAgent = async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/admin/agents/${agentId}`)
      if (res.ok) {
        const data = await res.json()
        setAgent(data.agent)
      } else {
        router.push('/admin/agents')
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    document.title = 'Hevan Admin | Agent Profile'
    if (agentId) loadAgent()
  }, [agentId])

  const handleStatusChange = async (newStatus: string) => {
    try {
      const res = await fetch(`/api/admin/agents/${agentId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })
      if (res.ok) {
        setNotice(`Agent status updated to "${newStatus}"`)
        setTimeout(() => setNotice(null), 3000)
        loadAgent()
      }
    } catch (err) {
      console.error(err)
    }
  }

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch(`/api/admin/agents/${agentId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newPassword }),
      })
      if (res.ok) {
        setNotice('Password reset successfully')
        setResetModalOpen(false)
        setTimeout(() => setNotice(null), 3000)
      }
    } catch (err) {
      console.error(err)
    }
  }

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTaskTitle) return
    try {
      const res = await fetch('/api/admin/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agentId,
          title: newTaskTitle,
          description: newTaskDesc,
          priority: newTaskPriority,
          dueDate: newTaskDueDate || new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
          taskType: 'Follow-up',
        }),
      })
      if (res.ok) {
        setNotice('Task delegated successfully to agent')
        setTaskModalOpen(false)
        setNewTaskTitle('')
        setNewTaskDesc('')
        setTimeout(() => setNotice(null), 3000)
        loadAgent()
      }
    } catch (err) {
      console.error(err)
    }
  }

  if (loading || !agent) {
    return (
      <div className="min-h-screen bg-[#F7F7F7] flex flex-col items-center justify-center p-4">
        <div className="w-8 h-8 border-2 border-black/20 border-t-black rounded-full animate-spin mb-3" />
        <p className="text-xs text-[#777777]">Loading agent profile dossier...</p>
      </div>
    )
  }

  const totalSalesValue = (agent.deals || [])
    .filter((d: any) => d.dealStage === 'Deal Completed' && d.approvalStatus === 'Approved')
    .reduce((sum: number, d: any) => sum + (d.dealAmount || 0), 0)

  const totalCommissionEarned = (agent.commissions || [])
    .reduce((sum: number, c: any) => sum + (c.netPayable || 0), 0)

  return (
    <div className="min-h-screen bg-[#F7F7F7] flex flex-col font-sans text-[#171717]">
      {/* Top Header */}
      <header className="bg-white border-b border-[#EAEAEA] sticky top-0 z-40 px-6 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/agents"
            className="p-2 hover:bg-[#F7F7F7] text-[#777777] hover:text-[#111111] rounded-xl border border-[#EAEAEA] transition-colors"
            title="Back to Agents"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <Logo variant="dark" />
          <div className="hidden sm:flex items-center gap-2 pl-4 border-l border-[#EAEAEA]">
            <span className="text-xs text-[#777777]">Admin Console</span>
            <ChevronRight className="w-3.5 h-3.5 text-[#999999]" />
            <Link href="/admin/agents" className="text-xs text-[#777777] hover:text-[#111111]">
              Agent Directory
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#999999]" />
            <span className="text-xs font-semibold text-[#111111]">{agent.name}</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setTaskModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#111111] hover:bg-black text-white text-xs font-semibold rounded-xl transition-colors shadow-sm"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Delegate Task</span>
          </button>
          <button
            onClick={() => setResetModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-[#EAEAEA] hover:bg-[#F7F7F7] text-xs font-semibold text-[#111111] rounded-xl transition-colors"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Reset Password</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {notice && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between text-emerald-800 text-xs font-medium">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              {notice}
            </span>
            <button onClick={() => setNotice(null)} className="text-emerald-700 hover:text-emerald-900">
              Dismiss
            </button>
          </div>
        )}

        {/* Profile Card Header */}
        <div className="bg-white rounded-2xl border border-[#EAEAEA] p-6 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start sm:items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-[#111111] text-white flex items-center justify-center text-xl font-bold flex-shrink-0 shadow-md">
                {agent.name.charAt(0)}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <h1 className="text-xl sm:text-2xl font-bold text-[#111111]">{agent.name}</h1>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#F7F7F7] border border-[#EAEAEA] text-[#111111]">
                    {agent.agentCode || `AGT-${agent.id.slice(0, 4)}`}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      agent.status === 'active'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : agent.status === 'suspended'
                        ? 'bg-red-50 text-red-700 border border-red-200'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}
                  >
                    {agent.status}
                  </span>
                </div>
                <p className="text-xs font-medium text-[#777777]">
                  {agent.role} &bull; {agent.team?.name || 'Independent Luxury Division'} &bull; Base:{' '}
                  {agent.city || 'Mumbai'}
                </p>
                <div className="flex flex-wrap items-center gap-4 mt-2.5 text-xs text-[#777777]">
                  <span className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-[#111111]" />
                    {agent.email}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#111111]" />
                    {agent.phone}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-[#111111]" />
                    RERA: {agent.reraNumber || 'Verified License'}
                  </span>
                </div>
              </div>
            </div>

            {/* Status Control Actions */}
            <div className="flex items-center gap-2 self-start md:self-center">
              <span className="text-xs font-semibold text-[#777777]">Change Status:</span>
              <select
                value={agent.status}
                onChange={(e) => handleStatusChange(e.target.value)}
                className="px-3 py-1.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs font-medium text-[#111111] focus:outline-none focus:border-black cursor-pointer"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="on_leave">On Leave</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>
          </div>
        </div>

        {/* 6 Top Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          <div className="bg-white p-4 rounded-2xl border border-[#EAEAEA] shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#777777]">Assigned Leads</p>
            <p className="text-xl font-bold text-[#111111] mt-1">{agent.leads?.length || 0}</p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-[#EAEAEA] shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#777777]">Active Listings</p>
            <p className="text-xl font-bold text-[#111111] mt-1">{agent.properties?.length || 0}</p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-[#EAEAEA] shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#777777]">Deals Closed</p>
            <p className="text-xl font-bold text-[#111111] mt-1">
              {(agent.deals || []).filter((d: any) => d.dealStage === 'Deal Completed').length}
            </p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-[#EAEAEA] shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#777777]">Sales Volume</p>
            <p className="text-xl font-bold text-[#111111] mt-1">
              ₹{(totalSalesValue / 10000000).toFixed(1)} Cr
            </p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-[#EAEAEA] shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#777777]">Commission Earned</p>
            <p className="text-xl font-bold text-emerald-700 mt-1">
              ₹{(totalCommissionEarned / 100000).toFixed(1)}L
            </p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-[#EAEAEA] shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#777777]">Pending Tasks</p>
            <p className="text-xl font-bold text-[#111111] mt-1">
              {(agent.tasks || []).filter((t: any) => t.status === 'Pending').length}
            </p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 border-b border-[#EAEAEA]">
          {[
            { id: 'overview', label: 'Agent Dossier' },
            { id: 'leads', label: `Assigned Leads (${agent.leads?.length || 0})` },
            { id: 'properties', label: `Listings (${agent.properties?.length || 0})` },
            { id: 'tasks', label: `Tasks (${agent.tasks?.length || 0})` },
            { id: 'appointments', label: `Visits (${agent.appointments?.length || 0})` },
            { id: 'deals', label: `Deals (${agent.deals?.length || 0})` },
            { id: 'commissions', label: `Commissions (${agent.commissions?.length || 0})` },
            { id: 'activities', label: 'Activity Logs' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 text-xs font-semibold rounded-t-xl transition-all whitespace-nowrap border-b-2 ${
                activeTab === tab.id
                  ? 'border-black text-[#111111] bg-white shadow-sm'
                  : 'border-transparent text-[#777777] hover:text-[#111111] hover:bg-white/50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab 1: Overview */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-6">
              <div className="bg-white rounded-2xl border border-[#EAEAEA] p-6 shadow-sm">
                <h3 className="text-sm font-bold text-[#111111] mb-3">Executive Summary & Bio</h3>
                <p className="text-xs text-[#777777] leading-relaxed">
                  {agent.bio || 'Professional luxury real estate advisor representing clients across premier prime residential and commercial micro-markets.'}
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-[#EAEAEA] p-6 shadow-sm">
                <h3 className="text-sm font-bold text-[#111111] mb-4">Professional Credentials</h3>
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-[#777777] block text-[10px] uppercase font-bold">Specialization</span>
                    <span className="font-semibold text-[#111111] mt-0.5 block">{agent.specialization || 'Residential Luxury'}</span>
                  </div>
                  <div>
                    <span className="text-[#777777] block text-[10px] uppercase font-bold">Industry Experience</span>
                    <span className="font-semibold text-[#111111] mt-0.5 block">{agent.experience || 5} Years</span>
                  </div>
                  <div>
                    <span className="text-[#777777] block text-[10px] uppercase font-bold">RERA Registration</span>
                    <span className="font-semibold text-[#111111] mt-0.5 block font-mono">{agent.reraNumber || 'MAHARERA-VERIFIED'}</span>
                  </div>
                  <div>
                    <span className="text-[#777777] block text-[10px] uppercase font-bold">Languages Fluent</span>
                    <span className="font-semibold text-[#111111] mt-0.5 block">{agent.languages || 'English, Hindi'}</span>
                  </div>
                  <div>
                    <span className="text-[#777777] block text-[10px] uppercase font-bold">Territory Focus</span>
                    <span className="font-semibold text-[#111111] mt-0.5 block">{agent.location || 'South Mumbai & Bandra'}</span>
                  </div>
                  <div>
                    <span className="text-[#777777] block text-[10px] uppercase font-bold">Client Rating</span>
                    <span className="font-semibold text-[#111111] mt-0.5 block">★ {agent.rating || '4.9'} / 5.0</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-[#EAEAEA] p-6 shadow-sm">
                <h3 className="text-sm font-bold text-[#111111] mb-4">Organizational Placement</h3>
                <div className="space-y-3 text-xs">
                  <div>
                    <span className="text-[#777777] block text-[10px] uppercase font-bold">Assigned Team</span>
                    <span className="font-bold text-[#111111] mt-0.5 block">{agent.team?.name || 'Independent / Prime'}</span>
                  </div>
                  <div>
                    <span className="text-[#777777] block text-[10px] uppercase font-bold">Department</span>
                    <span className="text-[#111111] mt-0.5 block">{agent.team?.department || 'Luxury Real Estate Advisory'}</span>
                  </div>
                  <div>
                    <span className="text-[#777777] block text-[10px] uppercase font-bold">Joined Platform</span>
                    <span className="text-[#111111] mt-0.5 block">
                      {new Date(agent.createdAt).toLocaleDateString('en-IN', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-[#111111] text-white rounded-2xl p-6 shadow-sm">
                <h3 className="text-sm font-bold mb-2">Portal Access Link</h3>
                <p className="text-xs text-white/70 leading-relaxed mb-4">
                  Agent uses corporate email and password to log in directly via the dedicated Agent Portal.
                </p>
                <Link
                  href="/agent/login"
                  target="_blank"
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-white text-[#111111] text-xs font-bold rounded-xl hover:bg-neutral-200 transition-colors"
                >
                  <span>Open Agent Portal</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Assigned Leads */}
        {activeTab === 'leads' && (
          <div className="bg-white rounded-2xl border border-[#EAEAEA] overflow-hidden shadow-sm">
            <div className="p-4 border-b border-[#EAEAEA] flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#111111]">Active Leads Pipeline</h3>
              <Link
                href="/admin/agent-assignments"
                className="text-xs font-semibold text-[#111111] hover:underline"
              >
                Distribute More Leads &rarr;
              </Link>
            </div>
            {agent.leads?.length === 0 ? (
              <div className="p-12 text-center text-xs text-[#777777]">
                No leads currently assigned to this agent.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F7F7F7] border-b border-[#EAEAEA] text-[#777777] uppercase font-bold text-[10px]">
                    <tr>
                      <th className="px-4 py-3">Lead ID</th>
                      <th className="px-4 py-3">Customer</th>
                      <th className="px-4 py-3">Interest Property</th>
                      <th className="px-4 py-3">Stage</th>
                      <th className="px-4 py-3">Priority</th>
                      <th className="px-4 py-3">Assigned Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAEAEA]">
                    {agent.leads?.map((lead: any) => (
                      <tr key={lead.id} className="hover:bg-[#F7F7F7] transition-colors">
                        <td className="px-4 py-3 font-mono font-bold">{lead.leadCode}</td>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-[#111111]">{lead.customerName}</p>
                          <p className="text-[11px] text-[#777777]">{lead.customerPhone}</p>
                        </td>
                        <td className="px-4 py-3 font-medium text-[#111111]">
                          {lead.propertyTitle || lead.property?.title || 'General Enquiry'}
                        </td>
                        <td className="px-4 py-3">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F7F7F7] border border-[#EAEAEA] text-[#111111]">
                            {lead.status}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              lead.priority === 'High'
                                ? 'bg-red-50 text-red-700'
                                : 'bg-[#F7F7F7] text-[#777777]'
                            }`}
                          >
                            {lead.priority}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-[#777777]">
                          {new Date(lead.createdAt).toLocaleDateString('en-IN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Properties */}
        {activeTab === 'properties' && (
          <div className="bg-white rounded-2xl border border-[#EAEAEA] overflow-hidden shadow-sm">
            <div className="p-4 border-b border-[#EAEAEA] flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#111111]">Assigned & Managed Listings</h3>
              <Link
                href="/admin/agent-assignments"
                className="text-xs font-semibold text-[#111111] hover:underline"
              >
                Assign Property Responsibility &rarr;
              </Link>
            </div>
            {agent.properties?.length === 0 ? (
              <div className="p-12 text-center text-xs text-[#777777]">
                No property listings assigned or submitted yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F7F7F7] border-b border-[#EAEAEA] text-[#777777] uppercase font-bold text-[10px]">
                    <tr>
                      <th className="px-4 py-3">Property</th>
                      <th className="px-4 py-3">Location</th>
                      <th className="px-4 py-3">Pricing</th>
                      <th className="px-4 py-3">Type</th>
                      <th className="px-4 py-3">Approval Status</th>
                      <th className="px-4 py-3">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAEAEA]">
                    {agent.properties?.map((prop: any) => (
                      <tr key={prop.id} className="hover:bg-[#F7F7F7] transition-colors">
                        <td className="px-4 py-3 font-semibold text-[#111111]">{prop.title}</td>
                        <td className="px-4 py-3 text-[#777777]">{prop.locality}, {prop.city}</td>
                        <td className="px-4 py-3 font-bold text-[#111111]">{prop.priceDisplay}</td>
                        <td className="px-4 py-3 text-[#777777]">{prop.type}</td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              prop.status === 'active'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-amber-50 text-amber-700'
                            }`}
                          >
                            {prop.status}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <Link
                            href={`/properties/${prop.slug || prop.id}`}
                            target="_blank"
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#111111] hover:underline"
                          >
                            <span>View</span>
                            <ExternalLink className="w-3 h-3" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Delegated Tasks */}
        {activeTab === 'tasks' && (
          <div className="bg-white rounded-2xl border border-[#EAEAEA] overflow-hidden shadow-sm">
            <div className="p-4 border-b border-[#EAEAEA] flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#111111]">Delegated Administrative Tasks</h3>
              <button
                onClick={() => setTaskModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#111111] text-white text-xs font-semibold rounded-xl"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Assign Task</span>
              </button>
            </div>
            {agent.tasks?.length === 0 ? (
              <div className="p-12 text-center text-xs text-[#777777]">
                No pending or completed tasks delegated to this agent.
              </div>
            ) : (
              <div className="divide-y divide-[#EAEAEA]">
                {agent.tasks?.map((task: any) => (
                  <div key={task.id} className="p-4 flex items-center justify-between hover:bg-[#F7F7F7]">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] font-bold text-[#777777]">{task.taskCode}</span>
                        <h4 className="text-xs font-bold text-[#111111]">{task.title}</h4>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            task.status === 'Completed'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {task.status}
                        </span>
                      </div>
                      {task.description && (
                        <p className="text-xs text-[#777777] mt-1">{task.description}</p>
                      )}
                      <p className="text-[10px] text-[#999999] mt-1">
                        Due: {task.dueDate} &bull; Priority: {task.priority}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 5: Appointments & Visits */}
        {activeTab === 'appointments' && (
          <div className="bg-white rounded-2xl border border-[#EAEAEA] overflow-hidden shadow-sm">
            <div className="p-4 border-b border-[#EAEAEA]">
              <h3 className="text-sm font-bold text-[#111111]">Scheduled Site Visits</h3>
            </div>
            {agent.appointments?.length === 0 ? (
              <div className="p-12 text-center text-xs text-[#777777]">
                No site visits scheduled for this agent yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F7F7F7] border-b border-[#EAEAEA] text-[#777777] uppercase font-bold text-[10px]">
                    <tr>
                      <th className="px-4 py-3">Client</th>
                      <th className="px-4 py-3">Property</th>
                      <th className="px-4 py-3">Date & Time</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAEAEA]">
                    {agent.appointments?.map((app: any) => (
                      <tr key={app.id} className="hover:bg-[#F7F7F7]">
                        <td className="px-4 py-3 font-semibold text-[#111111]">{app.name}</td>
                        <td className="px-4 py-3 text-[#777777]">{app.property?.title || 'Prime Property'}</td>
                        <td className="px-4 py-3 font-medium text-[#111111]">
                          {new Date(app.date).toLocaleDateString('en-IN')} &bull; {app.time}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              app.status === 'Completed'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-[#F7F7F7] text-[#111111] border border-[#EAEAEA]'
                            }`}
                          >
                            {app.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Tab 6: Deals */}
        {activeTab === 'deals' && (
          <div className="bg-white rounded-2xl border border-[#EAEAEA] overflow-hidden shadow-sm">
            <div className="p-4 border-b border-[#EAEAEA] flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#111111]">Real Estate Deals Pipeline</h3>
              <Link href="/admin/agent-deals" className="text-xs font-semibold text-[#111111] hover:underline">
                Review Deal Approvals &rarr;
              </Link>
            </div>
            {agent.deals?.length === 0 ? (
              <div className="p-12 text-center text-xs text-[#777777]">
                No deals closed or logged yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F7F7F7] border-b border-[#EAEAEA] text-[#777777] uppercase font-bold text-[10px]">
                    <tr>
                      <th className="px-4 py-3">Deal Code</th>
                      <th className="px-4 py-3">Client</th>
                      <th className="px-4 py-3">Property</th>
                      <th className="px-4 py-3">Deal Amount</th>
                      <th className="px-4 py-3">Stage</th>
                      <th className="px-4 py-3">Admin Approval</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAEAEA]">
                    {agent.deals?.map((deal: any) => (
                      <tr key={deal.id} className="hover:bg-[#F7F7F7]">
                        <td className="px-4 py-3 font-mono font-bold text-[#111111]">{deal.dealCode}</td>
                        <td className="px-4 py-3 font-semibold text-[#111111]">{deal.customerName}</td>
                        <td className="px-4 py-3 text-[#777777]">{deal.propertyTitle}</td>
                        <td className="px-4 py-3 font-bold text-[#111111]">
                          ₹{deal.dealAmount.toLocaleString('en-IN')}
                        </td>
                        <td className="px-4 py-3">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F7F7F7] border border-[#EAEAEA]">
                            {deal.dealStage}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              deal.approvalStatus === 'Approved'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-amber-50 text-amber-700'
                            }`}
                          >
                            {deal.approvalStatus}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Tab 7: Commissions */}
        {activeTab === 'commissions' && (
          <div className="bg-white rounded-2xl border border-[#EAEAEA] overflow-hidden shadow-sm">
            <div className="p-4 border-b border-[#EAEAEA] flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#111111]">Commission Ledger & Payouts</h3>
              <Link href="/admin/commissions" className="text-xs font-semibold text-[#111111] hover:underline">
                Disburse Commission Payout &rarr;
              </Link>
            </div>
            {agent.commissions?.length === 0 ? (
              <div className="p-12 text-center text-xs text-[#777777]">
                No commissions recorded yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F7F7F7] border-b border-[#EAEAEA] text-[#777777] uppercase font-bold text-[10px]">
                    <tr>
                      <th className="px-4 py-3">Gross Commission</th>
                      <th className="px-4 py-3">TDS / Deductions</th>
                      <th className="px-4 py-3">Net Payable</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Payment Reference</th>
                      <th className="px-4 py-3">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAEAEA]">
                    {agent.commissions?.map((comm: any) => (
                      <tr key={comm.id} className="hover:bg-[#F7F7F7]">
                        <td className="px-4 py-3 font-semibold text-[#111111]">
                          ₹{comm.grossCommission.toLocaleString('en-IN')}
                        </td>
                        <td className="px-4 py-3 text-red-600 font-medium">
                          -₹{comm.deductions.toLocaleString('en-IN')}
                        </td>
                        <td className="px-4 py-3 font-bold text-emerald-700">
                          ₹{comm.netPayable.toLocaleString('en-IN')}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              comm.paymentStatus === 'Paid'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-amber-50 text-amber-700'
                            }`}
                          >
                            {comm.paymentStatus}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-mono text-[11px] text-[#777777]">
                          {comm.paymentReference || 'Pending Release'}
                        </td>
                        <td className="px-4 py-3 text-[#777777]">
                          {comm.paymentDate || new Date(comm.createdAt).toLocaleDateString('en-IN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Tab 8: Activities */}
        {activeTab === 'activities' && (
          <div className="bg-white rounded-2xl border border-[#EAEAEA] p-6 shadow-sm">
            <h3 className="text-sm font-bold text-[#111111] mb-4">Security & Activity Audit Log</h3>
            {agent.activities?.length === 0 ? (
              <p className="text-xs text-[#777777]">No recent activity logged for this agent.</p>
            ) : (
              <div className="space-y-3">
                {agent.activities?.map((act: any) => (
                  <div
                    key={act.id}
                    className="p-3 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="font-semibold text-[#111111]">{act.action}</span>
                      <p className="text-[11px] text-[#777777] mt-0.5">{act.details || 'System event'}</p>
                    </div>
                    <span className="text-[10px] text-[#999999] whitespace-nowrap ml-4">
                      {new Date(act.createdAt).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Reset Password Modal */}
      {resetModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#EAEAEA] max-w-md w-full p-6 shadow-2xl">
            <h3 className="text-base font-bold text-[#111111] mb-1">Reset Agent Password</h3>
            <p className="text-xs text-[#777777] mb-4">
              Enter a new temporary password for {agent.name}.
            </p>
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-1.5">
                  New Password
                </label>
                <input
                  type="text"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-sm font-mono focus:outline-none focus:border-black"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setResetModalOpen(false)}
                  className="px-4 py-2 border border-[#EAEAEA] text-xs font-semibold rounded-xl hover:bg-[#F7F7F7]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#111111] text-white text-xs font-bold rounded-xl hover:bg-black"
                >
                  Save Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Task Modal */}
      {taskModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#EAEAEA] max-w-lg w-full p-6 shadow-2xl">
            <h3 className="text-base font-bold text-[#111111] mb-1">Delegate Task to {agent.name}</h3>
            <p className="text-xs text-[#777777] mb-4">
              Assign an operational task directly to the agent's task list.
            </p>
            <form onSubmit={handleCreateTask} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-1.5">
                  Task Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="e.g. Follow up on Sea-Facing Penthouse client enquiry"
                  className="w-full px-3.5 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs focus:outline-none focus:border-black"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-1.5">
                  Description / Instructions
                </label>
                <textarea
                  rows={3}
                  value={newTaskDesc}
                  onChange={(e) => setNewTaskDesc(e.target.value)}
                  placeholder="Provide instructions or background context..."
                  className="w-full px-3.5 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs focus:outline-none focus:border-black resize-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-1.5">
                    Priority
                  </label>
                  <select
                    value={newTaskPriority}
                    onChange={(e) => setNewTaskPriority(e.target.value)}
                    className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs focus:outline-none focus:border-black"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-1.5">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={newTaskDueDate}
                    onChange={(e) => setNewTaskDueDate(e.target.value)}
                    className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs focus:outline-none focus:border-black"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setTaskModalOpen(false)}
                  className="px-4 py-2 border border-[#EAEAEA] text-xs font-semibold rounded-xl hover:bg-[#F7F7F7]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#111111] text-white text-xs font-bold rounded-xl hover:bg-black"
                >
                  Delegate Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
