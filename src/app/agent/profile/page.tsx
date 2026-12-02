'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { AgentLayout } from '@/components/agent/AgentLayout'
import {
  User,
  ShieldCheck,
  Lock,
  Phone,
  Mail,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Building,
  LogOut,
} from 'lucide-react'

export default function AgentProfilePage() {
  const router = useRouter()
  const [agent, setAgent] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [notice, setNotice] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Edit fields
  const [phone, setPhone] = useState('')
  const [bio, setBio] = useState('')
  const [languages, setLanguages] = useState('')
  const [address, setAddress] = useState('')
  const [specialization, setSpecialization] = useState('')

  // Password fields
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [saving, setSaving] = useState(false)

  const loadProfile = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/agent/profile')
      if (res.ok) {
        const d = await res.json()
        setAgent(d.agent)
        setPhone(d.agent.phone || '')
        setBio(d.agent.bio || '')
        setLanguages(d.agent.languages || '')
        setAddress(d.agent.address || '')
        setSpecialization(d.agent.specialization || '')
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProfile()
  }, [])

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSaving(true)
    try {
      const res = await fetch('/api/agent/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone,
          bio,
          languages,
          address,
          specialization,
          currentPassword: currentPassword || undefined,
          newPassword: newPassword || undefined,
        }),
      })

      const d = await res.json()
      if (!res.ok) {
        throw new Error(d.error || 'Failed to update profile')
      }

      setNotice('Profile & credentials updated successfully!')
      setCurrentPassword('')
      setNewPassword('')
      loadProfile()
      setTimeout(() => setNotice(null), 3000)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleLogout = async () => {
    await fetch('/api/agent/logout', { method: 'POST' })
    router.push('/agent/login')
  }

  return (
    <AgentLayout>
      <div className="space-y-6 max-w-4xl mx-auto">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111111] tracking-tight">
            Agent Profile & Account Settings
          </h1>
          <p className="text-xs text-[#777777] mt-1">
            Manage your public bio, spoken languages, direct telephone line, and security credentials.
          </p>
        </div>

        {notice && (
          <div className="p-3.5 bg-[#111111] text-white text-xs font-medium rounded-xl flex items-center gap-2 shadow-sm animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-white" />
            <span>{notice}</span>
          </div>
        )}

        {error && (
          <div className="p-3.5 bg-red-50 border border-red-200 text-red-600 text-xs rounded-xl flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Profile Identity Card */}
        <div className="bg-white rounded-2xl border border-[#EAEAEA] p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-[#111111] text-white flex items-center justify-center font-bold text-2xl overflow-hidden border border-[#EAEAEA] shrink-0">
              {agent?.avatar ? (
                <img src={agent.avatar} alt="" className="w-full h-full object-cover" />
              ) : (
                <span>{agent?.name ? agent.name.charAt(0) : 'A'}</span>
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-extrabold text-[#111111]">{agent?.name}</h2>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-[#111111] text-white">
                  {agent?.role}
                </span>
              </div>
              <p className="text-xs text-[#777777] mt-0.5">
                Agent ID: <strong>{agent?.agentCode}</strong> • License: {agent?.reraNumber || 'Verified RERA Agency'}
              </p>
              <p className="text-[11px] text-[#999999] mt-0.5">
                Department: {agent?.team?.name || 'Luxury Real Estate Advisory'}
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="px-4 py-2 border border-[#EAEAEA] text-red-600 hover:bg-red-50 text-xs font-semibold rounded-full transition-colors flex items-center gap-1.5 w-fit"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>

        {/* Edit Form */}
        <form onSubmit={handleSaveProfile} className="bg-white rounded-2xl border border-[#EAEAEA] p-6 sm:p-8 shadow-sm space-y-6">
          <h3 className="text-sm font-bold text-[#111111] uppercase tracking-wider pb-3 border-b border-[#EAEAEA]">
            Professional Details & Contact Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold uppercase text-[#111111] mb-1">Direct Mobile Phone</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium"
              />
            </div>

            <div>
              <label className="block font-semibold uppercase text-[#111111] mb-1">Registered Email (Read-only)</label>
              <input
                type="text"
                disabled
                value={agent?.email || ''}
                className="w-full px-3.5 py-2.5 bg-[#F0F0F0] border border-[#EAEAEA] rounded-xl font-medium text-[#777777] cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block font-semibold uppercase text-[#111111] mb-1">Specialization Focus</label>
              <input
                type="text"
                value={specialization}
                onChange={(e) => setSpecialization(e.target.value)}
                placeholder="e.g. Ultra-Luxury Seafront Estates & Penthouses"
                className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium"
              />
            </div>

            <div>
              <label className="block font-semibold uppercase text-[#111111] mb-1">Spoken Languages</label>
              <input
                type="text"
                value={languages}
                onChange={(e) => setLanguages(e.target.value)}
                placeholder="e.g. English, Hindi, Marathi"
                className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium"
              />
            </div>
          </div>

          <div className="text-xs">
            <label className="block font-semibold uppercase text-[#111111] mb-1">Office / Working Address</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium"
            />
          </div>

          <div className="text-xs">
            <label className="block font-semibold uppercase text-[#111111] mb-1">Professional Bio</label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Share your advisory credentials, transaction milestones, and luxury specialization..."
              className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium"
            />
          </div>

          {/* Change Password Section */}
          <div className="pt-6 border-t border-[#EAEAEA] space-y-4 text-xs">
            <h3 className="text-sm font-bold text-[#111111] uppercase tracking-wider">
              Change Security Password
            </h3>
            <p className="text-[11px] text-[#777777]">
              Leave blank if you do not wish to update your current login password.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold uppercase text-[#111111] mb-1">Current Password</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium"
                />
              </div>

              <div>
                <label className="block font-semibold uppercase text-[#111111] mb-1">New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#EAEAEA] flex items-center justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-8 py-3 bg-[#111111] hover:bg-[#303030] text-white text-xs font-bold uppercase tracking-wider rounded-full shadow-sm"
            >
              {saving ? 'Saving Changes...' : 'Save Profile Settings'}
            </button>
          </div>
        </form>
      </div>
    </AgentLayout>
  )
}
