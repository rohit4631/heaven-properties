'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Logo } from '@/components/brand/Logo'
import { Lock, Mail, ArrowRight, AlertCircle, Shield, Briefcase } from 'lucide-react'

export default function AgentLoginPage() {
  const router = useRouter()
  const [identifier, setIdentifier] = useState('rohan.deshmukh@hevanproperty.com')
  const [password, setPassword] = useState('agent123')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    document.title = 'Hevan Agent'
  }, [])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const res = await fetch('/api/agent/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password }),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Authentication failed')
      }

      router.push('/agent/dashboard')
      router.refresh()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F7F7] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="flex justify-center mb-6">
          <Logo variant="dark" />
        </div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#111111] text-white text-[11px] font-bold uppercase tracking-widest rounded-full mb-3">
          <Briefcase className="w-3.5 h-3.5" />
          <span>Real Estate Agent Portal</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111111]">
          Agent CRM Workstation
        </h2>
        <p className="mt-2 text-xs text-[#777777]">
          Access assigned leads, customer pipeline, property listings, and commission earnings
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-sm rounded-2xl sm:px-10 border border-[#EAEAEA]">
          {error && (
            <div className="mb-5 p-3.5 bg-[#F7F7F7] border border-red-200 text-red-600 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#111111] mb-1.5">
                Agent Email, Phone or Agent ID
              </label>
              <div className="relative flex items-center">
                <Mail className="absolute left-3.5 w-4 h-4 text-[#777777] pointer-events-none" />
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="e.g. rohan.deshmukh@hevanproperty.com or AGT-1001"
                  className="w-full pl-10 pr-4 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs font-medium text-[#111111] focus:outline-none focus:border-[#111111] focus:bg-white transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#111111] mb-1.5">
                Security Password
              </label>
              <div className="relative flex items-center">
                <Lock className="absolute left-3.5 w-4 h-4 text-[#777777] pointer-events-none" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs font-medium text-[#111111] focus:outline-none focus:border-[#111111] focus:bg-white transition-all"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 bg-[#111111] hover:bg-[#303030] disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider rounded-full transition-all shadow-sm flex items-center justify-center gap-2"
              >
                {loading ? 'Verifying Credentials...' : 'Sign In to Agent Portal'}
                <ArrowRight className="w-4 h-4 text-white" />
              </button>
            </div>

            <div className="mt-4 pt-4 border-t border-[#EAEAEA] text-center text-xs text-[#777777]">
              <p>Demo Senior Agent Credentials:</p>
              <p className="font-semibold text-[#111111] mt-0.5">rohan.deshmukh@hevanproperty.com / agent123</p>
              <p className="text-[11px] text-[#999999] mt-1">Agent Code: AGT-1001</p>
            </div>
          </form>
        </div>

        <div className="flex items-center justify-center gap-4 text-center mt-6 text-xs text-[#777777]">
          <Link href="/" className="hover:text-[#111111] transition-colors">
            ← Marketplace
          </Link>
          <span>•</span>
          <Link href="/admin/login" className="hover:text-[#111111] transition-colors">
            Admin Console →
          </Link>
        </div>
      </div>
    </div>
  )
}
