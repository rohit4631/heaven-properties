'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { AgentLayout } from '@/components/agent/AgentLayout'
import {
  Calendar,
  Clock,
  MapPin,
  Phone,
  Mail,
  CheckCircle2,
  XCircle,
  PlusCircle,
  CalendarCheck,
  AlertCircle,
  X,
  Filter,
} from 'lucide-react'

export default function AgentAppointmentsPage() {
  const [appointments, setAppointments] = useState<any[]>([])
  const [properties, setProperties] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('all')
  const [notice, setNotice] = useState<string | null>(null)

  // Feedback modal
  const [activeApp, setActiveApp] = useState<any>(null)
  const [feedbackModal, setFeedbackModal] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [interestLevel, setInterestLevel] = useState('High')

  // Schedule modal
  const [scheduleModal, setScheduleModal] = useState(false)
  const [propId, setPropId] = useState('')
  const [clientName, setClientName] = useState('')
  const [clientPhone, setClientPhone] = useState('')
  const [date, setDate] = useState('')
  const [timeSlot, setTimeSlot] = useState('11:00 AM - 12:00 PM')
  const [note, setNote] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const loadData = async () => {
    setLoading(true)
    try {
      const [appRes, propRes] = await Promise.all([
        fetch(`/api/agent/appointments?status=${statusFilter}`),
        fetch('/api/agent/properties'),
      ])

      if (appRes.ok) {
        const d = await appRes.json()
        setAppointments(d.appointments || [])
      }
      if (propRes.ok) {
        const pd = await propRes.json()
        setProperties(pd.properties || [])
        if (pd.properties?.length > 0 && !propId) {
          setPropId(pd.properties[0].id)
        }
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [statusFilter])

  const handleUpdateStatus = async (id: string, status: string, extraData: any = {}) => {
    try {
      const res = await fetch('/api/agent/appointments', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status, ...extraData }),
      })
      if (res.ok) {
        setNotice(`Appointment marked as ${status}`)
        setTimeout(() => setNotice(null), 3000)
        loadData()
      }
    } catch (e) {
      console.error(e)
    }
  }

  const handleCompleteWithFeedback = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeApp) return
    await handleUpdateStatus(activeApp.id, 'Completed', { feedback, interestLevel })
    setFeedbackModal(false)
    setActiveApp(null)
    setFeedback('')
  }

  const handleScheduleVisit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const res = await fetch('/api/agent/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propertyId: propId,
          clientName,
          clientPhone,
          date,
          timeSlot,
          note,
        }),
      })
      const d = await res.json()
      if (res.ok) {
        setNotice('Site visit scheduled successfully!')
        setScheduleModal(false)
        setClientName('')
        setClientPhone('')
        setDate('')
        setNote('')
        loadData()
        setTimeout(() => setNotice(null), 3000)
      } else {
        alert(d.warning || d.error || 'Failed to schedule')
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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111111] tracking-tight">
              Site Visits & Client Inspections
            </h1>
            <p className="text-xs text-[#777777] mt-1">
              Confirm appointments, reschedule tours, and record client purchase intent.
            </p>
          </div>

          <button
            onClick={() => setScheduleModal(true)}
            className="px-4 py-2.5 bg-[#111111] hover:bg-[#303030] text-white text-xs font-semibold uppercase rounded-full transition-colors flex items-center gap-1.5 w-fit shadow-sm"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Schedule New Visit</span>
          </button>
        </div>

        {notice && (
          <div className="p-3.5 bg-[#111111] text-white text-xs font-medium rounded-xl flex items-center gap-2 shadow-sm animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-white" />
            <span>{notice}</span>
          </div>
        )}

        {/* Filter Bar */}
        <div className="bg-white rounded-2xl border border-[#EAEAEA] p-4 shadow-sm flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold text-[#777777]">Filter Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-lg font-semibold text-[#111111]"
            >
              <option value="all">All Visits</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Pending">Pending</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>

          <span className="text-xs text-[#777777]">
            <strong>{appointments.length}</strong> site visits recorded
          </span>
        </div>

        {/* Appointments List */}
        <div className="space-y-3.5">
          {appointments.length > 0 ? (
            appointments.map((app) => (
              <div
                key={app.id}
                className="bg-white rounded-2xl border border-[#EAEAEA] p-5 shadow-sm hover:border-[#111111] transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="text-sm font-bold text-[#111111]">{app.clientName}</span>
                    <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                      app.status === 'Completed'
                        ? 'bg-emerald-100 text-emerald-800'
                        : app.status === 'Confirmed'
                        ? 'bg-[#111111] text-white'
                        : 'bg-[#F7F7F7] border border-[#EAEAEA] text-[#111111]'
                    }`}>
                      {app.status}
                    </span>
                    {app.interestLevel && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-neutral-100 text-[#111111]">
                        Interest: {app.interestLevel}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-[#111111] font-semibold">
                    {app.property?.title || 'Luxury Residence'}
                  </p>

                  <div className="flex items-center gap-3 text-xs text-[#777777] flex-wrap">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#111111]" />
                      <strong>{app.date}</strong> at <strong>{app.timeSlot}</strong>
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-[#111111]" />
                      <a href={`tel:${app.clientPhone}`} className="hover:underline">{app.clientPhone}</a>
                    </span>
                  </div>

                  {app.feedback && (
                    <p className="text-xs text-[#777777] italic bg-[#F7F7F7] p-2.5 rounded-xl border border-[#EAEAEA] mt-2">
                      Feedback: "{app.feedback}"
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 flex-wrap pt-2 md:pt-0 shrink-0">
                  {app.status !== 'Confirmed' && app.status !== 'Completed' && (
                    <button
                      onClick={() => handleUpdateStatus(app.id, 'Confirmed')}
                      className="px-3.5 py-1.5 bg-[#111111] hover:bg-[#303030] text-white text-xs font-semibold rounded-full shadow-sm"
                    >
                      Confirm
                    </button>
                  )}

                  {app.status !== 'Completed' && (
                    <button
                      onClick={() => {
                        setActiveApp(app)
                        setFeedbackModal(true)
                      }}
                      className="px-3.5 py-1.5 bg-white border border-[#EAEAEA] text-[#111111] hover:bg-[#F7F7F7] text-xs font-semibold rounded-full"
                    >
                      Mark Completed
                    </button>
                  )}

                  {app.status !== 'Cancelled' && app.status !== 'Completed' && (
                    <button
                      onClick={() => handleUpdateStatus(app.id, 'Cancelled')}
                      className="px-3 py-1.5 text-red-600 hover:bg-red-50 text-xs font-semibold rounded-full"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="py-16 text-center bg-white rounded-2xl border border-[#EAEAEA]">
              <Calendar className="w-10 h-10 text-[#777777] mx-auto mb-2" />
              <p className="text-sm font-bold text-[#111111]">No scheduled site visits</p>
              <p className="text-xs text-[#777777] mt-1">Schedule a new visit or select a different filter.</p>
            </div>
          )}
        </div>

        {/* Modal: Record Visit Feedback */}
        {feedbackModal && activeApp && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#EAEAEA]">
              <div className="flex items-center justify-between pb-3 border-b border-[#EAEAEA]">
                <h3 className="text-sm font-bold text-[#111111]">Record Site Visit Outcome</h3>
                <button onClick={() => setFeedbackModal(false)} className="p-1 hover:bg-[#F7F7F7] rounded-lg">
                  <X className="w-4 h-4 text-[#777777]" />
                </button>
              </div>

              <form onSubmit={handleCompleteWithFeedback} className="space-y-4 pt-4 text-xs">
                <div>
                  <p className="text-xs text-[#777777]">
                    Client: <strong>{activeApp.clientName}</strong> • Property: <strong>{activeApp.property?.title}</strong>
                  </p>
                </div>

                <div>
                  <label className="block font-semibold uppercase text-[#111111] mb-1">Customer Interest Level</label>
                  <select
                    value={interestLevel}
                    onChange={(e) => setInterestLevel(e.target.value)}
                    className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium text-[#111111]"
                  >
                    <option value="High">High – Ready for Negotiation / Token</option>
                    <option value="Medium">Medium – Considering Options</option>
                    <option value="Low">Low – Property Layout Mismatch</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold uppercase text-[#111111] mb-1">Visit Feedback & Notes *</label>
                  <textarea
                    rows={3}
                    required
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    placeholder="Describe client reactions, favorite features, price objections, next steps..."
                    className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium text-[#111111]"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setFeedbackModal(false)}
                    className="px-4 py-2 bg-white border border-[#EAEAEA] text-[#111111] font-semibold rounded-full"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-[#111111] hover:bg-[#303030] text-white font-semibold rounded-full"
                  >
                    Save & Mark Completed
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Schedule New Visit */}
        {scheduleModal && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-[#EAEAEA]">
              <div className="flex items-center justify-between pb-3 border-b border-[#EAEAEA]">
                <h3 className="text-sm font-bold text-[#111111]">Schedule Site Visit</h3>
                <button onClick={() => setScheduleModal(false)} className="p-1 hover:bg-[#F7F7F7] rounded-lg">
                  <X className="w-4 h-4 text-[#777777]" />
                </button>
              </div>

              <form onSubmit={handleScheduleVisit} className="space-y-4 pt-4 text-xs">
                <div>
                  <label className="block font-semibold uppercase text-[#111111] mb-1">Target Property *</label>
                  <select
                    value={propId}
                    onChange={(e) => setPropId(e.target.value)}
                    className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium text-[#111111]"
                  >
                    {properties.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title} ({p.locality}, {p.city})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold uppercase text-[#111111] mb-1">Client Name *</label>
                    <input
                      type="text"
                      required
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="e.g. Anand Mahindra"
                      className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold uppercase text-[#111111] mb-1">Client Phone *</label>
                    <input
                      type="text"
                      required
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      placeholder="+91 98200 12345"
                      className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold uppercase text-[#111111] mb-1">Inspection Date *</label>
                    <input
                      type="date"
                      required
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold uppercase text-[#111111] mb-1">Time Slot *</label>
                    <select
                      value={timeSlot}
                      onChange={(e) => setTimeSlot(e.target.value)}
                      className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium"
                    >
                      <option value="10:00 AM - 11:00 AM">10:00 AM - 11:00 AM</option>
                      <option value="11:00 AM - 12:00 PM">11:00 AM - 12:00 PM</option>
                      <option value="02:00 PM - 03:00 PM">02:00 PM - 03:00 PM</option>
                      <option value="04:00 PM - 05:00 PM">04:00 PM - 05:00 PM</option>
                      <option value="05:30 PM - 06:30 PM">05:30 PM - 06:30 PM</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold uppercase text-[#111111] mb-1">Inspection Notes</label>
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Special parking instructions, family member preferences..."
                    className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setScheduleModal(false)}
                    className="px-4 py-2 bg-white border border-[#EAEAEA] text-[#111111] font-semibold rounded-full"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2 bg-[#111111] hover:bg-[#303030] text-white font-semibold rounded-full"
                  >
                    {submitting ? 'Scheduling...' : 'Confirm Schedule'}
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
