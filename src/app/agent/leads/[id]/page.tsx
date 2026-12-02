'use client'

import React, { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { AgentLayout } from '@/components/agent/AgentLayout'
import {
  Phone,
  MessageSquare,
  Mail,
  Calendar,
  CheckCircle2,
  Clock,
  ArrowLeft,
  Building,
  PlusCircle,
  FileText,
  User,
  ShieldCheck,
  Tag,
  DollarSign,
  AlertCircle,
  Send,
} from 'lucide-react'

export default function LeadDetailPage() {
  const params = useParams()
  const router = useRouter()
  const leadId = params.id as string

  const [lead, setLead] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  // Status update
  const [status, setStatus] = useState('')
  const [priority, setPriority] = useState('')
  const [customerNotes, setCustomerNotes] = useState('')
  const [nextFollowUpDate, setNextFollowUpDate] = useState('')
  const [lostReason, setLostReason] = useState('')

  // New activity form
  const [actionType, setActionType] = useState('Call')
  const [activityDesc, setActivityDesc] = useState('')
  const [submittingAct, setSubmittingAct] = useState(false)

  const loadLead = async () => {
    try {
      const res = await fetch(`/api/agent/leads/${leadId}`)
      if (!res.ok) throw new Error('Lead not found or unauthorized')
      const data = await res.json()
      setLead(data.lead)
      setStatus(data.lead.status)
      setPriority(data.lead.priority)
      setCustomerNotes(data.lead.customerNotes || '')
      setNextFollowUpDate(data.lead.nextFollowUpDate || '')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (leadId) loadLead()
  }, [leadId])

  const handleUpdateLead = async () => {
    try {
      const res = await fetch(`/api/agent/leads/${leadId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status,
          priority,
          customerNotes,
          nextFollowUpDate,
          lostReason: status === 'Lost' ? lostReason : undefined,
        }),
      })
      if (res.ok) {
        setNotice('Customer profile and status updated successfully!')
        setTimeout(() => setNotice(null), 3000)
        loadLead()
      }
    } catch (e) {
      console.error(e)
    }
  }

  const handleAddActivity = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!activityDesc.trim()) return
    setSubmittingAct(true)
    try {
      const res = await fetch(`/api/agent/leads/${leadId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          actionType,
          description: activityDesc.trim(),
        }),
      })
      if (res.ok) {
        setActivityDesc('')
        setNotice('Interaction logged in communication timeline!')
        setTimeout(() => setNotice(null), 3000)
        loadLead()
      }
    } catch (e) {
      console.error(e)
    } finally {
      setSubmittingAct(false)
    }
  }

  if (loading) {
    return (
      <AgentLayout>
        <div className="py-20 text-center text-xs text-[#777777]">Loading customer dossier...</div>
      </AgentLayout>
    )
  }

  if (error || !lead) {
    return (
      <AgentLayout>
        <div className="p-8 bg-white rounded-2xl border border-[#EAEAEA] text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-red-600 mx-auto" />
          <h2 className="text-base font-bold text-[#111111]">{error || 'Lead not found'}</h2>
          <Link href="/agent/leads" className="text-xs font-semibold underline">
            Return to Leads Pipeline
          </Link>
        </div>
      </AgentLayout>
    )
  }

  return (
    <AgentLayout>
      <div className="space-y-6 max-w-5xl mx-auto animate-fadeIn">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between">
          <Link
            href="/agent/leads"
            className="inline-flex items-center gap-1.5 text-xs text-[#777777] hover:text-[#111111] font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Leads Pipeline</span>
          </Link>
          <span className="text-[11px] font-bold text-[#777777] uppercase tracking-wider">
            Lead Dossier • {lead.leadCode}
          </span>
        </div>

        {notice && (
          <div className="p-3.5 bg-[#111111] text-white text-xs font-medium rounded-xl flex items-center gap-2 shadow-sm animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-white" />
            <span>{notice}</span>
          </div>
        )}

        {/* Lead Summary Card & Actions */}
        <div className="bg-white rounded-2xl border border-[#EAEAEA] p-5 sm:p-7 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-2xl font-extrabold text-[#111111] tracking-tight">
                {lead.customerName}
              </h1>
              <span className="px-2.5 py-0.5 rounded text-[11px] font-bold uppercase bg-[#111111] text-white">
                {lead.status}
              </span>
              <span className="px-2.5 py-0.5 rounded text-[11px] font-bold uppercase bg-[#F7F7F7] border border-[#EAEAEA] text-[#111111]">
                Priority: {lead.priority}
              </span>
            </div>
            <p className="text-xs text-[#777777]">
              Interested in: <strong className="text-[#111111]">{lead.propertyTitle}</strong> • Budget: <strong className="text-[#111111]">{lead.budgetRange}</strong>
            </p>
          </div>

          {/* Quick Communication CTA Buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            <a
              href={`tel:${lead.customerPhone}`}
              className="px-4 py-2 bg-[#111111] hover:bg-[#303030] text-white text-xs font-semibold rounded-full transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Call Client</span>
            </a>
            <a
              href={`https://wa.me/${lead.customerPhone.replace(/[^0-9]/g, '')}`}
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 bg-white hover:bg-[#F7F7F7] text-[#111111] border border-[#EAEAEA] text-xs font-semibold rounded-full transition-colors flex items-center gap-1.5"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </a>
            {lead.customerEmail && (
              <a
                href={`mailto:${lead.customerEmail}`}
                className="px-4 py-2 bg-white hover:bg-[#F7F7F7] text-[#111111] border border-[#EAEAEA] text-xs font-semibold rounded-full transition-colors flex items-center gap-1.5"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Email</span>
              </a>
            )}
          </div>
        </div>

        {/* 2-Column Layout: Customer Details & Timeline */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
          {/* Left Column: Information & Status Controls */}
          <div className="space-y-6 lg:col-span-1">
            {/* Lead Status & Follow-Up Update Card */}
            <div className="bg-white rounded-2xl border border-[#EAEAEA] p-5 shadow-sm space-y-4 text-xs">
              <h3 className="font-bold text-[#111111] uppercase tracking-wider">
                Pipeline Controls
              </h3>

              <div>
                <label className="block font-semibold uppercase text-[#111111] mb-1">Update Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium text-[#111111]"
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
              </div>

              {status === 'Lost' && (
                <div>
                  <label className="block font-semibold uppercase text-[#111111] mb-1">Reason for Lost Lead</label>
                  <input
                    type="text"
                    value={lostReason}
                    onChange={(e) => setLostReason(e.target.value)}
                    placeholder="e.g. Budget mismatch, bought elsewhere"
                    className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium"
                  />
                </div>
              )}

              <div>
                <label className="block font-semibold uppercase text-[#111111] mb-1">Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium text-[#111111]"
                >
                  <option value="Urgent">Urgent</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold uppercase text-[#111111] mb-1">Next Follow-Up Date</label>
                <input
                  type="date"
                  value={nextFollowUpDate}
                  onChange={(e) => setNextFollowUpDate(e.target.value)}
                  className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium text-[#111111]"
                />
              </div>

              <div>
                <label className="block font-semibold uppercase text-[#111111] mb-1">Customer Notes</label>
                <textarea
                  rows={3}
                  value={customerNotes}
                  onChange={(e) => setCustomerNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium text-[#111111]"
                />
              </div>

              <button
                type="button"
                onClick={handleUpdateLead}
                className="w-full py-2.5 bg-[#111111] hover:bg-[#303030] text-white font-semibold uppercase rounded-full transition-colors"
              >
                Save Pipeline Changes
              </button>
            </div>

            {/* Requirement Specifications */}
            <div className="bg-white rounded-2xl border border-[#EAEAEA] p-5 shadow-sm space-y-3 text-xs">
              <h3 className="font-bold text-[#111111] uppercase tracking-wider">
                Client Profile
              </h3>
              <div className="space-y-2 text-[#777777]">
                <p><strong className="text-[#111111]">Mobile:</strong> {lead.customerPhone}</p>
                <p><strong className="text-[#111111]">Email:</strong> {lead.customerEmail || 'N/A'}</p>
                <p><strong className="text-[#111111]">Target Location:</strong> {lead.preferredLocation || 'Mumbai'}</p>
                <p><strong className="text-[#111111]">Property Type:</strong> {lead.propertyType}</p>
                <p><strong className="text-[#111111]">Requirement:</strong> {lead.requirement}</p>
                <p><strong className="text-[#111111]">Lead Source:</strong> {lead.source}</p>
                <p><strong className="text-[#111111]">Assigned By:</strong> {lead.assignedBy}</p>
              </div>
            </div>
          </div>

          {/* Right Column: Interaction Activity Timeline & Log Entry */}
          <div className="space-y-6 lg:col-span-2">
            {/* Quick Activity Logger */}
            <div className="bg-white rounded-2xl border border-[#EAEAEA] p-5 shadow-sm space-y-3">
              <h3 className="text-xs font-bold text-[#111111] uppercase tracking-wider">
                Log Customer Interaction
              </h3>

              <form onSubmit={handleAddActivity} className="space-y-3 text-xs">
                <div className="flex items-center gap-2">
                  {['Call', 'WhatsApp', 'Email', 'Site Visit', 'Note'].map((type) => (
                    <button
                      type="button"
                      key={type}
                      onClick={() => setActionType(type)}
                      className={`px-3 py-1.5 rounded-lg border font-semibold transition-all ${
                        actionType === type
                          ? 'bg-[#111111] text-white border-[#111111]'
                          : 'bg-[#F7F7F7] text-[#171717] border-[#EAEAEA] hover:border-[#111111]'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={activityDesc}
                    onChange={(e) => setActivityDesc(e.target.value)}
                    placeholder={`Describe ${actionType.toLowerCase()} discussion details, client feedback...`}
                    className="flex-1 px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium text-[#111111] focus:outline-none focus:border-[#111111]"
                  />
                  <button
                    type="submit"
                    disabled={submittingAct}
                    className="px-4 py-2.5 bg-[#111111] hover:bg-[#303030] text-white font-semibold rounded-xl flex items-center gap-1.5 shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Log</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Interaction Timeline */}
            <div className="bg-white rounded-2xl border border-[#EAEAEA] p-5 sm:p-6 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-[#111111] uppercase tracking-wider">
                Communication History & Activity Timeline
              </h3>

              <div className="space-y-4">
                {lead.activities && lead.activities.length > 0 ? (
                  lead.activities.map((act: any, i: number) => (
                    <div key={act.id || i} className="flex items-start gap-3 text-xs">
                      <div className="w-7 h-7 rounded-full bg-[#111111] text-white flex items-center justify-center shrink-0 mt-0.5">
                        <Clock className="w-3.5 h-3.5" />
                      </div>
                      <div className="flex-1 p-3 rounded-xl bg-[#F7F7F7] border border-[#EAEAEA]">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#111111]">{act.actionType}</span>
                          <span className="text-[10px] text-[#777777]">
                            {new Date(act.createdAt).toLocaleString('en-IN', {
                              dateStyle: 'medium',
                              timeStyle: 'short',
                            })}
                          </span>
                        </div>
                        <p className="text-[#171717] mt-1 leading-relaxed">{act.description}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-[#777777] py-4 text-center">No interactions logged yet.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AgentLayout>
  )
}
