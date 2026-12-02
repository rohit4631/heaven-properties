'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { AgentLayout } from '@/components/agent/AgentLayout'
import {
  Users,
  Search,
  Filter,
  PlusCircle,
  Phone,
  MessageSquare,
  Mail,
  Calendar,
  ChevronRight,
  Eye,
  CheckCircle2,
  Clock,
  AlertCircle,
  X,
} from 'lucide-react'

export default function AgentLeadsPage() {
  const [leads, setLeads] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [priorityFilter, setPriorityFilter] = useState('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [actionNotice, setActionNotice] = useState<string | null>(null)

  // New Lead Form State
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [propertyTitle, setPropertyTitle] = useState('')
  const [preferredLocation, setPreferredLocation] = useState('')
  const [budgetRange, setBudgetRange] = useState('₹5 Cr - ₹10 Cr')
  const [requirement, setRequirement] = useState('Buy')
  const [priority, setPriority] = useState('High')
  const [customerNotes, setCustomerNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const loadLeads = async () => {
    setLoading(true)
    try {
      let url = `/api/agent/leads?status=${statusFilter}&priority=${priorityFilter}`
      if (search) url += `&search=${encodeURIComponent(search)}`
      const res = await fetch(url)
      if (res.ok) {
        const data = await res.json()
        setLeads(data.leads || [])
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadLeads()
  }, [statusFilter, priorityFilter])

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    loadLeads()
  }

  const handleUpdateStatus = async (leadId: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/agent/leads/${leadId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })
      if (res.ok) {
        setActionNotice(`Lead status updated to ${newStatus}`)
        setTimeout(() => setActionNotice(null), 3000)
        loadLeads()
      }
    } catch (e) {
      console.error(e)
    }
  }

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const res = await fetch('/api/agent/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerPhone,
          customerEmail,
          propertyTitle,
          preferredLocation,
          budgetRange,
          requirement,
          priority,
          customerNotes,
        }),
      })
      if (res.ok) {
        setActionNotice('New client lead added to your pipeline!')
        setModalOpen(false)
        setCustomerName('')
        setCustomerPhone('')
        setCustomerEmail('')
        setPropertyTitle('')
        setPreferredLocation('')
        setCustomerNotes('')
        loadLeads()
        setTimeout(() => setActionNotice(null), 3000)
      }
    } catch (e) {
      console.error(e)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AgentLayout>
      <div className="space-y-6">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111111] tracking-tight">
              Lead Management Pipeline
            </h1>
            <p className="text-xs text-[#777777] mt-1">
              Qualified buyers, high-intent prospects, and active customer negotiations.
            </p>
          </div>

          <button
            onClick={() => setModalOpen(true)}
            className="px-4 py-2.5 bg-[#111111] hover:bg-[#303030] text-white text-xs font-semibold uppercase rounded-full transition-colors flex items-center gap-1.5 w-fit shadow-sm"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create New Lead</span>
          </button>
        </div>

        {actionNotice && (
          <div className="p-3.5 bg-[#111111] text-white text-xs font-medium rounded-xl flex items-center gap-2 animate-fadeIn shadow-sm">
            <CheckCircle2 className="w-4 h-4 text-white" />
            <span>{actionNotice}</span>
          </div>
        )}

        {/* Filter and Search Bar */}
        <div className="bg-white rounded-2xl border border-[#EAEAEA] p-4 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3">
          <form onSubmit={handleSearchSubmit} className="relative w-full md:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#777777]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer, phone, lead ID..."
              className="w-full pl-9 pr-4 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs font-medium text-[#111111] focus:outline-none focus:border-[#111111]"
            />
          </form>

          <div className="flex items-center gap-2.5 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
            <div className="flex items-center gap-1 text-xs text-[#777777] shrink-0">
              <Filter className="w-3.5 h-3.5" />
              <span>Status:</span>
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-lg text-xs font-semibold text-[#111111]"
            >
              <option value="all">All Statuses</option>
              <option value="New">New</option>
              <option value="Assigned">Assigned</option>
              <option value="Contacted">Contacted</option>
              <option value="Interested">Interested</option>
              <option value="Site Visit Scheduled">Visit Scheduled</option>
              <option value="Negotiation">Negotiation</option>
              <option value="Converted">Converted</option>
              <option value="Lost">Lost</option>
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="px-3 py-1.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-lg text-xs font-semibold text-[#111111]"
            >
              <option value="all">All Priorities</option>
              <option value="Urgent">Urgent</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
        </div>

        {/* Desktop Table View */}
        <div className="bg-white rounded-2xl border border-[#EAEAEA] shadow-sm overflow-hidden hidden md:block">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F7F7F7] text-[#777777] uppercase font-bold border-b border-[#EAEAEA]">
              <tr>
                <th className="p-3.5">Lead / ID</th>
                <th className="p-3.5">Customer Contact</th>
                <th className="p-3.5">Interested Property / Budget</th>
                <th className="p-3.5">Priority</th>
                <th className="p-3.5">Pipeline Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAEAEA]">
              {leads.length > 0 ? (
                leads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-[#F7F7F7]/60 transition-colors">
                    <td className="p-3.5">
                      <Link href={`/agent/leads/${lead.id}`} className="font-bold text-[#111111] hover:underline">
                        {lead.leadCode}
                      </Link>
                      <span className="block text-[11px] text-[#777777] mt-0.5">{lead.requirement}</span>
                    </td>
                    <td className="p-3.5">
                      <span className="font-bold text-[#111111]">{lead.customerName}</span>
                      <div className="flex items-center gap-2 mt-0.5">
                        <a href={`tel:${lead.customerPhone}`} className="text-[#777777] hover:text-[#111111] text-[11px]">
                          {lead.customerPhone}
                        </a>
                      </div>
                    </td>
                    <td className="p-3.5 max-w-xs">
                      <span className="font-semibold text-[#111111] truncate block">{lead.propertyTitle}</span>
                      <span className="text-[11px] text-[#777777]">{lead.budgetRange} • {lead.preferredLocation || 'Mumbai'}</span>
                    </td>
                    <td className="p-3.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        lead.priority === 'Urgent' || lead.priority === 'High'
                          ? 'bg-[#111111] text-white'
                          : 'bg-[#F7F7F7] border border-[#EAEAEA] text-[#111111]'
                      }`}>
                        {lead.priority}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <select
                        value={lead.status}
                        onChange={(e) => handleUpdateStatus(lead.id, e.target.value)}
                        className="px-2.5 py-1 bg-[#F7F7F7] border border-[#EAEAEA] rounded text-xs font-semibold text-[#111111]"
                      >
                        <option value="New">New</option>
                        <option value="Assigned">Assigned</option>
                        <option value="Contacted">Contacted</option>
                        <option value="Interested">Interested</option>
                        <option value="Follow-up Required">Follow-up Required</option>
                        <option value="Site Visit Scheduled">Site Visit Scheduled</option>
                        <option value="Negotiation">Negotiation</option>
                        <option value="Converted">Converted</option>
                        <option value="Lost">Lost</option>
                      </select>
                    </td>
                    <td className="p-3.5 text-right space-x-1.5">
                      <a
                        href={`https://wa.me/${lead.customerPhone.replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1.5 bg-[#F7F7F7] hover:bg-[#EAEAEA] border border-[#EAEAEA] rounded-lg inline-block text-[#111111]"
                        title="Chat on WhatsApp"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                      </a>
                      <a
                        href={`tel:${lead.customerPhone}`}
                        className="p-1.5 bg-[#F7F7F7] hover:bg-[#EAEAEA] border border-[#EAEAEA] rounded-lg inline-block text-[#111111]"
                        title="Call Customer"
                      >
                        <Phone className="w-3.5 h-3.5" />
                      </a>
                      <Link
                        href={`/agent/leads/${lead.id}`}
                        className="p-1.5 bg-[#111111] text-white rounded-lg inline-block"
                        title="View Full Profile"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-[#777777]">
                    {loading ? 'Loading leads...' : 'No customer leads match the selected filters.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Stacked Card View (<768px) */}
        <div className="md:hidden space-y-3">
          {leads.map((lead) => (
            <div key={lead.id} className="p-4 bg-white rounded-2xl border border-[#EAEAEA] shadow-sm space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold text-[#777777] uppercase">{lead.leadCode}</span>
                  <h4 className="text-sm font-bold text-[#111111]">{lead.customerName}</h4>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-[#111111] text-white">
                  {lead.status}
                </span>
              </div>

              <div className="text-xs text-[#777777] space-y-1">
                <p><strong className="text-[#111111]">Property:</strong> {lead.propertyTitle}</p>
                <p><strong className="text-[#111111]">Budget:</strong> {lead.budgetRange} ({lead.requirement})</p>
                <p><strong className="text-[#111111]">Contact:</strong> {lead.customerPhone}</p>
              </div>

              <div className="pt-2 border-t border-[#EAEAEA] flex items-center justify-between gap-2">
                <select
                  value={lead.status}
                  onChange={(e) => handleUpdateStatus(lead.id, e.target.value)}
                  className="px-2 py-1 bg-[#F7F7F7] border border-[#EAEAEA] rounded text-[11px] font-semibold text-[#111111]"
                >
                  <option value="New">New</option>
                  <option value="Contacted">Contacted</option>
                  <option value="Interested">Interested</option>
                  <option value="Site Visit Scheduled">Visit Scheduled</option>
                  <option value="Negotiation">Negotiation</option>
                  <option value="Converted">Converted</option>
                  <option value="Lost">Lost</option>
                </select>

                <div className="flex items-center gap-2">
                  <a
                    href={`tel:${lead.customerPhone}`}
                    className="p-1.5 bg-[#F7F7F7] rounded-lg text-[#111111]"
                  >
                    <Phone className="w-3.5 h-3.5" />
                  </a>
                  <Link
                    href={`/agent/leads/${lead.id}`}
                    className="px-3 py-1 bg-[#111111] text-white rounded-lg text-xs font-semibold"
                  >
                    View
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Modal: Create New Lead */}
        {modalOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-[#EAEAEA] max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-4 border-b border-[#EAEAEA]">
                <h3 className="text-base font-bold text-[#111111]">Create New Client Lead</h3>
                <button onClick={() => setModalOpen(false)} className="p-1 hover:bg-[#F7F7F7] rounded-lg">
                  <X className="w-5 h-5 text-[#777777]" />
                </button>
              </div>

              <form onSubmit={handleCreateLead} className="space-y-4 pt-4 text-xs">
                <div>
                  <label className="block font-semibold uppercase text-[#111111] mb-1">Customer Full Name *</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Ramesh Patel"
                    className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium text-[#111111]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold uppercase text-[#111111] mb-1">Mobile Number *</label>
                    <input
                      type="text"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+91 98200 12345"
                      className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium text-[#111111]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold uppercase text-[#111111] mb-1">Email Address</label>
                    <input
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="client@example.com"
                      className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium text-[#111111]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold uppercase text-[#111111] mb-1">Interested Property / Category</label>
                  <input
                    type="text"
                    value={propertyTitle}
                    onChange={(e) => setPropertyTitle(e.target.value)}
                    placeholder="e.g. Sea-Facing Sky Villa or Penthouse"
                    className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium text-[#111111]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold uppercase text-[#111111] mb-1">Budget Range</label>
                    <input
                      type="text"
                      value={budgetRange}
                      onChange={(e) => setBudgetRange(e.target.value)}
                      placeholder="e.g. ₹10 Cr - ₹18 Cr"
                      className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium text-[#111111]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold uppercase text-[#111111] mb-1">Priority</label>
                    <select
                      value={priority}
                      onChange={(e) => setPriority(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium text-[#111111]"
                    >
                      <option value="Urgent">Urgent</option>
                      <option value="High">High</option>
                      <option value="Medium">Medium</option>
                      <option value="Low">Low</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold uppercase text-[#111111] mb-1">Customer Requirements & Notes</label>
                  <textarea
                    rows={3}
                    value={customerNotes}
                    onChange={(e) => setCustomerNotes(e.target.value)}
                    placeholder="Preferences, family requirements, timeline to close..."
                    className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium text-[#111111]"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 bg-white border border-[#EAEAEA] text-[#111111] font-semibold rounded-full"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2 bg-[#111111] hover:bg-[#303030] text-white font-semibold rounded-full"
                  >
                    {submitting ? 'Creating...' : 'Save Lead'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AgentLayout>
  )
}
