'use client'

import React, { useState, useEffect } from 'react'
import { AgentLayout } from '@/components/agent/AgentLayout'
import {
  TrendingUp,
  Download,
  Calendar,
  CheckCircle2,
  Users,
  Building,
  Briefcase,
  BadgePercent,
  FileSpreadsheet,
} from 'lucide-react'

export default function AgentPerformancePage() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState('this_year')

  const loadPerformance = async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/agent/performance?range=${timeRange}`)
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
    loadPerformance()
  }, [timeRange])

  const kpis = data?.kpis || {}

  const handleExportCSV = () => {
    if (!data?.dealsSummary || data.dealsSummary.length === 0) {
      alert('No closed transaction records available for export.')
      return
    }

    const headers = ['Deal ID', 'Property Title', 'Client Name', 'Deal Amount (INR)', 'Deal Date', 'Commission (INR)']
    const rows = data.dealsSummary.map((d: any) => [
      d.dealCode,
      `"${d.propertyTitle.replace(/"/g, '""')}"`,
      `"${d.customerName}"`,
      d.dealAmount,
      d.dealDate || 'N/A',
      d.commissionAmount,
    ])

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e: any[]) => e.join(','))].join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', `hevan_agent_performance_${new Date().toISOString().split('T')[0]}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <AgentLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111111] tracking-tight">
              Performance Analytics & KPI Audit
            </h1>
            <p className="text-xs text-[#777777] mt-1">
              Conversion benchmarks, sales metrics, and authorized export reports.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="px-3 py-2 bg-white border border-[#EAEAEA] rounded-full text-xs font-semibold text-[#111111]"
            >
              <option value="this_month">This Month</option>
              <option value="last_month">Last Month</option>
              <option value="last_3_months">Last 3 Months</option>
              <option value="this_year">This Year (2026)</option>
              <option value="all">All-Time Performance</option>
            </select>

            <button
              onClick={handleExportCSV}
              className="px-4 py-2 bg-[#111111] hover:bg-[#303030] text-white text-xs font-semibold rounded-full transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Primary KPIs Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm">
            <span className="text-[11px] font-bold text-[#777777] uppercase tracking-wider">Leads Conversion</span>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#111111] mt-2">
              {kpis.conversionRate || '0.0'}%
            </p>
            <span className="text-[11px] text-[#777777] mt-1 inline-block">
              {kpis.convertedLeads || 0} converted / {kpis.totalLeads || 0} assigned
            </span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm">
            <span className="text-[11px] font-bold text-[#777777] uppercase tracking-wider">Total Sales Volume</span>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#111111] mt-2">
              {kpis.totalSalesVolumeDisplay || '₹0'}
            </p>
            <span className="text-[11px] text-emerald-600 font-semibold mt-1 inline-block">
              {kpis.dealsClosed || 0} closed deals
            </span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm">
            <span className="text-[11px] font-bold text-[#777777] uppercase tracking-wider">Average Deal Ticket</span>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#111111] mt-2">
              {kpis.avgDealValueDisplay || '₹0'}
            </p>
            <span className="text-[11px] text-[#777777] mt-1 inline-block">Per verified transaction</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm">
            <span className="text-[11px] font-bold text-[#777777] uppercase tracking-wider">Commission Generated</span>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#111111] mt-2">
              {kpis.totalCommissionEarnedDisplay || '₹0'}
            </p>
            <span className="text-[11px] text-[#777777] mt-1 inline-block">Net payable commission</span>
          </div>
        </div>

        {/* Operational Benchmarks Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm space-y-2">
            <h3 className="text-xs font-bold text-[#111111] uppercase tracking-wider">
              Customer Pipeline Funnel
            </h3>
            <div className="space-y-1.5 text-xs text-[#777777] pt-2">
              <div className="flex justify-between">
                <span>Total Assigned:</span>
                <strong className="text-[#111111]">{kpis.totalLeads || 0}</strong>
              </div>
              <div className="flex justify-between">
                <span>Contacted & Qualified:</span>
                <strong className="text-[#111111]">{kpis.contactedLeads || 0}</strong>
              </div>
              <div className="flex justify-between">
                <span>Successfully Converted:</span>
                <strong className="text-emerald-600">{kpis.convertedLeads || 0}</strong>
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm space-y-2">
            <h3 className="text-xs font-bold text-[#111111] uppercase tracking-wider">
              Property Portfolio Metric
            </h3>
            <div className="space-y-1.5 text-xs text-[#777777] pt-2">
              <div className="flex justify-between">
                <span>Submitted Listings:</span>
                <strong className="text-[#111111]">{kpis.totalProperties || 0}</strong>
              </div>
              <div className="flex justify-between">
                <span>Approved Active Listings:</span>
                <strong className="text-emerald-600">{kpis.approvedProperties || 0}</strong>
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm space-y-2">
            <h3 className="text-xs font-bold text-[#111111] uppercase tracking-wider">
              Inspection Tour Efficacy
            </h3>
            <div className="space-y-1.5 text-xs text-[#777777] pt-2">
              <div className="flex justify-between">
                <span>Total Visits Scheduled:</span>
                <strong className="text-[#111111]">{kpis.totalSiteVisits || 0}</strong>
              </div>
              <div className="flex justify-between">
                <span>Completed Walkthroughs:</span>
                <strong className="text-emerald-600">{kpis.completedSiteVisits || 0}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Closed Deals Historical Summary */}
        <div className="bg-white rounded-2xl border border-[#EAEAEA] p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#EAEAEA]">
            <h3 className="text-sm font-bold text-[#111111] uppercase tracking-wider">
              Verified Deals Audit Trail
            </h3>
            <span className="text-xs text-[#777777]">Backed by local SQLite database</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F7F7F7] text-[#777777] uppercase font-bold border-b border-[#EAEAEA]">
                <tr>
                  <th className="p-3">Deal Code</th>
                  <th className="p-3">Property</th>
                  <th className="p-3">Customer</th>
                  <th className="p-3">Sales Amount</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Gross Commission</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA]">
                {data?.dealsSummary && data.dealsSummary.length > 0 ? (
                  data.dealsSummary.map((d: any, idx: number) => (
                    <tr key={idx} className="hover:bg-[#F7F7F7]/60">
                      <td className="p-3 font-bold text-[#111111]">{d.dealCode}</td>
                      <td className="p-3 font-semibold text-[#111111]">{d.propertyTitle}</td>
                      <td className="p-3 text-[#777777]">{d.customerName}</td>
                      <td className="p-3 font-bold text-[#111111]">{d.dealAmountDisplay}</td>
                      <td className="p-3 text-[#777777]">{d.dealDate || 'Completed'}</td>
                      <td className="p-3 font-bold text-emerald-600">₹{d.commissionAmount.toLocaleString('en-IN')}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-[#777777]">
                      {loading ? 'Loading performance audit...' : 'No closed deals for the selected period.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AgentLayout>
  )
}
