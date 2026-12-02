'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { Logo } from '@/components/brand/Logo'
import {
  Users,
  ArrowLeft,
  Shield,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Award,
  TrendingUp,
  Download,
  Calendar,
  Building,
  Target,
  DollarSign,
  Briefcase,
  ChevronRight,
  Flame,
  CheckSquare,
} from 'lucide-react'

export default function AdminAgentReportsPage() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [notice, setNotice] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const loadReports = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/admin/agent-reports')
      if (res.ok) {
        const d = await res.json()
        setData(d)
      } else {
        throw new Error('Failed to retrieve agent reports')
      }
    } catch (err: any) {
      console.error(err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    document.title = 'Hevan Admin | Reports'
    loadReports()
  }, [])

  const handleExportCSV = () => {
    if (!data?.leaderboards?.topBySales) return

    const rows = [
      ['Agent ID', 'Agent Name', 'Designation', 'Team Division', 'Sales Volume (INR)', 'Deals Closed', 'Conversion Rate %', 'Completed Site Visits'],
      ...data.leaderboards.topBySales.map((a: any) => [
        a.agentCode,
        `"${a.name}"`,
        `"${a.role}"`,
        `"${a.teamName}"`,
        a.salesValue,
        a.dealsCount,
        a.conversionRate,
        a.completedVisits,
      ]),
    ]

    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map((e) => e.join(',')).join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', `hevan_agent_performance_${new Date().toISOString().split('T')[0]}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    setNotice('Audit report CSV downloaded successfully.')
    setTimeout(() => setNotice(null), 3000)
  }

  if (loading || !data) {
    return (
      <div className="min-h-screen bg-[#F7F7F7] flex flex-col items-center justify-center p-4">
        <div className="w-8 h-8 border-2 border-black/20 border-t-black rounded-full animate-spin mb-3" />
        <p className="text-xs text-[#777777]">Computing company-wide real estate analytics...</p>
      </div>
    )
  }

  const { overview, leaderboards, teamPerformance } = data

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
            <span className="text-xs font-semibold text-[#111111]">Executive Performance & Leaderboards</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#111111] hover:bg-black text-white text-xs font-semibold rounded-xl transition-colors shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV Report</span>
          </button>
          <button
            onClick={loadReports}
            className="p-2 hover:bg-[#F7F7F7] text-[#777777] hover:text-[#111111] rounded-xl border border-[#EAEAEA] transition-colors"
            title="Refresh analytics"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111111]">
              Agent Performance & Corporate Intelligence
            </h1>
            <p className="text-sm text-[#777777] mt-1">
              Holistic company performance, team revenue benchmarks, conversion ratios, and official sales leaderboards.
            </p>
          </div>
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-2 px-4 py-2 border border-[#EAEAEA] bg-white hover:bg-[#F7F7F7] text-xs font-semibold rounded-xl transition-colors self-start"
          >
            <Download className="w-4 h-4" />
            <span>Download Full Audit</span>
          </button>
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

        {/* 5 Executive KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#777777]">Sales Headcount</p>
            <p className="text-2xl font-bold text-[#111111] mt-1">
              {overview.activeAgents} <span className="text-xs text-[#777777] font-normal">/ {overview.totalAgents}</span>
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#777777]">Total Deals Closed</p>
            <p className="text-2xl font-bold text-[#111111] mt-1">{overview.totalCompletedDeals}</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#777777]">Closed Sales Volume</p>
            <p className="text-2xl font-bold text-[#111111] mt-1">
              ₹{(overview.totalSalesValue / 10000000).toFixed(2)} Cr
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#777777]">Pipeline Conversion</p>
            <p className="text-2xl font-bold text-emerald-700 mt-1">
              {overview.conversionPercentage}%
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#777777]">Paid Commissions</p>
            <p className="text-2xl font-bold text-[#111111] mt-1">
              ₹{(overview.paidCommissions / 100000).toFixed(2)}L
            </p>
          </div>
        </div>

        {/* Leaderboards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Revenue Generators */}
          <div className="bg-white rounded-2xl border border-[#EAEAEA] p-6 shadow-sm">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#EAEAEA]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center">
                  <Flame className="w-4 h-4 text-amber-600" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#111111]">Top Revenue Producers</h3>
                  <p className="text-xs text-[#777777]">Ranked by total closed transaction volume</p>
                </div>
              </div>
              <span className="text-xs font-bold text-[#777777]">FY 2026-27</span>
            </div>

            <div className="space-y-3">
              {leaderboards.topBySales.map((agent: any, idx: number) => (
                <div
                  key={agent.id}
                  className="flex items-center justify-between p-3 bg-[#F7F7F7] rounded-xl hover:bg-neutral-100 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                        idx === 0
                          ? 'bg-amber-400 text-black'
                          : idx === 1
                          ? 'bg-neutral-300 text-black'
                          : idx === 2
                          ? 'bg-amber-700 text-white'
                          : 'bg-white text-[#777777] border border-[#EAEAEA]'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div>
                      <p className="font-bold text-xs text-[#111111]">{agent.name}</p>
                      <p className="text-[11px] text-[#777777]">
                        {agent.role} &bull; {agent.teamName}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-[#111111]">
                      ₹{(agent.salesValue / 10000000).toFixed(2)} Cr
                    </p>
                    <p className="text-[10px] text-[#777777]">{agent.dealsCount} deals closed</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Lead Conversion Champions */}
          <div className="bg-white rounded-2xl border border-[#EAEAEA] p-6 shadow-sm">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#EAEAEA]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center">
                  <Target className="w-4 h-4 text-emerald-600" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#111111]">Conversion Champions</h3>
                  <p className="text-xs text-[#777777]">Ranked by deal closing ratio from assigned leads</p>
                </div>
              </div>
              <span className="text-xs font-bold text-[#777777]">Efficiency</span>
            </div>

            <div className="space-y-3">
              {leaderboards.topByDeals.map((agent: any, idx: number) => (
                <div
                  key={agent.id}
                  className="flex items-center justify-between p-3 bg-[#F7F7F7] rounded-xl hover:bg-neutral-100 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold bg-white text-[#777777] border border-[#EAEAEA]">
                      {idx + 1}
                    </span>
                    <div>
                      <p className="font-bold text-xs text-[#111111]">{agent.name}</p>
                      <p className="text-[11px] text-[#777777]">{agent.teamName}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="inline-block px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {agent.conversionRate}% Conversion
                    </span>
                    <p className="text-[10px] text-[#777777] mt-0.5">{agent.completedVisits} visits conducted</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Team Performance Division Table */}
        <div className="bg-white rounded-2xl border border-[#EAEAEA] overflow-hidden shadow-sm">
          <div className="p-4 border-b border-[#EAEAEA]">
            <h3 className="text-sm font-bold text-[#111111]">Regional Division Performance</h3>
            <p className="text-xs text-[#777777]">Comparative breakdown of team revenue and production</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F7F7F7] border-b border-[#EAEAEA] text-[#777777] uppercase font-bold text-[10px]">
                <tr>
                  <th className="px-4 py-3">Team Division</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">City</th>
                  <th className="px-4 py-3">Headcount</th>
                  <th className="px-4 py-3">Deals Closed</th>
                  <th className="px-4 py-3">Gross Sales Volume</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA]">
                {teamPerformance.map((team: any) => (
                  <tr key={team.id} className="hover:bg-[#F7F7F7] transition-colors">
                    <td className="px-4 py-3 font-semibold text-[#111111]">{team.name}</td>
                    <td className="px-4 py-3 text-[#777777]">{team.department || 'Sales'}</td>
                    <td className="px-4 py-3 text-[#777777]">{team.city || 'Mumbai'}</td>
                    <td className="px-4 py-3 font-medium text-[#111111]">{team.membersCount} Advisors</td>
                    <td className="px-4 py-3 font-semibold text-[#111111]">{team.teamDeals}</td>
                    <td className="px-4 py-3 font-bold text-[#111111]">
                      ₹{(team.teamSales / 10000000).toFixed(2)} Cr
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  )
}
