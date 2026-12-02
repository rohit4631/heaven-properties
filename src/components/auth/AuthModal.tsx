'use client'

import React, { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { X, Smartphone, KeyRound, CheckCircle, ArrowRight, ShieldCheck, User } from 'lucide-react'

export function AuthModal() {
  const { isModalOpen, closeAuthModal, modalReason, loginWithOtp } = useAuth()
  const [step, setStep] = useState<'phone' | 'otp' | 'profile'>('phone')
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [devOtp, setDevOtp] = useState<string | null>(null)
  const [isExistingUser, setIsExistingUser] = useState(false)
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [city, setCity] = useState('Mumbai')
  const [preferredLocation, setPreferredLocation] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!isModalOpen) return null

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone }),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Failed to send OTP')
      }

      setIsExistingUser(data.isExistingUser)
      setDevOtp(data.devOtp)
      setPhone(data.phone)
      setStep('otp')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone,
          otp,
          fullName: isExistingUser ? undefined : fullName,
          email: isExistingUser ? undefined : email,
          city: isExistingUser ? undefined : city,
          preferredLocation: isExistingUser ? undefined : preferredLocation,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Invalid OTP')
      }

      // If new user and profile step wasn't filled yet
      if (!isExistingUser && !fullName) {
        setStep('profile')
        setLoading(false)
        return
      }

      loginWithOtp(data.user)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleCompleteProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!fullName.trim()) {
      setError('Please provide your full name')
      return
    }
    handleVerifyOtp(e)
  }

  const resetModal = () => {
    setStep('phone')
    setPhone('')
    setOtp('')
    setError(null)
    setDevOtp(null)
    closeAuthModal()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-border overflow-hidden">
        {/* Header: Clean Black & White */}
        <div className="p-6 border-b border-border bg-[#FAFAFA] relative">
          <button
            onClick={resetModal}
            className="absolute top-5 right-5 p-2 text-muted hover:text-primary rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <span className="text-[10px] uppercase tracking-widest text-muted font-bold block mb-1">
            Private Access
          </span>
          <h3 className="text-xl font-bold font-sans text-primary">HEVAN PROPERTY</h3>
          <p className="text-xs text-muted mt-1">{modalReason}</p>
        </div>

        {/* Content */}
        <div className="p-6">
          {error && (
            <div className="mb-4 p-3 bg-[#F9F9F9] border border-red-200 text-red-700 text-xs rounded-xl">
              {error}
            </div>
          )}

          {step === 'phone' && (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-charcoal mb-1.5">
                  Mobile Number
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3.5 text-xs font-semibold text-muted">
                    +91
                  </span>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="98765 43210"
                    className="w-full pl-12 pr-4 py-3 bg-[#F7F7F7] border border-border rounded-xl text-xs sm:text-sm text-charcoal focus:outline-none focus:border-primary font-medium"
                  />
                  <Smartphone className="absolute right-3.5 w-4 h-4 text-muted pointer-events-none" />
                </div>
                <p className="text-[11px] text-muted mt-1.5 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-charcoal" />
                  We will send a 6-digit one-time verification code.
                </p>
              </div>

              <button
                type="submit"
                disabled={loading || phone.length < 10}
                className="w-full py-3.5 px-4 bg-primary hover:bg-[#303030] disabled:opacity-40 text-white font-semibold text-xs sm:text-sm rounded-full transition-all flex items-center justify-center gap-2"
              >
                {loading ? 'Sending Code...' : 'Get OTP Code'}
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="mt-4 pt-4 border-t border-border text-center">
                <p className="text-[11px] text-muted">
                  Demo number: <span className="font-semibold text-charcoal">9876543210</span>
                </p>
              </div>
            </form>
          )}

          {step === 'otp' && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="text-center mb-2">
                <p className="text-xs text-muted">Verification code sent to</p>
                <p className="text-sm font-bold text-charcoal">{phone}</p>
              </div>

              {devOtp && (
                <div className="p-3 bg-[#F7F7F7] border border-border rounded-xl text-center">
                  <span className="text-xs text-muted">Verification Code: </span>
                  <span className="text-sm font-extrabold text-primary tracking-widest">{devOtp}</span>
                  <span className="text-[10px] text-muted block mt-0.5">(or use master test code: 123456)</span>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-charcoal mb-1.5">
                  Enter 6-Digit OTP
                </label>
                <div className="relative flex items-center">
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    placeholder="123456"
                    className="w-full px-4 py-3 bg-[#F7F7F7] border border-border rounded-xl text-center tracking-[0.4em] text-lg font-bold text-primary focus:outline-none focus:border-primary"
                  />
                  <KeyRound className="absolute right-3.5 w-4 h-4 text-muted pointer-events-none" />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || otp.length < 6}
                className="w-full py-3.5 px-4 bg-primary hover:bg-[#303030] disabled:opacity-40 text-white font-semibold text-xs sm:text-sm rounded-full transition-all flex items-center justify-center gap-2"
              >
                {loading ? 'Verifying...' : 'Verify & Continue'}
                <CheckCircle className="w-4 h-4" />
              </button>

              <div className="flex justify-between items-center text-xs pt-2">
                <button
                  type="button"
                  onClick={() => setStep('phone')}
                  className="text-muted hover:text-charcoal font-medium"
                >
                  Change phone number
                </button>
                <button
                  type="button"
                  onClick={handleSendOtp}
                  className="text-primary hover:underline font-semibold"
                >
                  Resend OTP
                </button>
              </div>
            </form>
          )}

          {step === 'profile' && (
            <form onSubmit={handleCompleteProfile} className="space-y-3.5">
              <div className="text-center mb-2">
                <h4 className="text-sm font-bold text-charcoal">Complete Your Profile</h4>
                <p className="text-xs text-muted">A quick setup for your personalized property search</p>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-charcoal mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Vikram Malhotra"
                  className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-border rounded-xl text-xs sm:text-sm text-charcoal focus:outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-charcoal mb-1">City</label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3 py-2.5 bg-[#F7F7F7] border border-border rounded-xl text-xs sm:text-sm text-charcoal focus:outline-none focus:border-primary"
                  >
                    <option value="Mumbai">Mumbai</option>
                    <option value="Bengaluru">Bengaluru</option>
                    <option value="Gurgaon">Gurgaon</option>
                    <option value="Hyderabad">Hyderabad</option>
                    <option value="Pune">Pune</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-charcoal mb-1">Preferred Locality</label>
                  <input
                    type="text"
                    value={preferredLocation}
                    onChange={(e) => setPreferredLocation(e.target.value)}
                    placeholder="e.g. Worli / Bandra"
                    className="w-full px-3 py-2.5 bg-[#F7F7F7] border border-border rounded-xl text-xs sm:text-sm text-charcoal focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-charcoal mb-1">Email (Optional)</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-border rounded-xl text-xs sm:text-sm text-charcoal focus:outline-none focus:border-primary"
                />
              </div>

              <button
                type="submit"
                disabled={loading || !fullName.trim()}
                className="w-full py-3.5 px-4 bg-primary hover:bg-[#303030] disabled:opacity-40 text-white font-semibold text-xs sm:text-sm rounded-full transition-all mt-2 flex items-center justify-center gap-2"
              >
                {loading ? 'Creating Account...' : 'Complete & Start Browsing'}
                <CheckCircle className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
