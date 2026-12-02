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
  Clock,
  Eye,
  Check,
  X,
  ChevronRight,
  FileText,
  User,
  Building,
} from 'lucide-react'

export default function AdminDealsPage() {
  const [deals, setDeals] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [stageFilter, setStageFilter] = useState('all')
  const [approvalFilter, setApprovalFilter] = useState('all')
  const [notice, setNotice] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Inspection & Review Modal
  const [selectedDeal, setSelectedDeal] = useState<any>(null)
  const [actionNotes, setActionNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const loadDeals = async () => {
    setLoading(true)
    setError(null)
    try {
      let url = `/api/admin/deals?stage=${stageFilter}&approvalStatus=${approvalFilter}`
      const res = await fetch(url)
      if (res.ok) {
        const data = await res.json()
        setDeals(data.deals || [])
      } else {
        throw new Error('Failed to retrieve deals')
      }
    } catch (err: any) {
      console.error(err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    document.title = 'Hevan Admin | Deal Approvals'
  }, [])

  useEffect(() => {
    loadDeals()
  }, [stageFilter, approvalFilter])

  const handleUpdateDealStatus = async (
    dealId: string,
    newApprovalStatus: 'Approved' | 'Rejected',
    newStage?: string
  ) => {
    setSubmitting(true)
    setError(null)
    try {
      const res = await fetch('/api/admin/deals', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: dealId,
          approvalStatus: newApprovalStatus,
          dealStage: newStage || (newApprovalStatus === 'Approved' ? 'Deal Completed' : 'Closed Lost'),
          approvalNotes: actionNotes,
        }),
      })

      if (res.ok) {
        setNotice(
          `Deal ${newApprovalStatus === 'Approved' ? 'Approved & Authorized' : 'Rejected'}. Agent notified.`
        )
        setSelectedDeal(null)
        setActionNotes('')
        setTimeout(() => setNotice(null), 3500)
        loadDeals()
      } else {
        const d = await res.json()
        throw new Error(d.error || 'Failed to update deal status')
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const totalClosedVolume = deals
    .filter((d) => d.dealStage === 'Deal Completed' && d.approvalStatus === 'Approved')
    .reduce((sum, d) => sum + (d.dealAmount || 0), 0)

  const pendingApprovalsCount = deals.filter((d) => d.approvalStatus === 'Pending Review').length

  const totalCommissionsCalculated = deals
    .filter((d) => d.approvalStatus === 'Approved')
    .reduce((sum, d) => sum + (d.commissionAmount || 0), 0)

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
            <span className="text-xs font-semibold text-[#111111]">Transaction Approvals & Audit</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadDeals}
            className="p-2 hover:bg-[#F7F7F7] text-[#777777] hover:text-[#111111] rounded-xl border border-[#EAEAEA] transition-colors"
            title="Refresh deals"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111111]">
            Sales Verification & Deal Audit
          </h1>
          <p className="text-sm text-[#777777] mt-1">
            Review completed real estate transactions, authorize agent commission disbursements, and verify deal contracts.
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
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#777777]">Total Deals Recorded</p>
            <p className="text-2xl font-bold text-[#111111] mt-1">{deals.length}</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#777777]">Approved Sales Volume</p>
            <p className="text-2xl font-bold text-[#111111] mt-1">
              ₹{(totalClosedVolume / 10000000).toFixed(2)} Cr
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#777777]">Pending Verification</p>
            <p className="text-2xl font-bold text-amber-700 mt-1">{pendingApprovalsCount}</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#777777]">Approved Commission</p>
            <p className="text-2xl font-bold text-emerald-700 mt-1">
              ₹{(totalCommissionsCalculated / 100000).toFixed(2)} Lakh
            </p>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="bg-white p-4 rounded-2xl border border-[#EAEAEA] flex flex-wrap items-center justify-between gap-3 shadow-sm">
          <div className="flex flex-wrap items-center gap-3">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#777777] mb-1">
                Deal Stage
              </label>
              <select
                value={stageFilter}
                onChange={(e) => setStageFilter(e.target.value)}
                className="px-3 py-1.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs font-medium focus:outline-none focus:border-black"
              >
                <option value="all">All Deal Stages</option>
                <option value="Qualified Lead">Qualified Lead</option>
                <option value="Site Visit Completed">Site Visit Completed</option>
                <option value="Negotiation">Negotiation</option>
                <option value="Under Contract">Under Contract</option>
                <option value="Deal Completed">Deal Completed</option>
                <option value="Closed Lost">Closed Lost</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#777777] mb-1">
                Approval Status
              </label>
              <select
                value={approvalFilter}
                onChange={(e) => setApprovalFilter(e.target.value)}
                className="px-3 py-1.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs font-medium focus:outline-none focus:border-black"
              >
                <option value="all">All Approval States</option>
                <option value="Pending Review">Pending Review</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>

          <Link
            href="/admin/commissions"
            className="text-xs font-semibold text-[#111111] hover:underline"
          >
            Go to Commission Payouts &rarr;
          </Link>
        </div>

        {/* Deals Table */}
        <div className="bg-white rounded-2xl border border-[#EAEAEA] overflow-hidden shadow-sm">
          {deals.length === 0 ? (
            <div className="p-16 text-center text-xs text-[#777777]">
              No transactions match the selected filter criteria.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F7F7F7] border-b border-[#EAEAEA] text-[#777777] uppercase font-bold text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Deal Code</th>
                    <th className="px-4 py-3">Property Title</th>
                    <th className="px-4 py-3">Agent</th>
                    <th className="px-4 py-3">Client</th>
                    <th className="px-4 py-3">Deal Amount</th>
                    <th className="px-4 py-3">Stage</th>
                    <th className="px-4 py-3">Agent Commission</th>
                    <th className="px-4 py-3">Admin Status</th>
                    <th className="px-4 py-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAEAEA]">
                  {deals.map((deal) => (
                    <tr key={deal.id} className="hover:bg-[#F7F7F7] transition-colors">
                      <td className="px-4 py-3 font-mono font-bold text-[#111111]">{deal.dealCode}</td>
                      <td className="px-4 py-3 font-semibold text-[#111111] max-w-xs truncate">
                        {deal.propertyTitle}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#111111]">{deal.agent?.name}</p>
                        <p className="text-[10px] text-[#777777] font-mono">{deal.agent?.agentCode}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-[#111111]">{deal.customerName}</p>
                        <p className="text-[11px] text-[#777777]">{deal.customerPhone}</p>
                      </td>
                      <td className="px-4 py-3 font-bold text-[#111111]">
                        ₹{deal.dealAmount.toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F7F7F7] border border-[#EAEAEA] text-[#111111]">
                          {deal.dealStage}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-semibold text-emerald-700">
                        ₹{(deal.commissionAmount || 0).toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            deal.approvalStatus === 'Approved'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : deal.approvalStatus === 'Rejected'
                              ? 'bg-red-50 text-red-700 border border-red-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          {deal.approvalStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => {
                            setSelectedDeal(deal)
                            setActionNotes(deal.approvalNotes || '')
                          }}
                          className="px-3 py-1 bg-white border border-[#EAEAEA] hover:bg-[#F7F7F7] text-[11px] font-semibold text-[#111111] rounded-xl transition-colors"
                        >
                          Inspect & Audit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* Inspect & Review Modal */}
      {selectedDeal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#EAEAEA] max-w-xl w-full p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-3">
              <div>
                <h3 className="text-base font-bold text-[#111111]">Deal Verification Dossier</h3>
                <p className="text-xs text-[#777777] font-mono">Reference: {selectedDeal.dealCode}</p>
              </div>
              <button
                onClick={() => setSelectedDeal(null)}
                className="p-1 hover:bg-[#F7F7F7] rounded-lg text-[#777777]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="p-3 bg-[#F7F7F7] rounded-xl border border-[#EAEAEA]">
                <span className="text-[10px] font-bold uppercase text-[#777777] block">Property</span>
                <span className="font-bold text-[#111111] block mt-0.5">{selectedDeal.propertyTitle}</span>
              </div>
              <div className="p-3 bg-[#F7F7F7] rounded-xl border border-[#EAEAEA]">
                <span className="text-[10px] font-bold uppercase text-[#777777] block">Transaction Value</span>
                <span className="font-bold text-base text-[#111111] block mt-0.5">
                  ₹{selectedDeal.dealAmount.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="p-3 bg-[#F7F7F7] rounded-xl border border-[#EAEAEA]">
                <span className="text-[10px] font-bold uppercase text-[#777777] block">Representing Agent</span>
                <span className="font-semibold text-[#111111] block mt-0.5">
                  {selectedDeal.agent?.name} ({selectedDeal.agent?.agentCode})
                </span>
              </div>
              <div className="p-3 bg-[#F7F7F7] rounded-xl border border-[#EAEAEA]">
                <span className="text-[10px] font-bold uppercase text-[#777777] block">Buyer Client</span>
                <span className="font-semibold text-[#111111] block mt-0.5">
                  {selectedDeal.customerName} ({selectedDeal.customerPhone})
                </span>
              </div>
            </div>

            <div className="p-3 bg-emerald-50/60 border border-emerald-100 rounded-xl text-xs space-y-1">
              <div className="flex justify-between font-semibold text-emerald-900">
                <span>Calculated Commission (1.5% Standard Rate):</span>
                <span>₹{(selectedDeal.commissionAmount || 0).toLocaleString('en-IN')}</span>
              </div>
              <p className="text-[11px] text-emerald-700">
                Approving this transaction will authorize the commission ledger entry for payout disbursement.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-1.5">
                Audit Notes / Approval Justification
              </label>
              <textarea
                rows={3}
                value={actionNotes}
                onChange={(e) => setActionNotes(e.target.value)}
                placeholder="All sale agreement documents, token transfer receipts, and customer KYC verified."
                className="w-full px-3.5 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs focus:outline-none focus:border-black resize-none"
              />
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[#EAEAEA]">
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleUpdateDealStatus(selectedDeal.id, 'Rejected')}
                className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold rounded-xl border border-red-200 transition-colors"
              >
                Reject Transaction
              </button>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedDeal(null)}
                  className="px-4 py-2 border border-[#EAEAEA] text-xs font-semibold rounded-xl hover:bg-[#F7F7F7]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleUpdateDealStatus(selectedDeal.id, 'Approved', 'Deal Completed')}
                  className="px-5 py-2 bg-[#111111] hover:bg-black text-white text-xs font-bold rounded-xl transition-all shadow-md flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>Authorize & Approve Deal</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
