'use client'

import React, { useState, useEffect } from 'react'
import { AgentLayout } from '@/components/agent/AgentLayout'
import {
  BadgePercent,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  ShieldCheck,
  Building,
  FileCheck,
} from 'lucide-react'

export default function AgentCommissionsPage() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  const loadCommissions = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/agent/commissions')
      if (res.ok) {
        const d = await res.json()
        setData(d)
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCommissions()
  }, [])

  const s = data?.summary || {}
  const commissions = data?.commissions || []

  return (
    <AgentLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111111] tracking-tight">
            Commission & Earnings Management
          </h1>
          <p className="text-xs text-[#777777] mt-1">
            Real-time tracking of deal commissions, executive approvals, and bank disbursements.
          </p>
        </div>

        {/* 4 Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm">
            <span className="text-[11px] font-bold text-[#777777] uppercase tracking-wider">Total Earned</span>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#111111] mt-2">
              {s.totalEarnedDisplay || '₹0'}
            </p>
            <span className="text-[11px] text-[#777777] font-medium mt-1 inline-block">Cumulative net commission</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm">
            <span className="text-[11px] font-bold text-[#777777] uppercase tracking-wider">Paid to Bank</span>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#111111] mt-2">
              {s.paidDisplay || '₹0'}
            </p>
            <span className="text-[11px] text-emerald-600 font-semibold mt-1 inline-block">Disbursed via NEFT/RTGS</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm">
            <span className="text-[11px] font-bold text-[#777777] uppercase tracking-wider">Approved (Payable)</span>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#111111] mt-2">
              {s.approvedDisplay || '₹0'}
            </p>
            <span className="text-[11px] text-[#111111] font-semibold mt-1 inline-block">Queued for payout</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm">
            <span className="text-[11px] font-bold text-[#777777] uppercase tracking-wider">Under Review</span>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#111111] mt-2">
              {s.pendingDisplay || '₹0'}
            </p>
            <span className="text-[11px] text-[#777777] font-medium mt-1 inline-block">Pending deal closing/audit</span>
          </div>
        </div>

        {/* Commission Statements Table */}
        <div className="bg-white rounded-2xl border border-[#EAEAEA] shadow-sm overflow-hidden hidden md:block">
          <div className="p-4 sm:p-5 border-b border-[#EAEAEA]">
            <h3 className="text-sm font-bold text-[#111111] uppercase tracking-wider">
              Commission Ledger & Payout History ({commissions.length})
            </h3>
          </div>

          <table className="w-full text-left text-xs">
            <thead className="bg-[#F7F7F7] text-[#777777] uppercase font-bold border-b border-[#EAEAEA]">
              <tr>
                <th className="p-3.5">Deal ID / Property</th>
                <th className="p-3.5">Deal Value</th>
                <th className="p-3.5">Rate & Gross</th>
                <th className="p-3.5">Deductions (TDS)</th>
                <th className="p-3.5">Net Payable</th>
                <th className="p-3.5">Approval Status</th>
                <th className="p-3.5">Payment Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAEAEA]">
              {commissions.length > 0 ? (
                commissions.map((c: any) => (
                  <tr key={c.id} className="hover:bg-[#F7F7F7]/60 transition-colors">
                    <td className="p-3.5">
                      <span className="font-bold text-[#111111] block">{c.deal?.dealCode}</span>
                      <span className="text-[11px] text-[#777777] truncate block max-w-xs">{c.deal?.propertyTitle}</span>
                      <span className="text-[10px] text-[#999999]">Client: {c.deal?.customerName}</span>
                    </td>
                    <td className="p-3.5 font-bold text-[#111111]">
                      ₹{c.dealAmount.toLocaleString('en-IN')}
                    </td>
                    <td className="p-3.5">
                      <span className="font-semibold text-[#111111]">₹{c.grossCommission.toLocaleString('en-IN')}</span>
                      <span className="block text-[10px] text-[#777777]">({c.commissionRate}%)</span>
                    </td>
                    <td className="p-3.5 text-red-600 font-medium">
                      -₹{c.deductions.toLocaleString('en-IN')}
                    </td>
                    <td className="p-3.5 font-extrabold text-[#111111]">
                      ₹{c.netPayable.toLocaleString('en-IN')}
                    </td>
                    <td className="p-3.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        c.approvalStatus === 'Approved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : c.approvalStatus === 'Rejected'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {c.approvalStatus}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                        c.paymentStatus === 'Paid'
                          ? 'bg-[#111111] text-white'
                          : 'bg-[#F7F7F7] border border-[#EAEAEA] text-[#111111]'
                      }`}>
                        {c.paymentStatus}
                      </span>
                      {c.paymentReference && (
                        <span className="block text-[10px] text-[#777777] font-mono mt-0.5">
                          {c.paymentReference}
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-[#777777]">
                    {loading ? 'Loading ledger...' : 'No commission records found.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile View */}
        <div className="md:hidden space-y-3">
          {commissions.map((c: any) => (
            <div key={c.id} className="p-4 bg-white rounded-2xl border border-[#EAEAEA] shadow-sm space-y-2">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold text-[#777777] uppercase">{c.deal?.dealCode}</span>
                  <h4 className="text-xs font-bold text-[#111111]">{c.deal?.propertyTitle}</h4>
                </div>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                  c.paymentStatus === 'Paid' ? 'bg-[#111111] text-white' : 'bg-neutral-100 text-[#111111]'
                }`}>
                  {c.paymentStatus}
                </span>
              </div>
              <div className="text-xs text-[#777777] space-y-0.5">
                <p><strong className="text-[#111111]">Deal Amount:</strong> ₹{c.dealAmount.toLocaleString('en-IN')}</p>
                <p><strong className="text-[#111111]">Net Payout:</strong> ₹{c.netPayable.toLocaleString('en-IN')}</p>
                <p><strong className="text-[#111111]">Approval:</strong> {c.approvalStatus}</p>
                {c.paymentReference && <p><strong className="text-[#111111]">Ref:</strong> {c.paymentReference}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </AgentLayout>
  )
}
