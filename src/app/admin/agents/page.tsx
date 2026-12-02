'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { Logo } from '@/components/brand/Logo'
import {
  Users,
  Search,
  Filter,
  PlusCircle,
  Eye,
  Shield,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ArrowLeft,
  ChevronRight,
  MoreVertical,
  Lock,
  RefreshCw,
  LogOut,
  ExternalLink,
} from 'lucide-react'

export default function AdminAgentsPage() {
  const [agents, setAgents] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [roleFilter, setRoleFilter] = useState('all')
  const [notice, setNotice] = useState<string | null>(null)

  // Password reset modal
  const [resetModalOpen, setResetModalOpen] = useState(false)
  const [selectedAgent, setSelectedAgent] = useState<any>(null)
  const [newPassword, setNewPassword] = useState('agent123')

  const loadAgents = async () => {
    setLoading(true)
    try {
      let url = `/api/admin/agents?status=${statusFilter}&role=${roleFilter}`
      if (search) url += `&search=${encodeURIComponent(search)}`
      const res = await fetch(url)
      if (res.ok) {
        const d = await res.json()
        setAgents(d.agents || [])
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    document.title = 'Hevan Admin | Agents'
  }, [])

  useEffect(() => {
    loadAgents()
  }, [statusFilter, roleFilter])

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/admin/agents/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })
      if (res.ok) {
        setNotice(`Agent status changed to ${newStatus}`)
        setTimeout(() => setNotice(null), 3000)
        loadAgents()
      }
    } catch (e) {
      console.error(e)
    }
  }

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedAgent) return
    try {
      const res = await fetch(`/api/admin/agents/${selectedAgent.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newPassword }),
      })
      if (res.ok) {
        setNotice(`Password reset successfully for ${selectedAgent.name}`)
        setResetModalOpen(false)
        setSelectedAgent(null)
        setTimeout(() => setNotice(null), 3000)
      }
    } catch (e) {
      console.error(e)
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F7F7] flex flex-col font-sans text-[#171717]">
      {/* Admin Header */}
      <header className="bg-white border-b border-[#EAEAEA] sticky top-0 z-40 px-6 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/admin" className="p-1 hover:bg-[#F7F7F7] rounded-lg text-[#777777] hover:text-[#111111]">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <Logo variant="dark" />
          <span className="hidden sm:inline-block px-2.5 py-0.5 bg-[#111111] text-white text-[10px] font-bold uppercase tracking-wider rounded-full">
            Agent Management
          </span>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/admin"
            className="text-xs font-semibold text-[#777777] hover:text-[#111111]"
          >
            Console Home
          </Link>
          <span>•</span>
          <Link
            href="/admin/agents/add"
            className="px-4 py-2 bg-[#111111] hover:bg-[#303030] text-white text-xs font-semibold uppercase rounded-full shadow-sm flex items-center gap-1.5"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Add New Agent</span>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111111] tracking-tight">
              All Real Estate Agents ({agents.length})
            </h1>
            <p className="text-xs text-[#777777] mt-1">
              Directory of licensed luxury advisors, roles, team allocations, and production metrics.
            </p>
          </div>

          {/* Quick Sub-navigation */}
          <div className="flex items-center gap-2 flex-wrap">
            <Link
              href="/admin/agent-assignments"
              className="px-3.5 py-1.5 bg-white border border-[#EAEAEA] hover:border-[#111111] text-[#111111] text-xs font-semibold rounded-full"
            >
              Lead Distribution
            </Link>
            <Link
              href="/admin/agent-deals"
              className="px-3.5 py-1.5 bg-white border border-[#EAEAEA] hover:border-[#111111] text-[#111111] text-xs font-semibold rounded-full"
            >
              Verify Deals
            </Link>
            <Link
              href="/admin/commissions"
              className="px-3.5 py-1.5 bg-white border border-[#EAEAEA] hover:border-[#111111] text-[#111111] text-xs font-semibold rounded-full"
            >
              Commissions
            </Link>
            <Link
              href="/admin/agent-teams"
              className="px-3.5 py-1.5 bg-white border border-[#EAEAEA] hover:border-[#111111] text-[#111111] text-xs font-semibold rounded-full"
            >
              Teams & Squads
            </Link>
            <Link
              href="/admin/agent-reports"
              className="px-3.5 py-1.5 bg-white border border-[#EAEAEA] hover:border-[#111111] text-[#111111] text-xs font-semibold rounded-full"
            >
              Leaderboards
            </Link>
          </div>
        </div>

        {notice && (
          <div className="p-3.5 bg-[#111111] text-white text-xs font-medium rounded-xl flex items-center gap-2 shadow-sm animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-white" />
            <span>{notice}</span>
          </div>
        )}

        {/* Filter Bar */}
        <div className="bg-white rounded-2xl border border-[#EAEAEA] p-4 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#777777]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && loadAgents()}
              placeholder="Search by name, email, phone, Agent ID..."
              className="w-full pl-9 pr-4 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs font-medium text-[#111111] focus:outline-none focus:border-[#111111]"
            />
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-lg text-xs font-semibold text-[#111111]"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="suspended">Suspended</option>
              <option value="archived">Archived</option>
            </select>

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-3 py-1.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-lg text-xs font-semibold text-[#111111]"
            >
              <option value="all">All Roles</option>
              <option value="Junior Agent">Junior Agent</option>
              <option value="Senior Agent">Senior Agent</option>
              <option value="Team Leader">Team Leader</option>
              <option value="Sales Manager">Sales Manager</option>
            </select>
          </div>
        </div>

        {/* Table View */}
        <div className="bg-white rounded-2xl border border-[#EAEAEA] shadow-sm overflow-hidden hidden md:block">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F7F7F7] text-[#777777] uppercase font-bold border-b border-[#EAEAEA]">
              <tr>
                <th className="p-3.5">Agent / Code</th>
                <th className="p-3.5">Designation & Team</th>
                <th className="p-3.5">Contact Details</th>
                <th className="p-3.5">Active Pipeline</th>
                <th className="p-3.5">Closed Sales</th>
                <th className="p-3.5">Account Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAEAEA]">
              {agents.length > 0 ? (
                agents.map((agent) => (
                  <tr key={agent.id} className="hover:bg-[#F7F7F7]/60 transition-colors">
                    <td className="p-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#111111] text-white flex items-center justify-center font-bold text-xs shrink-0 overflow-hidden border border-[#EAEAEA]">
                          {agent.avatar ? (
                            <img src={agent.avatar} alt="" className="w-full h-full object-cover" />
                          ) : (
                            agent.name.charAt(0)
                          )}
                        </div>
                        <div>
                          <Link href={`/admin/agents/${agent.id}`} className="font-bold text-[#111111] hover:underline block">
                            {agent.name}
                          </Link>
                          <span className="text-[10px] text-[#777777] font-mono">{agent.agentCode}</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-3.5">
                      <span className="font-semibold text-[#111111] block">{agent.role}</span>
                      <span className="text-[11px] text-[#777777]">{agent.teamName}</span>
                    </td>
                    <td className="p-3.5 text-[#777777]">
                      <span className="block text-[#111111] font-medium">{agent.phone}</span>
                      <span className="text-[11px]">{agent.email}</span>
                    </td>
                    <td className="p-3.5">
                      <span className="font-semibold text-[#111111] block">{agent.leadsCount} Assigned Leads</span>
                      <span className="text-[11px] text-[#777777]">{agent.propertiesCount} Active Properties</span>
                    </td>
                    <td className="p-3.5 font-bold text-[#111111]">
                      ₹{(agent.salesValue || 0).toLocaleString('en-IN')}
                      <span className="block text-[10px] text-[#777777] font-normal">
                        {agent.dealsCount} deals closed
                      </span>
                    </td>
                    <td className="p-3.5">
                      <select
                        value={agent.status}
                        onChange={(e) => handleStatusChange(agent.id, e.target.value)}
                        className={`px-2 py-1 rounded text-[11px] font-bold uppercase border ${
                          agent.status === 'active'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : agent.status === 'suspended'
                            ? 'bg-red-50 text-red-800 border-red-200'
                            : 'bg-neutral-100 text-[#777777] border-[#EAEAEA]'
                        }`}
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                        <option value="suspended">Suspended</option>
                        <option value="archived">Archived</option>
                      </select>
                    </td>
                    <td className="p-3.5 text-right space-x-1.5">
                      <Link
                        href={`/admin/agents/${agent.id}`}
                        className="px-2.5 py-1 bg-white hover:bg-[#F7F7F7] border border-[#EAEAEA] rounded text-[11px] font-semibold text-[#111111] inline-block"
                        title="View Full Profile"
                      >
                        Dossier
                      </Link>
                      <button
                        onClick={() => {
                          setSelectedAgent(agent)
                          setResetModalOpen(true)
                        }}
                        className="p-1.5 text-[#777777] hover:text-[#111111] hover:bg-[#F7F7F7] rounded inline-block"
                        title="Reset Password"
                      >
                        <Lock className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-[#777777]">
                    {loading ? 'Loading agents...' : 'No real estate agents found.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile View */}
        <div className="md:hidden space-y-3">
          {agents.map((agent) => (
            <div key={agent.id} className="p-4 bg-white rounded-2xl border border-[#EAEAEA] shadow-sm space-y-2.5">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold text-[#777777] uppercase">{agent.agentCode}</span>
                  <h4 className="text-sm font-bold text-[#111111]">{agent.name}</h4>
                  <p className="text-xs text-[#777777]">{agent.role} • {agent.teamName}</p>
                </div>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                  agent.status === 'active' ? 'bg-[#111111] text-white' : 'bg-neutral-100 text-[#777777]'
                }`}>
                  {agent.status}
                </span>
              </div>

              <div className="text-xs text-[#777777] space-y-0.5">
                <p><strong className="text-[#111111]">Phone:</strong> {agent.phone}</p>
                <p><strong className="text-[#111111]">Production:</strong> ₹{(agent.salesValue || 0).toLocaleString('en-IN')} ({agent.dealsCount} deals)</p>
                <p><strong className="text-[#111111]">Pipeline:</strong> {agent.leadsCount} leads assigned</p>
              </div>

              <div className="pt-2 border-t border-[#EAEAEA] flex items-center justify-between">
                <Link
                  href={`/admin/agents/${agent.id}`}
                  className="px-3 py-1 bg-[#111111] text-white rounded text-xs font-semibold"
                >
                  View Dossier
                </Link>
                <button
                  onClick={() => {
                    setSelectedAgent(agent)
                    setResetModalOpen(true)
                  }}
                  className="text-xs text-[#777777] hover:text-[#111111] underline"
                >
                  Reset Password
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Modal: Reset Password */}
        {resetModalOpen && selectedAgent && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#EAEAEA]">
              <h3 className="text-sm font-bold text-[#111111]">Reset Password for {selectedAgent.name}</h3>
              <p className="text-xs text-[#777777] mt-1">
                Enter a new secure password for this agent account ({selectedAgent.email}).
              </p>

              <form onSubmit={handleResetPassword} className="space-y-4 pt-4 text-xs">
                <div>
                  <label className="block font-semibold uppercase text-[#111111] mb-1">New Password</label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setResetModalOpen(false)}
                    className="px-4 py-2 bg-white border border-[#EAEAEA] text-[#111111] font-semibold rounded-full"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-[#111111] hover:bg-[#303030] text-white font-semibold rounded-full"
                  >
                    Set Password
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
