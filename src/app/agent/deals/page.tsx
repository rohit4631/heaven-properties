'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { AgentLayout } from '@/components/agent/AgentLayout'
import {
  Briefcase,
  PlusCircle,
  Clock,
  CheckCircle2,
  AlertCircle,
  X,
  Building,
  DollarSign,
  TrendingUp,
  FileCheck,
} from 'lucide-react'

export default function AgentDealsPage() {
  const [deals, setDeals] = useState<any[]>([])
  const [properties, setProperties] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [stageFilter, setStageFilter] = useState('all')
  const [notice, setNotice] = useState<string | null>(null)
  const [modalOpen, setModalOpen] = useState(false)

  // Deal Form
  const [propertyTitle, setPropertyTitle] = useState('')
  const [propertyId, setPropertyId] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [originalAskingPrice, setOriginalAskingPrice] = useState('')
  const [dealAmount, setDealAmount] = useState('')
  const [dealStage, setDealStage] = useState('Negotiation')
  const [expectedClosingDate, setExpectedClosingDate] = useState('')
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const loadDeals = async () => {
    setLoading(true)
    try {
      const [dealsRes, propsRes] = await Promise.all([
        fetch(`/api/agent/deals?stage=${stageFilter}`),
        fetch('/api/agent/properties'),
      ])

      if (dealsRes.ok) {
        const d = await dealsRes.json()
        setDeals(d.deals || [])
      }
      if (propsRes.ok) {
        const pd = await propsRes.json()
        setProperties(pd.properties || [])
        if (pd.properties?.length > 0 && !propertyTitle) {
          setPropertyTitle(pd.properties[0].title)
          setPropertyId(pd.properties[0].id)
          setOriginalAskingPrice(pd.properties[0].price?.toString() || '')
        }
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDeals()
  }, [stageFilter])

  const completedDeals = deals.filter(d => d.dealStage === 'Deal Completed' && d.approvalStatus === 'Approved')
  const totalSalesValue = completedDeals.reduce((sum, d) => sum + d.dealAmount, 0)
  const avgDealValue = completedDeals.length > 0 ? Math.round(totalSalesValue / completedDeals.length) : 0

  const handleCreateDeal = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const res = await fetch('/api/agent/deals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propertyTitle,
          propertyId,
          customerName,
          customerPhone,
          customerEmail,
          originalAskingPrice: originalAskingPrice ? parseFloat(originalAskingPrice) : undefined,
          dealAmount: parseFloat(dealAmount),
          dealStage,
          expectedClosingDate,
          notes,
        }),
      })

      if (res.ok) {
        setNotice('New real estate deal created! Commission queued for Admin verification.')
        setModalOpen(false)
        setCustomerName('')
        setCustomerPhone('')
        setDealAmount('')
        setNotes('')
        loadDeals()
        setTimeout(() => setNotice(null), 3000)
      }
    } catch (e) {
      console.error(e)
    } finally {
      setSubmitting(false)
    }
  }

  const formatINR = (val: number) => {
    if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`
    if (val >= 100000) return `₹${(val / 100000).toFixed(2)} Lakh`
    return `₹${val.toLocaleString('en-IN')}`
  }

  return (
    <AgentLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111111] tracking-tight">
              Deals & Sales Pipeline ({deals.length})
            </h1>
            <p className="text-xs text-[#777777] mt-1">
              Track transaction stages, closing milestones, and approved sales volume.
            </p>
          </div>

          <button
            onClick={() => setModalOpen(true)}
            className="px-4 py-2.5 bg-[#111111] hover:bg-[#303030] text-white text-xs font-semibold uppercase rounded-full transition-colors flex items-center gap-1.5 w-fit shadow-sm"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Record Deal</span>
          </button>
        </div>

        {notice && (
          <div className="p-3.5 bg-[#111111] text-white text-xs font-medium rounded-xl flex items-center gap-2 shadow-sm animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-white" />
            <span>{notice}</span>
          </div>
        )}

        {/* 3 Summary Analytics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm">
            <span className="text-[11px] font-bold text-[#777777] uppercase tracking-wider">Total Sales Volume</span>
            <p className="text-2xl font-extrabold text-[#111111] mt-1.5">
              {formatINR(totalSalesValue)}
            </p>
            <span className="text-[11px] text-[#777777] font-medium mt-0.5 inline-block">Approved closed deals</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm">
            <span className="text-[11px] font-bold text-[#777777] uppercase tracking-wider">Completed Transactions</span>
            <p className="text-2xl font-extrabold text-[#111111] mt-1.5">
              {completedDeals.length}
            </p>
            <span className="text-[11px] text-[#777777] font-medium mt-0.5 inline-block">Deals finalized</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm">
            <span className="text-[11px] font-bold text-[#777777] uppercase tracking-wider">Average Deal Ticket</span>
            <p className="text-2xl font-extrabold text-[#111111] mt-1.5">
              {formatINR(avgDealValue)}
            </p>
            <span className="text-[11px] text-[#777777] font-medium mt-0.5 inline-block">Per completed transaction</span>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="bg-white rounded-2xl border border-[#EAEAEA] p-4 shadow-sm flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold text-[#777777]">Filter Stage:</span>
            <select
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value)}
              className="px-3 py-1.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-lg font-semibold text-[#111111]"
            >
              <option value="all">All Deal Stages</option>
              <option value="Initial Discussion">Initial Discussion</option>
              <option value="Negotiation">Negotiation</option>
              <option value="Token Received">Token Received</option>
              <option value="Agreement Signed">Agreement Signed</option>
              <option value="Deal Completed">Deal Completed</option>
              <option value="Deal Cancelled">Deal Cancelled</option>
            </select>
          </div>
        </div>

        {/* Deals Table */}
        <div className="bg-white rounded-2xl border border-[#EAEAEA] shadow-sm overflow-hidden hidden md:block">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F7F7F7] text-[#777777] uppercase font-bold border-b border-[#EAEAEA]">
              <tr>
                <th className="p-3.5">Deal ID / Date</th>
                <th className="p-3.5">Property & Customer</th>
                <th className="p-3.5">Deal Amount</th>
                <th className="p-3.5">Stage</th>
                <th className="p-3.5">Admin Approval</th>
                <th className="p-3.5">Commission Preview</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAEAEA]">
              {deals.length > 0 ? (
                deals.map((deal) => (
                  <tr key={deal.id} className="hover:bg-[#F7F7F7]/60 transition-colors">
                    <td className="p-3.5">
                      <span className="font-bold text-[#111111]">{deal.dealCode}</span>
                      <span className="block text-[11px] text-[#777777] mt-0.5">{deal.dealDate || 'Recently recorded'}</span>
                    </td>
                    <td className="p-3.5 max-w-xs">
                      <span className="font-bold text-[#111111] block truncate">{deal.propertyTitle}</span>
                      <span className="text-[11px] text-[#777777]">Buyer: {deal.customerName} ({deal.customerPhone})</span>
                    </td>
                    <td className="p-3.5 font-extrabold text-[#111111]">
                      ₹{deal.dealAmount.toLocaleString('en-IN')}
                    </td>
                    <td className="p-3.5">
                      <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase bg-[#111111] text-white">
                        {deal.dealStage}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                        deal.approvalStatus === 'Approved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : deal.approvalStatus === 'Rejected'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {deal.approvalStatus}
                      </span>
                    </td>
                    <td className="p-3.5 font-bold text-[#111111]">
                      {deal.commission ? `₹${deal.commission.netPayable.toLocaleString('en-IN')}` : `₹${deal.commissionAmount.toLocaleString('en-IN')}`}
                      <span className="block text-[10px] text-[#777777] font-normal">
                        ({deal.commissionRate}% of deal)
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-[#777777]">
                    No deals recorded under this stage.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile View */}
        <div className="md:hidden space-y-3">
          {deals.map((deal) => (
            <div key={deal.id} className="p-4 bg-white rounded-2xl border border-[#EAEAEA] shadow-sm space-y-2">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold text-[#777777] uppercase">{deal.dealCode}</span>
                  <h4 className="text-xs font-bold text-[#111111]">{deal.propertyTitle}</h4>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-[#111111] text-white">
                  {deal.dealStage}
                </span>
              </div>
              <div className="text-xs text-[#777777] space-y-0.5">
                <p><strong className="text-[#111111]">Buyer:</strong> {deal.customerName}</p>
                <p><strong className="text-[#111111]">Deal Amount:</strong> ₹{deal.dealAmount.toLocaleString('en-IN')}</p>
                <p><strong className="text-[#111111]">Approval:</strong> {deal.approvalStatus}</p>
                <p><strong className="text-[#111111]">Commission:</strong> ₹{deal.commissionAmount.toLocaleString('en-IN')}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Modal: Record Deal */}
        {modalOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-[#EAEAEA] max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-[#EAEAEA]">
                <h3 className="text-sm font-bold text-[#111111]">Record Transaction / Deal</h3>
                <button onClick={() => setModalOpen(false)} className="p-1 hover:bg-[#F7F7F7] rounded-lg">
                  <X className="w-4 h-4 text-[#777777]" />
                </button>
              </div>

              <form onSubmit={handleCreateDeal} className="space-y-4 pt-4 text-xs">
                <div>
                  <label className="block font-semibold uppercase text-[#111111] mb-1">Property Title *</label>
                  <input
                    type="text"
                    required
                    value={propertyTitle}
                    onChange={(e) => setPropertyTitle(e.target.value)}
                    placeholder="e.g. Signature Sea Residence, Worli"
                    className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold uppercase text-[#111111] mb-1">Customer Name *</label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Sanjay Singhania"
                      className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold uppercase text-[#111111] mb-1">Customer Phone *</label>
                    <input
                      type="text"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+91 98200 12345"
                      className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold uppercase text-[#111111] mb-1">Original Asking Price (₹)</label>
                    <input
                      type="number"
                      value={originalAskingPrice}
                      onChange={(e) => setOriginalAskingPrice(e.target.value)}
                      placeholder="185000000"
                      className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold uppercase text-[#111111] mb-1">Final Agreed Deal Amount (₹) *</label>
                    <input
                      type="number"
                      required
                      value={dealAmount}
                      onChange={(e) => setDealAmount(e.target.value)}
                      placeholder="178000000"
                      className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-bold text-[#111111]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold uppercase text-[#111111] mb-1">Deal Stage</label>
                    <select
                      value={dealStage}
                      onChange={(e) => setDealStage(e.target.value)}
                      className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium"
                    >
                      <option value="Initial Discussion">Initial Discussion</option>
                      <option value="Negotiation">Negotiation</option>
                      <option value="Offer Submitted">Offer Submitted</option>
                      <option value="Token Received">Token Received</option>
                      <option value="Agreement Signed">Agreement Signed</option>
                      <option value="Deal Completed">Deal Completed (Request Verification)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold uppercase text-[#111111] mb-1">Expected Closing Date</label>
                    <input
                      type="date"
                      value={expectedClosingDate}
                      onChange={(e) => setExpectedClosingDate(e.target.value)}
                      className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium"
                    />
                  </div>
                </div>

                {dealAmount && (
                  <div className="p-3 bg-[#F7F7F7] rounded-xl border border-[#EAEAEA] text-xs">
                    <p className="font-semibold text-[#111111]">Estimated Commission Preview:</p>
                    <p className="text-[#777777] mt-0.5">
                      1.5% Gross: <strong>₹{(parseFloat(dealAmount) * 0.015).toLocaleString('en-IN')}</strong> • Net Payable (after TDS): <strong>₹{(parseFloat(dealAmount) * 0.015 * 0.9).toLocaleString('en-IN')}</strong>
                    </p>
                  </div>
                )}

                <div>
                  <label className="block font-semibold uppercase text-[#111111] mb-1">Transaction Notes</label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Token payment details, payment schedule, registry date..."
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
                    {submitting ? 'Recording...' : 'Submit Deal Record'}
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
