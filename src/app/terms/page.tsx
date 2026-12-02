'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { ShieldCheck, FileText, ArrowLeft } from 'lucide-react'

export default function TermsPage() {
  const [settings, setSettings] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/settings')
      .then((res) => res.json())
      .then((data) => {
        if (data.settings) setSettings(data.settings)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="bg-background-alt min-h-screen py-10 sm:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-primary mb-4"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </Link>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-primary font-sans">
            Terms, Conditions & Privacy Policy
          </h1>
          <p className="text-xs sm:text-sm text-muted mt-2">
            {settings?.companyName || 'Hevan Property'} — Legal & Platform Guidelines
          </p>
        </div>

        {loading ? (
          <div className="bg-white rounded-3xl border border-border p-8 text-center text-xs text-muted">
            Loading terms & policy...
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl border border-border p-6 sm:p-8 shadow-sm space-y-4">
              <div className="flex items-center gap-2.5 text-primary font-bold text-base">
                <FileText className="w-5 h-5" />
                <h2>Terms & Conditions</h2>
              </div>
              <div className="text-xs sm:text-sm text-charcoal leading-relaxed whitespace-pre-line font-light">
                {settings?.termsAndConditions ||
                  'All property listings, floor plans, and pricing are subject to verification and availability.'}
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-border p-6 sm:p-8 shadow-sm space-y-4">
              <div className="flex items-center gap-2.5 text-primary font-bold text-base">
                <ShieldCheck className="w-5 h-5" />
                <h2>Privacy Policy</h2>
              </div>
              <div className="text-xs sm:text-sm text-charcoal leading-relaxed whitespace-pre-line font-light">
                {settings?.privacyPolicy ||
                  'Client contact information submitted through enquiries or site visit bookings is used solely to provide real estate advisory services.'}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
