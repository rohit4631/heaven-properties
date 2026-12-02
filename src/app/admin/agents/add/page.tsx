'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Logo } from '@/components/brand/Logo'
import {
  Users,
  ArrowLeft,
  Shield,
  Save,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  User,
  Mail,
  Phone,
  Briefcase,
  MapPin,
  Award,
  Globe,
  Lock,
  Layers,
  ChevronRight,
} from 'lucide-react'

export default function AdminAddAgentPage() {
  const router = useRouter()
  const [teams, setTeams] = useState<any[]>([])
  const [loadingTeams, setLoadingTeams] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'Junior Agent',
    specialization: 'Residential Luxury',
    experience: '3',
    city: 'Mumbai',
    state: 'Maharashtra',
    location: 'Worli & Bandra',
    address: '',
    teamId: '',
    languages: 'English, Hindi, Marathi',
    reraNumber: 'MAHARERA-A51900018442',
    password: 'agent' + Math.floor(100 + Math.random() * 900),
    status: 'active',
    bio: '',
  })

  useEffect(() => {
    document.title = 'Hevan Admin | Onboard Agent'
    const fetchTeams = async () => {
      try {
        const res = await fetch('/api/admin/teams')
        if (res.ok) {
          const data = await res.json()
          setTeams(data.teams || [])
          if (data.teams && data.teams.length > 0) {
            setFormData(prev => ({ ...prev, teamId: data.teams[0].id }))
          }
        }
      } catch (err) {
        console.error('Failed to load teams', err)
      } finally {
        setLoadingTeams(false)
      }
    }
    fetchTeams()
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)

    if (!formData.name.trim() || !formData.email.trim() || !formData.phone.trim()) {
      setError('Full Name, Email, and Phone Number are required fields.')
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch('/api/admin/agents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Failed to onboard agent.')
      }

      setSuccess(`Agent ${data.agent?.name} onboarded successfully with ID ${data.agent?.agentCode}!`)
      setTimeout(() => {
        router.push('/admin/agents')
      }, 1500)
    } catch (err: any) {
      setError(err.message || 'An error occurred while creating the agent.')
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
            <Link href="/admin/agents" className="text-xs text-[#777777] hover:text-[#111111]">
              Agent Directory
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#999999]" />
            <span className="text-xs font-semibold text-[#111111]">Onboard New Agent</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 bg-[#F7F7F7] border border-[#EAEAEA] rounded-full text-xs font-medium text-[#777777]">
            <Shield className="w-3.5 h-3.5 text-[#111111]" />
            Authorized SuperAdmin
          </span>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-5xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111111]">
              Onboard Real Estate Agent
            </h1>
            <p className="text-sm text-[#777777] mt-1">
              Create official agent credentials, configure departmental assignments, licensing, and access privileges.
            </p>
          </div>
          <Link
            href="/admin/agents"
            className="inline-flex items-center gap-2 px-4 py-2 border border-[#EAEAEA] bg-white hover:bg-[#F7F7F7] text-xs font-semibold rounded-xl transition-colors self-start"
          >
            Cancel & Return
          </Link>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-start gap-3 text-red-800 text-sm">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-red-600" />
            <div>
              <p className="font-semibold">Unable to Onboard Agent</p>
              <p className="text-xs text-red-700 mt-0.5">{error}</p>
            </div>
          </div>
        )}

        {success && (
          <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-start gap-3 text-emerald-800 text-sm">
            <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5 text-emerald-600" />
            <div>
              <p className="font-semibold">Onboarding Successful</p>
              <p className="text-xs text-emerald-700 mt-0.5">{success}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Section 1: Basic Information */}
          <div className="bg-white rounded-2xl border border-[#EAEAEA] p-6 shadow-sm">
            <div className="flex items-center gap-2.5 pb-4 mb-5 border-b border-[#EAEAEA]">
              <div className="w-8 h-8 rounded-xl bg-[#F7F7F7] border border-[#EAEAEA] flex items-center justify-center">
                <User className="w-4 h-4 text-[#111111]" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#111111]">Personal & Contact Profile</h2>
                <p className="text-xs text-[#777777]">Essential identification and public contact details</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-2">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3.5 top-3.5 text-[#999999]" />
                  <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Vikram Malhotra"
                    className="w-full pl-10 pr-4 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-sm focus:outline-none focus:border-black focus:bg-white transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-2">
                  Corporate Email <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3.5 top-3.5 text-[#999999]" />
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="e.g. vikram.malhotra@hevanproperty.com"
                    className="w-full pl-10 pr-4 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-sm focus:outline-none focus:border-black focus:bg-white transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-2">
                  Primary Mobile Number <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 absolute left-3.5 top-3.5 text-[#999999]" />
                  <input
                    type="tel"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+91 98200 12345"
                    className="w-full pl-10 pr-4 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-sm focus:outline-none focus:border-black focus:bg-white transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-2">
                  Languages Spoken
                </label>
                <div className="relative">
                  <Globe className="w-4 h-4 absolute left-3.5 top-3.5 text-[#999999]" />
                  <input
                    type="text"
                    name="languages"
                    value={formData.languages}
                    onChange={handleChange}
                    placeholder="English, Hindi, Marathi, Gujarati"
                    className="w-full pl-10 pr-4 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-sm focus:outline-none focus:border-black focus:bg-white transition-all"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Professional & Team Assignment */}
          <div className="bg-white rounded-2xl border border-[#EAEAEA] p-6 shadow-sm">
            <div className="flex items-center gap-2.5 pb-4 mb-5 border-b border-[#EAEAEA]">
              <div className="w-8 h-8 rounded-xl bg-[#F7F7F7] border border-[#EAEAEA] flex items-center justify-center">
                <Briefcase className="w-4 h-4 text-[#111111]" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#111111]">Designation & Department</h2>
                <p className="text-xs text-[#777777]">Role classification, team alignment, and specialization</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-2">
                  Role Title
                </label>
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-sm focus:outline-none focus:border-black focus:bg-white transition-all"
                >
                  <option value="Senior Luxury Consultant">Senior Luxury Consultant</option>
                  <option value="Luxury Real Estate Consultant">Luxury Real Estate Consultant</option>
                  <option value="Commercial Specialist">Commercial Specialist</option>
                  <option value="Residential Specialist">Residential Specialist</option>
                  <option value="Junior Agent">Junior Agent</option>
                  <option value="Team Leader">Team Leader</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-2">
                  Specialization Focus
                </label>
                <select
                  name="specialization"
                  value={formData.specialization}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-sm focus:outline-none focus:border-black focus:bg-white transition-all"
                >
                  <option value="Residential Luxury">Residential Luxury</option>
                  <option value="Sea-Facing Penthouses">Sea-Facing Penthouses</option>
                  <option value="Commercial Grade-A Offices">Commercial Grade-A Offices</option>
                  <option value="Retail & High Street">Retail & High Street</option>
                  <option value="Bespoke Villas & Plots">Bespoke Villas & Plots</option>
                  <option value="New Launch Projects">New Launch Projects</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-2">
                  Experience (Years)
                </label>
                <input
                  type="number"
                  name="experience"
                  min="0"
                  max="50"
                  value={formData.experience}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-sm focus:outline-none focus:border-black focus:bg-white transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-2">
                  Assigned Team / Division
                </label>
                <select
                  name="teamId"
                  value={formData.teamId}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-sm focus:outline-none focus:border-black focus:bg-white transition-all"
                >
                  <option value="">-- No Direct Team (Independent) --</option>
                  {teams.map(t => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.department || 'Sales'})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-2">
                  RERA License / Registration Number
                </label>
                <div className="relative">
                  <Award className="w-4 h-4 absolute left-3.5 top-3.5 text-[#999999]" />
                  <input
                    type="text"
                    name="reraNumber"
                    value={formData.reraNumber}
                    onChange={handleChange}
                    placeholder="MAHARERA-A51900018442"
                    className="w-full pl-10 pr-4 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-sm focus:outline-none focus:border-black focus:bg-white transition-all uppercase"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-2">
                  Initial Account Status
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-sm focus:outline-none focus:border-black focus:bg-white transition-all"
                >
                  <option value="active">Active (Full Portal Access)</option>
                  <option value="inactive">Inactive / Onboarding Pending</option>
                  <option value="on_leave">On Leave</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 3: Geographic Coverage & Location */}
          <div className="bg-white rounded-2xl border border-[#EAEAEA] p-6 shadow-sm">
            <div className="flex items-center gap-2.5 pb-4 mb-5 border-b border-[#EAEAEA]">
              <div className="w-8 h-8 rounded-xl bg-[#F7F7F7] border border-[#EAEAEA] flex items-center justify-center">
                <MapPin className="w-4 h-4 text-[#111111]" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#111111]">Location & Territory Coverage</h2>
                <p className="text-xs text-[#777777]">Operational zone for lead distribution and site visit management</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-2">
                  Base City
                </label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-sm focus:outline-none focus:border-black focus:bg-white transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-2">
                  State / Region
                </label>
                <input
                  type="text"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-sm focus:outline-none focus:border-black focus:bg-white transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-2">
                  Key Localities / Territories
                </label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="e.g. Worli, Bandra, Juhu, BKC"
                  className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-sm focus:outline-none focus:border-black focus:bg-white transition-all"
                />
              </div>
            </div>

            <div className="mt-5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-2">
                Agent Bio / Executive Summary
              </label>
              <textarea
                name="bio"
                rows={3}
                value={formData.bio}
                onChange={handleChange}
                placeholder="High net-worth advisor with a proven track record representing flagship developments across South Mumbai."
                className="w-full px-4 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-sm focus:outline-none focus:border-black focus:bg-white transition-all resize-none"
              />
            </div>
          </div>

          {/* Section 4: Security & Authentication */}
          <div className="bg-white rounded-2xl border border-[#EAEAEA] p-6 shadow-sm">
            <div className="flex items-center gap-2.5 pb-4 mb-5 border-b border-[#EAEAEA]">
              <div className="w-8 h-8 rounded-xl bg-[#F7F7F7] border border-[#EAEAEA] flex items-center justify-center">
                <Lock className="w-4 h-4 text-[#111111]" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#111111]">Portal Access & Initial Credentials</h2>
                <p className="text-xs text-[#777777]">Default login password for the agent to access /agent/login</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-2">
                  Temporary / Initial Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-3.5 text-[#999999]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    required
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full pl-10 pr-12 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-sm focus:outline-none focus:border-black focus:bg-white transition-all font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3 text-[#777777] hover:text-[#111111]"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-[11px] text-[#777777] mt-1.5">
                  The agent can change this password upon logging into the Agent Portal settings.
                </p>
              </div>

              <div className="p-4 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs space-y-1.5">
                <p className="font-bold text-[#111111]">Auto-Generated Agent Identification</p>
                <p className="text-[#777777]">
                  The system automatically provisions a sequential Agent Code (e.g.{' '}
                  <span className="font-mono font-bold text-[#111111]">AGT-100X</span>) and attaches audit logging
                  for all pipeline deals, commissions, and customer lead allocations.
                </p>
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
            <Link
              href="/admin/agents"
              className="w-full sm:w-auto px-6 py-3 border border-[#EAEAEA] bg-white hover:bg-[#F7F7F7] text-xs font-semibold rounded-xl text-center transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 bg-[#111111] hover:bg-black text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-md disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                  <span>Provisioning Account...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Onboard & Activate Agent</span>
                </>
              )}
            </button>
          </div>
        </form>
      </main>
    </div>
  )
}
