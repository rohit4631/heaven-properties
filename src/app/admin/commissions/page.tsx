'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { Logo } from '@/components/brand/Logo'
import {
  Users,
  ArrowLeft,
  Shield,
  CheckCircle2,
  XCircle,
  AlertCircle,
  RefreshCw,
  Search,
  Filter,
  DollarSign,
  TrendingUp,
  CreditCard,
  Send,
  Lock,
  ChevronRight,
  ExternalLink,
  Award,
  Calendar,
} from 'lucide-react'

export default function AdminCommissionsPage() {
  const [commissions, setCommissions] = useState<any[]>([])
  const [policies, setPolicies] = useState<any[]>([])
  const [summary, setSummary] = useState<any>({
    totalGross: 0,
    totalNet: 0,
    totalPaid: 0,
    totalPending: 0,
  })
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('all')
  const [notice, setNotice] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'ledger' | 'policies'>('ledger')

  // Payout Modal
  const [payoutModalOpen, setPayoutModalOpen] = useState(false)
  const [selectedCommission, setSelectedCommission] = useState<any>(null)
  const [paymentReference, setPaymentReference] = useState('')
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0])
  const [deductions, setDeductions] = useState('0')
  const [payoutNotes, setPayoutNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const loadData = async () => {
    setLoading(true)
    setError(null)
    try {
      let url = `/api/admin/commissions?paymentStatus=${statusFilter}`
      const res = await fetch(url)
      if (res.ok) {
        const data = await res.json()
        setCommissions(data.commissions || [])
        setPolicies(data.policies || [])
        setSummary(data.summary || summary)
      } else {
        throw new Error('Failed to retrieve commissions')
      }
    } catch (err: any) {
      console.error(err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    document.title = 'Hevan Admin | Commissions'
  }, [])

  useEffect(() => {
    loadData()
  }, [statusFilter])

  const handleAuthorize = async (id: string) => {
    try {
      const res = await fetch('/api/admin/commissions', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id,
          approvalStatus: 'Approved',
        }),
      })

      if (res.ok) {
        setNotice('Commission record authorized for disbursement.')
        setTimeout(() => setNotice(null), 3000)
        loadData()
      }
    } catch (err: any) {
      setError(err.message)
    }
  }

  const handleRecordPayout = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedCommission) return

    setSubmitting(true)
    setError(null)
    try {
      const res = await fetch('/api/admin/commissions', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedCommission.id,
          paymentStatus: 'Paid',
          paymentReference: paymentReference || `NEFT-${Date.now().toString().slice(-8)}`,
          paymentDate,
          deductions: parseFloat(deductions) || 0,
          notes: payoutNotes,
        }),
      })

      const data = await res.json()
      if (res.ok) {
        setNotice(`Payout disbursed successfully to ${selectedCommission.agent?.name}!`)
        setPayoutModalOpen(false)
        setSelectedCommission(null)
        setTimeout(() => setNotice(null), 3500)
        loadData()
      } else {
        throw new Error(data.error || 'Payout recording failed')
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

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
            <span className="text-xs font-semibold text-[#111111]">Commission Ledger & Disbursements</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadData}
            className="p-2 hover:bg-[#F7F7F7] text-[#777777] hover:text-[#111111] rounded-xl border border-[#EAEAEA] transition-colors"
            title="Refresh records"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111111]">
            Agent Commission & Payouts Engine
          </h1>
          <p className="text-sm text-[#777777] mt-1">
            Authorize earned commissions, audit tax deductions (TDS), execute disbursements, and monitor corporate policies.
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

        {/* 4 Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#777777]">Gross Accrued</p>
            <p className="text-2xl font-bold text-[#111111] mt-1">
              ₹{(summary.totalGross / 100000).toFixed(2)} Lakh
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#777777]">Net Payable</p>
            <p className="text-2xl font-bold text-[#111111] mt-1">
              ₹{(summary.totalNet / 100000).toFixed(2)} Lakh
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#777777]">Total Paid Out</p>
            <p className="text-2xl font-bold text-emerald-700 mt-1">
              ₹{(summary.totalPaid / 100000).toFixed(2)} Lakh
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#777777]">Pending Disbursement</p>
            <p className="text-2xl font-bold text-amber-700 mt-1">
              ₹{(summary.totalPending / 100000).toFixed(2)} Lakh
            </p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 border-b border-[#EAEAEA] pb-1">
          <button
            onClick={() => setActiveTab('ledger')}
            className={`px-4 py-2.5 text-xs font-semibold rounded-t-xl transition-all border-b-2 ${
              activeTab === 'ledger'
                ? 'border-black text-[#111111] bg-white shadow-sm'
                : 'border-transparent text-[#777777] hover:text-[#111111]'
            }`}
          >
            Commission Disbursements Ledger ({commissions.length})
          </button>
          <button
            onClick={() => setActiveTab('policies')}
            className={`px-4 py-2.5 text-xs font-semibold rounded-t-xl transition-all border-b-2 ${
              activeTab === 'policies'
                ? 'border-black text-[#111111] bg-white shadow-sm'
                : 'border-transparent text-[#777777] hover:text-[#111111]'
            }`}
          >
            Corporate Commission Policies ({policies.length})
          </button>
        </div>

        {/* TAB 1: COMMISSION DISBURSEMENT LEDGER */}
        {activeTab === 'ledger' && (
          <div className="space-y-4">
            {/* Filter Bar */}
            <div className="bg-white p-4 rounded-2xl border border-[#EAEAEA] flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-[#111111]">Filter Payment Status:</span>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-1.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs font-medium focus:outline-none focus:border-black"
                >
                  <option value="all">All Records</option>
                  <option value="Paid">Disbursed / Paid</option>
                  <option value="Pending">Pending Payout</option>
                  <option value="Approved">Approved for Release</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              <Link
                href="/admin/agent-deals"
                className="text-xs font-semibold text-[#111111] hover:underline"
              >
                Inspect Deal Pipeline &rarr;
              </Link>
            </div>

            {/* Ledger Table */}
            <div className="bg-white rounded-2xl border border-[#EAEAEA] overflow-hidden shadow-sm">
              {commissions.length === 0 ? (
                <div className="p-16 text-center text-xs text-[#777777]">
                  No commission entries found.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#F7F7F7] border-b border-[#EAEAEA] text-[#777777] uppercase font-bold text-[10px]">
                      <tr>
                        <th className="px-4 py-3">Deal Code</th>
                        <th className="px-4 py-3">Property</th>
                        <th className="px-4 py-3">Agent</th>
                        <th className="px-4 py-3">Gross</th>
                        <th className="px-4 py-3">TDS / Deductions</th>
                        <th className="px-4 py-3">Net Payable</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Payment Ref</th>
                        <th className="px-4 py-3">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EAEAEA]">
                      {commissions.map((comm) => (
                        <tr key={comm.id} className="hover:bg-[#F7F7F7] transition-colors">
                          <td className="px-4 py-3 font-mono font-bold text-[#111111]">
                            {comm.deal?.dealCode || 'DEAL'}
                          </td>
                          <td className="px-4 py-3 font-medium text-[#111111] max-w-xs truncate">
                            {comm.deal?.propertyTitle || 'Luxury Listing'}
                          </td>
                          <td className="px-4 py-3">
                            <p className="font-semibold text-[#111111]">{comm.agent?.name}</p>
                            <p className="text-[10px] text-[#777777] font-mono">{comm.agent?.agentCode}</p>
                          </td>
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
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                comm.paymentStatus === 'Paid'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-amber-50 text-amber-700 border border-amber-200'
                              }`}
                            >
                              {comm.paymentStatus}
                            </span>
                          </td>
                          <td className="px-4 py-3 font-mono text-[11px] text-[#777777]">
                            {comm.paymentReference || 'Unpaid'}
                          </td>
                          <td className="px-4 py-3">
                            {comm.paymentStatus === 'Paid' ? (
                              <span className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Disbursed
                              </span>
                            ) : (
                              <button
                                onClick={() => {
                                  setSelectedCommission(comm)
                                  setDeductions(String(comm.deductions || 0))
                                  setPaymentReference(`NEFT-${Date.now().toString().slice(-8)}`)
                                  setPayoutModalOpen(true)
                                }}
                                className="px-3 py-1 bg-[#111111] hover:bg-black text-white text-[11px] font-semibold rounded-xl transition-colors shadow-sm"
                              >
                                Record Payout
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: COMMISSION POLICIES */}
        {activeTab === 'policies' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {policies.map((policy) => (
              <div
                key={policy.id}
                className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F7F7F7] border border-[#EAEAEA] text-[#111111]">
                    {policy.role || 'Standard Tier'}
                  </span>
                  <span className="text-xl font-bold text-[#111111]">
                    {policy.commissionPercentage}%
                  </span>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-[#111111]">{policy.name}</h4>
                  <p className="text-[11px] text-[#777777] mt-1 leading-relaxed">
                    {policy.description || 'Corporate payout rule applicable on verified closing contracts.'}
                  </p>
                </div>

                <div className="pt-2 border-t border-[#EAEAEA] text-[10px] text-[#999999] flex justify-between">
                  <span>Policy ID: {policy.id.slice(0, 8)}</span>
                  <span>Active</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Record Payout Modal */}
      {payoutModalOpen && selectedCommission && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#EAEAEA] max-w-lg w-full p-6 shadow-2xl space-y-5">
            <div>
              <h3 className="text-base font-bold text-[#111111]">Execute Commission Payout</h3>
              <p className="text-xs text-[#777777]">
                Disburse earnings to{' '}
                <span className="font-semibold text-[#111111]">
                  {selectedCommission.agent?.name} ({selectedCommission.agent?.agentCode})
                </span>
                .
              </p>
            </div>

            <div className="p-3 bg-[#F7F7F7] rounded-xl border border-[#EAEAEA] grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-[10px] font-bold uppercase text-[#777777] block">Gross Commission</span>
                <span className="font-bold text-sm text-[#111111] block mt-0.5">
                  ₹{selectedCommission.grossCommission.toLocaleString('en-IN')}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-[#777777] block">Net Payable</span>
                <span className="font-bold text-sm text-emerald-700 block mt-0.5">
                  ₹{selectedCommission.netPayable.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <form onSubmit={handleRecordPayout} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-1.5">
                  Transaction / NEFT / UTR Reference Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={paymentReference}
                  onChange={(e) => setPaymentReference(e.target.value)}
                  placeholder="e.g. NEFT-HDFC0029104"
                  className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs font-mono focus:outline-none focus:border-black"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-1.5">
                    Disbursement Date
                  </label>
                  <input
                    type="date"
                    required
                    value={paymentDate}
                    onChange={(e) => setPaymentDate(e.target.value)}
                    className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs focus:outline-none focus:border-black"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-1.5">
                    TDS / Deductions (₹)
                  </label>
                  <input
                    type="number"
                    value={deductions}
                    onChange={(e) => setDeductions(e.target.value)}
                    className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs focus:outline-none focus:border-black"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-1.5">
                  Remarks / Payout Notes
                </label>
                <textarea
                  rows={2}
                  value={payoutNotes}
                  onChange={(e) => setPayoutNotes(e.target.value)}
                  placeholder="Transferred to registered agent bank account via corporate treasury."
                  className="w-full px-3.5 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs focus:outline-none focus:border-black resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-[#EAEAEA]">
                <button
                  type="button"
                  onClick={() => setPayoutModalOpen(false)}
                  className="px-4 py-2 border border-[#EAEAEA] text-xs font-semibold rounded-xl hover:bg-[#F7F7F7]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2 bg-[#111111] hover:bg-black text-white text-xs font-bold rounded-xl transition-all shadow-md disabled:opacity-50"
                >
                  Confirm Disbursement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
