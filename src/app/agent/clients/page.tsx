'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { AgentLayout } from '@/components/agent/AgentLayout'
import {
  Contact,
  Search,
  PlusCircle,
  Phone,
  MessageSquare,
  Mail,
  ChevronRight,
  X,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'

export default function AgentClientsPage() {
  const [clients, setClients] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Add client form
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [preferredLocation, setPreferredLocation] = useState('')
  const [budgetRange, setBudgetRange] = useState('₹5 Cr - ₹15 Cr')
  const [requirement, setRequirement] = useState('Buy')
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const loadClients = async () => {
    setLoading(true)
    try {
      let url = '/api/agent/clients'
      if (search) url += `?search=${encodeURIComponent(search)}`
      const res = await fetch(url)
      if (res.ok) {
        const d = await res.json()
        setClients(d.clients || [])
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadClients()
  }, [])

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    loadClients()
  }

  const handleRegisterClient = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const res = await fetch('/api/agent/clients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          email,
          preferredLocation,
          budgetRange,
          requirement,
          notes,
        }),
      })

      const d = await res.json()
      if (!res.ok) {
        throw new Error(d.error || 'Failed to register client')
      }

      setNotice('Client added to directory successfully!')
      setModalOpen(false)
      setName('')
      setPhone('')
      setEmail('')
      setPreferredLocation('')
      setNotes('')
      loadClients()
      setTimeout(() => setNotice(null), 3000)
    } catch (err: any) {
      setError(err.message)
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
              Customer & Client Directory ({clients.length})
            </h1>
            <p className="text-xs text-[#777777] mt-1">
              Private buyer portfolio, verified contacts, and individual requirement profiles.
            </p>
          </div>

          <button
            onClick={() => {
              setError(null)
              setModalOpen(true)
            }}
            className="px-4 py-2.5 bg-[#111111] hover:bg-[#303030] text-white text-xs font-semibold uppercase rounded-full transition-colors flex items-center gap-1.5 w-fit shadow-sm"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add Client</span>
          </button>
        </div>

        {notice && (
          <div className="p-3.5 bg-[#111111] text-white text-xs font-medium rounded-xl flex items-center gap-2 shadow-sm animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-white" />
            <span>{notice}</span>
          </div>
        )}

        {/* Search */}
        <div className="bg-white rounded-2xl border border-[#EAEAEA] p-4 shadow-sm">
          <form onSubmit={handleSearchSubmit} className="relative max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#777777]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by client name, mobile or email..."
              className="w-full pl-9 pr-4 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs font-medium text-[#111111] focus:outline-none focus:border-[#111111]"
            />
          </form>
        </div>

        {/* Clients Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {clients.length > 0 ? (
            clients.map((c) => (
              <div
                key={c.id}
                className="bg-white rounded-2xl border border-[#EAEAEA] p-5 shadow-sm hover:border-[#111111] transition-all flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-[#111111]">{c.customerName}</h3>
                      <span className="text-[11px] text-[#777777]">{c.leadCode}</span>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-[#111111] text-white">
                      {c.status}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs text-[#777777] mt-3">
                    <p><strong className="text-[#111111]">Requirement:</strong> {c.requirement} ({c.propertyType})</p>
                    <p><strong className="text-[#111111]">Budget:</strong> {c.budgetRange}</p>
                    <p><strong className="text-[#111111]">Target Location:</strong> {c.preferredLocation || 'Mumbai'}</p>
                    <p><strong className="text-[#111111]">Contact:</strong> {c.customerPhone}</p>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#EAEAEA] flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <a
                      href={`tel:${c.customerPhone}`}
                      className="p-1.5 bg-[#F7F7F7] hover:bg-[#EAEAEA] border border-[#EAEAEA] rounded-lg text-[#111111]"
                      title="Call"
                    >
                      <Phone className="w-3.5 h-3.5" />
                    </a>
                    <a
                      href={`https://wa.me/${c.customerPhone.replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="p-1.5 bg-[#F7F7F7] hover:bg-[#EAEAEA] border border-[#EAEAEA] rounded-lg text-[#111111]"
                      title="WhatsApp"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                    </a>
                  </div>

                  <Link
                    href={`/agent/leads/${c.id}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#111111] hover:underline"
                  >
                    <span>View Dossier</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full py-16 text-center bg-white rounded-2xl border border-[#EAEAEA]">
              <Contact className="w-10 h-10 text-[#777777] mx-auto mb-2" />
              <p className="text-sm font-bold text-[#111111]">No clients found</p>
              <p className="text-xs text-[#777777] mt-1">Add a new buyer to your CRM directory.</p>
            </div>
          )}
        </div>

        {/* Modal: Add Client */}
        {modalOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-[#EAEAEA]">
              <div className="flex items-center justify-between pb-3 border-b border-[#EAEAEA]">
                <h3 className="text-sm font-bold text-[#111111]">Register Direct Client</h3>
                <button onClick={() => setModalOpen(false)} className="p-1 hover:bg-[#F7F7F7] rounded-lg">
                  <X className="w-4 h-4 text-[#777777]" />
                </button>
              </div>

              {error && (
                <div className="mt-3 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleRegisterClient} className="space-y-4 pt-4 text-xs">
                <div>
                  <label className="block font-semibold uppercase text-[#111111] mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Alok Goel"
                    className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold uppercase text-[#111111] mb-1">Phone Number *</label>
                    <input
                      type="text"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98200 12345"
                      className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold uppercase text-[#111111] mb-1">Email</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="alok@example.com"
                      className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold uppercase text-[#111111] mb-1">Preferred Location</label>
                    <input
                      type="text"
                      value={preferredLocation}
                      onChange={(e) => setPreferredLocation(e.target.value)}
                      placeholder="e.g. Worli Sea Face"
                      className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold uppercase text-[#111111] mb-1">Budget Range</label>
                    <input
                      type="text"
                      value={budgetRange}
                      onChange={(e) => setBudgetRange(e.target.value)}
                      placeholder="e.g. ₹8 Cr - ₹14 Cr"
                      className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold uppercase text-[#111111] mb-1">Requirement Notes</label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Specific floor height, balcony views, timeline..."
                    className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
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
                    {submitting ? 'Registering...' : 'Save Client'}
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
