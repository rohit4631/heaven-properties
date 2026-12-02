'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { Logo } from '@/components/brand/Logo'
import {
  Users,
  ArrowLeft,
  Shield,
  Layers,
  Building,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Search,
  Filter,
  UserCheck,
  Send,
  Zap,
  ChevronRight,
  ExternalLink,
  Phone,
  Mail,
  Home,
} from 'lucide-react'

export default function AdminAssignmentsPage() {
  const [activeTab, setActiveTab] = useState<'leads' | 'properties'>('leads')
  const [loading, setLoading] = useState(true)
  const [notice, setNotice] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Data
  const [workloads, setWorkloads] = useState<any[]>([])
  const [unassignedEnquiries, setUnassignedEnquiries] = useState<any[]>([])
  const [properties, setProperties] = useState<any[]>([])
  const [agents, setAgents] = useState<any[]>([])

  // Selection
  const [selectedEnquiryIds, setSelectedEnquiryIds] = useState<string[]>([])
  const [targetAgentId, setTargetAgentId] = useState<string>('')
  const [assignPriority, setAssignPriority] = useState<string>('Medium')
  const [assignNotes, setAssignNotes] = useState<string>('')
  const [submitting, setSubmitting] = useState(false)

  // Property Assign Modal
  const [selectedProperty, setSelectedProperty] = useState<any>(null)
  const [propAgentId, setPropAgentId] = useState<string>('')

  const loadData = async () => {
    setLoading(true)
    setError(null)
    try {
      const [assignRes, propAssignRes] = await Promise.all([
        fetch('/api/admin/assignments'),
        fetch('/api/admin/property-assignments'),
      ])

      if (assignRes.ok) {
        const assignData = await assignRes.json()
        setWorkloads(assignData.workloads || [])
        setUnassignedEnquiries(assignData.unassignedEnquiries || [])
        if (assignData.workloads?.length > 0 && !targetAgentId) {
          setTargetAgentId(assignData.workloads[0].id)
        }
      }

      if (propAssignRes.ok) {
        const propData = await propAssignRes.json()
        setProperties(propData.properties || [])
        setAgents(propData.agents || [])
        if (propData.agents?.length > 0 && !propAgentId) {
          setPropAgentId(propData.agents[0].id)
        }
      }
    } catch (err: any) {
      console.error(err)
      setError('Failed to load assignment data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    document.title = 'Hevan Admin | Lead Distribution'
    loadData()
  }, [])

  const handleSelectAllEnquiries = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedEnquiryIds(unassignedEnquiries.map((u) => u.id))
    } else {
      setSelectedEnquiryIds([])
    }
  }

  const toggleSelectEnquiry = (id: string) => {
    setSelectedEnquiryIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const handleManualAssign = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!targetAgentId || selectedEnquiryIds.length === 0) {
      setError('Please select at least one enquiry and a target agent.')
      return
    }

    setSubmitting(true)
    setError(null)
    try {
      let successCount = 0
      for (const enquiryId of selectedEnquiryIds) {
        const res = await fetch('/api/admin/assignments', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            method: 'single',
            enquiryId,
            agentId: targetAgentId,
            priority: assignPriority,
            notes: assignNotes,
          }),
        })
        if (res.ok) successCount++
      }

      setNotice(`Successfully assigned ${successCount} enquiry(s) to selected agent.`)
      setSelectedEnquiryIds([])
      setAssignNotes('')
      setTimeout(() => setNotice(null), 3500)
      loadData()
    } catch (err: any) {
      setError(err.message || 'Assignment failed.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleRoundRobin = async () => {
    if (unassignedEnquiries.length === 0) {
      setError('No unassigned enquiries to distribute.')
      return
    }

    setSubmitting(true)
    setError(null)
    try {
      const res = await fetch('/api/admin/assignments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ method: 'round_robin' }),
      })
      const data = await res.json()
      if (res.ok) {
        setNotice(`Round-Robin executed! Distributed ${data.assignedCount} enquiries across active agents.`)
        setTimeout(() => setNotice(null), 4000)
        loadData()
      } else {
        throw new Error(data.error || 'Round-robin execution failed.')
      }
    } catch (err: any) {
      setError(err.message || 'Round-robin distribution failed.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleAssignProperty = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedProperty || !propAgentId) return

    setSubmitting(true)
    setError(null)
    try {
      const res = await fetch('/api/admin/property-assignments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propertyId: selectedProperty.id,
          agentId: propAgentId,
          role: 'Managing Agent',
        }),
      })

      if (res.ok) {
        setNotice(`Assigned "${selectedProperty.title}" to designated managing agent.`)
        setSelectedProperty(null)
        setTimeout(() => setNotice(null), 3500)
        loadData()
      } else {
        const d = await res.json()
        throw new Error(d.error || 'Failed to assign property.')
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F7F7] flex flex-col font-sans text-[#171717]">
      {/* Header */}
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
            <span className="text-xs font-semibold text-[#111111]">Lead & Property Distribution Engine</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadData}
            className="p-2 hover:bg-[#F7F7F7] text-[#777777] hover:text-[#111111] rounded-xl border border-[#EAEAEA] transition-colors"
            title="Refresh assignments"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111111]">
            Workload & Lead Allocation Hub
          </h1>
          <p className="text-sm text-[#777777] mt-1">
            Distribute inbound property enquiries, allocate managing relationships, and optimize agent capacity.
          </p>
        </div>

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

        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center justify-between text-red-800 text-xs font-medium">
            <span className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-600" />
              {error}
            </span>
            <button onClick={() => setError(null)} className="text-red-700 hover:text-red-900">
              Dismiss
            </button>
          </div>
        )}

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 border-b border-[#EAEAEA] pb-1">
          <button
            onClick={() => setActiveTab('leads')}
            className={`px-4 py-2.5 text-xs font-semibold rounded-t-xl transition-all border-b-2 ${
              activeTab === 'leads'
                ? 'border-black text-[#111111] bg-white shadow-sm'
                : 'border-transparent text-[#777777] hover:text-[#111111]'
            }`}
          >
            Enquiry & Lead Allocation ({unassignedEnquiries.length} Unassigned)
          </button>
          <button
            onClick={() => setActiveTab('properties')}
            className={`px-4 py-2.5 text-xs font-semibold rounded-t-xl transition-all border-b-2 ${
              activeTab === 'properties'
                ? 'border-black text-[#111111] bg-white shadow-sm'
                : 'border-transparent text-[#777777] hover:text-[#111111]'
            }`}
          >
            Property Listing Assignments ({properties.length} Listings)
          </button>
        </div>

        {/* TAB 1: LEADS DISTRIBUTION */}
        {activeTab === 'leads' && (
          <div className="space-y-6">
            {/* Round Robin Automation Banner */}
            <div className="bg-[#111111] text-white rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 text-white text-[10px] font-bold uppercase tracking-wider mb-1">
                  <Zap className="w-3 h-3 text-amber-400" />
                  Automated Balancing Engine
                </div>
                <h2 className="text-base font-bold">Round-Robin Automated Distribution</h2>
                <p className="text-xs text-white/70 max-w-2xl">
                  Equally distributes unassigned customer enquiries across active agents in a fair, sequential order.
                  Immediate in-app notifications and SMS prompts are issued to receiving agents.
                </p>
              </div>
              <button
                onClick={handleRoundRobin}
                disabled={submitting || unassignedEnquiries.length === 0}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-white text-[#111111] hover:bg-neutral-200 text-xs font-bold rounded-xl transition-all shadow-md disabled:opacity-50 whitespace-nowrap self-start md:self-center"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Execute Round-Robin</span>
              </button>
            </div>

            {/* Agent Workload Status Cards */}
            <div>
              <h2 className="text-sm font-bold text-[#111111] mb-3">Live Agent Capacity & Workloads</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {workloads.map((agent) => {
                  const isHigh = agent.activeLeadsCount >= 10
                  return (
                    <div
                      key={agent.id}
                      className="bg-white p-4 rounded-2xl border border-[#EAEAEA] shadow-sm hover:border-black/30 transition-all"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-mono text-[10px] font-bold text-[#777777]">
                          {agent.agentCode || `AGT-${agent.id.slice(0, 4)}`}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            isHigh
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          }`}
                        >
                          {isHigh ? 'High Load' : 'Balanced'}
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-[#111111] truncate">{agent.name}</h4>
                      <p className="text-[11px] text-[#777777] mb-3 truncate">{agent.role}</p>

                      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#EAEAEA] text-center">
                        <div>
                          <span className="text-[10px] text-[#777777] block">Leads</span>
                          <span className="text-xs font-bold text-[#111111]">{agent.activeLeadsCount}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-[#777777] block">Tasks</span>
                          <span className="text-xs font-bold text-[#111111]">{agent.pendingTasksCount}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-[#777777] block">Deals</span>
                          <span className="text-xs font-bold text-[#111111]">{agent.activeDealsCount}</span>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Unassigned Leads Table & Manual Assignment Box */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white rounded-2xl border border-[#EAEAEA] overflow-hidden shadow-sm">
                <div className="p-4 border-b border-[#EAEAEA] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={
                        unassignedEnquiries.length > 0 &&
                        selectedEnquiryIds.length === unassignedEnquiries.length
                      }
                      onChange={handleSelectAllEnquiries}
                      className="rounded border-[#EAEAEA] text-black focus:ring-0"
                    />
                    <h3 className="text-xs font-bold text-[#111111]">
                      Unassigned Inbound Enquiries ({unassignedEnquiries.length})
                    </h3>
                  </div>
                  {selectedEnquiryIds.length > 0 && (
                    <span className="text-[11px] font-bold text-emerald-700">
                      {selectedEnquiryIds.length} Selected
                    </span>
                  )}
                </div>

                {unassignedEnquiries.length === 0 ? (
                  <div className="p-12 text-center text-xs text-[#777777]">
                    All enquiries are currently assigned to agents.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#F7F7F7] border-b border-[#EAEAEA] text-[#777777] uppercase font-bold text-[10px]">
                        <tr>
                          <th className="px-4 py-3 w-8"></th>
                          <th className="px-4 py-3">Customer</th>
                          <th className="px-4 py-3">Property of Interest</th>
                          <th className="px-4 py-3">Message</th>
                          <th className="px-4 py-3">Received</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EAEAEA]">
                        {unassignedEnquiries.map((enq) => {
                          const isSelected = selectedEnquiryIds.includes(enq.id)
                          return (
                            <tr
                              key={enq.id}
                              onClick={() => toggleSelectEnquiry(enq.id)}
                              className={`cursor-pointer transition-colors ${
                                isSelected ? 'bg-neutral-50' : 'hover:bg-[#F7F7F7]'
                              }`}
                            >
                              <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={() => toggleSelectEnquiry(enq.id)}
                                  className="rounded border-[#EAEAEA] text-black focus:ring-0"
                                />
                              </td>
                              <td className="px-4 py-3">
                                <p className="font-semibold text-[#111111]">{enq.name}</p>
                                <p className="text-[11px] text-[#777777]">{enq.phone}</p>
                              </td>
                              <td className="px-4 py-3 font-medium text-[#111111]">
                                {enq.property?.title || 'General Website Enquiry'}
                              </td>
                              <td className="px-4 py-3 text-[#777777] max-w-xs truncate">
                                {enq.message || 'Interested in property inspection and consultation.'}
                              </td>
                              <td className="px-4 py-3 text-[#777777] whitespace-nowrap">
                                {new Date(enq.createdAt).toLocaleDateString('en-IN')}
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Manual Assignment Panel */}
              <div className="bg-white rounded-2xl border border-[#EAEAEA] p-6 shadow-sm self-start">
                <h3 className="text-sm font-bold text-[#111111] mb-1">Delegate to Agent</h3>
                <p className="text-xs text-[#777777] mb-4">
                  Assign the selected {selectedEnquiryIds.length} lead(s) to a specific real estate advisor.
                </p>

                <form onSubmit={handleManualAssign} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-1.5">
                      Target Agent
                    </label>
                    <select
                      value={targetAgentId}
                      onChange={(e) => setTargetAgentId(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs font-medium text-[#111111] focus:outline-none focus:border-black"
                    >
                      {workloads.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name} ({a.role} &bull; {a.activeLeadsCount} active)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-1.5">
                      Priority Level
                    </label>
                    <select
                      value={assignPriority}
                      onChange={(e) => setAssignPriority(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs font-medium text-[#111111] focus:outline-none focus:border-black"
                    >
                      <option value="Urgent">Urgent (Immediate Callback)</option>
                      <option value="High">High Priority</option>
                      <option value="Medium">Medium Priority</option>
                      <option value="Low">Low Priority</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-1.5">
                      Assignment Notes for Agent
                    </label>
                    <textarea
                      rows={3}
                      value={assignNotes}
                      onChange={(e) => setAssignNotes(e.target.value)}
                      placeholder="e.g. Qualified buyer looking for 4 BHK Penthouse in Worli."
                      className="w-full px-3.5 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs focus:outline-none focus:border-black resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || selectedEnquiryIds.length === 0}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#111111] text-white hover:bg-black text-xs font-bold rounded-xl transition-all shadow-md disabled:opacity-50"
                  >
                    <UserCheck className="w-4 h-4" />
                    <span>Assign {selectedEnquiryIds.length} Enquiry(s)</span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PROPERTY ASSIGNMENTS */}
        {activeTab === 'properties' && (
          <div className="bg-white rounded-2xl border border-[#EAEAEA] overflow-hidden shadow-sm">
            <div className="p-4 border-b border-[#EAEAEA] flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#111111]">Property Managing Agent Directory</h3>
                <p className="text-xs text-[#777777]">
                  Assign dedicated agents to represent and manage customer tours for specific luxury inventory.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F7F7F7] border-b border-[#EAEAEA] text-[#777777] uppercase font-bold text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Property Title</th>
                    <th className="px-4 py-3">Location</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Assigned Managing Agent</th>
                    <th className="px-4 py-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAEAEA]">
                  {properties.map((prop) => (
                    <tr key={prop.id} className="hover:bg-[#F7F7F7]">
                      <td className="px-4 py-3 font-semibold text-[#111111]">{prop.title}</td>
                      <td className="px-4 py-3 text-[#777777]">{prop.locality}, {prop.city}</td>
                      <td className="px-4 py-3 font-bold text-[#111111]">{prop.priceDisplay}</td>
                      <td className="px-4 py-3">
                        {prop.agent ? (
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-[#111111] text-white flex items-center justify-center text-[10px] font-bold">
                              {prop.agent.name.charAt(0)}
                            </div>
                            <div>
                              <p className="font-semibold text-[#111111]">{prop.agent.name}</p>
                              <p className="text-[10px] text-[#777777]">{prop.agent.agentCode}</p>
                            </div>
                          </div>
                        ) : (
                          <span className="text-[11px] text-[#999999] italic">Unassigned (Corporate Listing)</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => {
                            setSelectedProperty(prop)
                            if (prop.agentId) setPropAgentId(prop.agentId)
                          }}
                          className="px-3 py-1 bg-white border border-[#EAEAEA] hover:bg-[#F7F7F7] text-[11px] font-semibold text-[#111111] rounded-xl transition-colors"
                        >
                          Change Manager
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Property Assignment Modal */}
      {selectedProperty && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#EAEAEA] max-w-md w-full p-6 shadow-2xl">
            <h3 className="text-base font-bold text-[#111111] mb-1">
              Assign Managing Agent
            </h3>
            <p className="text-xs text-[#777777] mb-4">
              Designate relationship manager for{' '}
              <span className="font-semibold text-[#111111]">"{selectedProperty.title}"</span>.
            </p>

            <form onSubmit={handleAssignProperty} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-1.5">
                  Select Real Estate Agent
                </label>
                <select
                  value={propAgentId}
                  onChange={(e) => setPropAgentId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs font-medium text-[#111111] focus:outline-none focus:border-black"
                >
                  {agents.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.role} &bull; {a.agentCode})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedProperty(null)}
                  className="px-4 py-2 border border-[#EAEAEA] text-xs font-semibold rounded-xl hover:bg-[#F7F7F7]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-[#111111] text-white text-xs font-bold rounded-xl hover:bg-black disabled:opacity-50"
                >
                  Assign Listing
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
