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
  PlusCircle,
  Building,
  UserCheck,
  ChevronRight,
  MapPin,
  Briefcase,
  X,
} from 'lucide-react'

export default function AdminTeamsPage() {
  const [teams, setTeams] = useState<any[]>([])
  const [agents, setAgents] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [notice, setNotice] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Create Team Modal
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [teamName, setTeamName] = useState('')
  const [teamDepartment, setTeamDepartment] = useState('Luxury Residential')
  const [teamCity, setTeamCity] = useState('Mumbai')
  const [teamDescription, setTeamDescription] = useState('')
  const [teamLeaderId, setTeamLeaderId] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const loadData = async () => {
    setLoading(true)
    setError(null)
    try {
      const [teamsRes, agentsRes] = await Promise.all([
        fetch('/api/admin/teams'),
        fetch('/api/admin/agents'),
      ])

      if (teamsRes.ok) {
        const tData = await teamsRes.json()
        setTeams(tData.teams || [])
      }

      if (agentsRes.ok) {
        const aData = await agentsRes.json()
        setAgents(aData.agents || [])
        if (aData.agents?.length > 0 && !teamLeaderId) {
          setTeamLeaderId(aData.agents[0].id)
        }
      }
    } catch (err: any) {
      console.error(err)
      setError('Failed to load teams data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    document.title = 'Hevan Admin | Teams'
    loadData()
  }, [])

  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!teamName.trim()) {
      setError('Team name is required.')
      return
    }

    setSubmitting(true)
    setError(null)
    try {
      const res = await fetch('/api/admin/teams', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: teamName.trim(),
          department: teamDepartment,
          city: teamCity,
          description: teamDescription,
          teamLeaderId: teamLeaderId || null,
        }),
      })

      const data = await res.json()
      if (res.ok) {
        setNotice(`Team "${data.team?.name}" created successfully!`)
        setCreateModalOpen(false)
        setTeamName('')
        setTeamDescription('')
        setTimeout(() => setNotice(null), 3500)
        loadData()
      } else {
        throw new Error(data.error || 'Failed to create team.')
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
            <span className="text-xs font-semibold text-[#111111]">Teams & Department Divisions</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setCreateModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#111111] hover:bg-black text-white text-xs font-semibold rounded-xl transition-colors shadow-sm"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Create New Team</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111111]">
              Teams & Regional Divisions
            </h1>
            <p className="text-sm text-[#777777] mt-1">
              Organize real estate advisors into specialized squads, assign team leads, and monitor regional territory goals.
            </p>
          </div>
          <button
            onClick={() => setCreateModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#111111] hover:bg-black text-white text-xs font-bold rounded-xl transition-all shadow-md self-start"
          >
            <PlusCircle className="w-4 h-4" />
            <span>New Team</span>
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

        {/* 3 Overview Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#777777]">Total Divisions</p>
            <p className="text-2xl font-bold text-[#111111] mt-1">{teams.length}</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#777777]">Assigned Advisors</p>
            <p className="text-2xl font-bold text-[#111111] mt-1">
              {teams.reduce((sum, t) => sum + (t.members?.length || 0), 0)}
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#EAEAEA] shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#777777]">Independent Advisors</p>
            <p className="text-2xl font-bold text-[#111111] mt-1">
              {agents.filter((a) => !a.teamId).length}
            </p>
          </div>
        </div>

        {/* Team Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {teams.map((team) => (
            <div
              key={team.id}
              className="bg-white rounded-2xl border border-[#EAEAEA] p-6 shadow-sm flex flex-col justify-between hover:border-black/30 transition-all"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F7F7F7] border border-[#EAEAEA] text-[#111111]">
                    {team.department || 'Sales'}
                  </span>
                  <span className="flex items-center gap-1 text-[11px] text-[#777777]">
                    <MapPin className="w-3.5 h-3.5" />
                    {team.city || 'Mumbai'}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-[#111111] mb-1.5">{team.name}</h3>
                <p className="text-xs text-[#777777] leading-relaxed mb-4">
                  {team.description || 'Specialized real estate consultancy squad representing prime listings.'}
                </p>

                {/* Team Members List */}
                <div className="space-y-2 border-t border-[#EAEAEA] pt-4 mb-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#777777] block">
                    Assigned Advisors ({team.members?.length || 0})
                  </span>
                  {team.members?.length === 0 ? (
                    <p className="text-[11px] text-[#999999] italic">No agents assigned yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {team.members.map((member: any) => (
                        <div
                          key={member.id}
                          className="flex items-center justify-between p-2 bg-[#F7F7F7] rounded-xl text-xs"
                        >
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-[#111111] text-white flex items-center justify-center text-[10px] font-bold">
                              {member.name.charAt(0)}
                            </div>
                            <div>
                              <p className="font-semibold text-[#111111]">{member.name}</p>
                              <p className="text-[10px] text-[#777777]">{member.role}</p>
                            </div>
                          </div>
                          <span className="font-mono text-[10px] text-[#777777]">{member.agentCode}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-[#EAEAEA] flex items-center justify-between text-xs">
                <Link
                  href="/admin/agents"
                  className="font-semibold text-[#111111] hover:underline"
                >
                  Manage Agents &rarr;
                </Link>
                <span className="text-[11px] text-[#999999]">
                  Created {new Date(team.createdAt).toLocaleDateString('en-IN')}
                </span>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Create Team Modal */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#EAEAEA] max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-3">
              <h3 className="text-base font-bold text-[#111111]">Establish New Team Squad</h3>
              <button
                onClick={() => setCreateModalOpen(false)}
                className="p-1 hover:bg-[#F7F7F7] rounded-lg text-[#777777]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTeam} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-1.5">
                  Team Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  placeholder="e.g. Bandra & Khar Luxury Elite"
                  className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs focus:outline-none focus:border-black"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-1.5">
                    Department
                  </label>
                  <select
                    value={teamDepartment}
                    onChange={(e) => setTeamDepartment(e.target.value)}
                    className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs focus:outline-none focus:border-black"
                  >
                    <option value="Luxury Residential">Luxury Residential</option>
                    <option value="Commercial & Offices">Commercial & Offices</option>
                    <option value="NRI Advisory Services">NRI Advisory Services</option>
                    <option value="New Launch Projects">New Launch Projects</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-1.5">
                    Base City
                  </label>
                  <input
                    type="text"
                    value={teamCity}
                    onChange={(e) => setTeamCity(e.target.value)}
                    className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs focus:outline-none focus:border-black"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-1.5">
                  Select Team Leader
                </label>
                <select
                  value={teamLeaderId}
                  onChange={(e) => setTeamLeaderId(e.target.value)}
                  className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs focus:outline-none focus:border-black"
                >
                  <option value="">-- No Direct Team Lead --</option>
                  {agents.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.agentCode} &bull; {a.role})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-1.5">
                  Territory / Scope Description
                </label>
                <textarea
                  rows={2}
                  value={teamDescription}
                  onChange={(e) => setTeamDescription(e.target.value)}
                  placeholder="Specialized advisory team covering seafront high-rises and private bungalows."
                  className="w-full px-3.5 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs focus:outline-none focus:border-black resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-[#EAEAEA]">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="px-4 py-2 border border-[#EAEAEA] text-xs font-semibold rounded-xl hover:bg-[#F7F7F7]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-[#111111] hover:bg-black text-white text-xs font-bold rounded-xl transition-all shadow-md disabled:opacity-50"
                >
                  Establish Team
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
