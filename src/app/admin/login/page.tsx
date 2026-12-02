'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Logo } from '@/components/brand/Logo'
import { ShieldCheck, Lock, Mail, ArrowRight, AlertCircle } from 'lucide-react'

export default function AdminLoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('admin@hevanproperty.com')
  const [password, setPassword] = useState('admin123')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    document.title = 'Hevan Admin'
  }, [])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Authentication failed')
      }

      router.push('/admin')
      router.refresh()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F7F7] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="flex justify-center mb-6">
          <Logo variant="dark" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111111] font-sans">
          Hevan Control Center
        </h2>
        <p className="mt-2 text-xs text-[#777777]">
          Executive property management, listing approvals & client relations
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
                Admin Email Address
              </label>
              <div className="relative flex items-center">
                <Mail className="absolute left-3.5 w-4 h-4 text-[#777777] pointer-events-none" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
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
                {loading ? 'Authenticating...' : 'Enter Admin Console'}
                <ArrowRight className="w-4 h-4 text-white" />
              </button>
            </div>

            <div className="mt-4 pt-4 border-t border-[#EAEAEA] text-center text-xs text-[#777777]">
              <p>Demo SuperAdmin Credentials:</p>
              <p className="font-semibold text-[#111111] mt-0.5">admin@hevanproperty.com / admin123</p>
            </div>
          </form>
        </div>

        <div className="text-center mt-6">
          <Link href="/" className="text-xs text-[#777777] hover:text-[#111111] transition-colors">
            ← Return to Public Marketplace
          </Link>
        </div>
      </div>
    </div>
  )
}
