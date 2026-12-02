'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  Clock,
  ShieldCheck,
  Send,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    subject: '',
    message: '',
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [company, setCompany] = useState<any>(null)

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((d) => {
        if (d.settings) setCompany(d.settings)
      })
      .catch(console.error)
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      if (!formData.name || !formData.phone || !formData.message) {
        throw new Error('Please fill in your name, mobile number, and message.')
      }

      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Failed to send message')
      }

      setSuccess(true)
      setFormData({
        name: '',
        phone: '',
        email: '',
        subject: '',
        message: '',
      })
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-background-alt min-h-screen py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Breadcrumb */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <div className="flex items-center justify-center gap-2 text-xs text-muted mb-2 font-medium">
            <Link href="/" className="hover:text-primary">Home</Link>
            <span>/</span>
            <span className="text-primary font-semibold">Contact Concierge</span>
          </div>
          <span className="text-[11px] font-bold text-muted uppercase tracking-widest block mb-1">
            Private Office
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold font-sans text-primary">
            Connect With Our Advisory Team
          </h1>
          <p className="text-xs sm:text-sm text-muted mt-2 font-light leading-relaxed">
            Whether you are acquiring a trophy asset, leasing corporate space, or listing an exclusive estate, our relationship managers are at your service.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Contact Information & Map */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-3xl border border-border p-6 sm:p-8 shadow-sm space-y-5">
              <h2 className="text-lg font-bold text-primary font-sans">
                Corporate Headquarters
              </h2>

              <div className="space-y-4 text-xs sm:text-sm">
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-full bg-[#F5F5F5] text-primary flex items-center justify-center flex-shrink-0 mt-0.5">
                    <MapPin className="w-4 h-4 stroke-[1.75]" />
                  </div>
                  <div>
                    <h3 className="font-bold text-charcoal">{company?.companyName || 'Mumbai Flagship'}</h3>
                    <p className="text-muted text-xs leading-relaxed mt-0.5 font-light">
                      {company?.address || 'One World Center, Tower 4, Level 18, Senapati Bapat Marg, Lower Parel, Mumbai 400013'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-full bg-[#F5F5F5] text-primary flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Phone className="w-4 h-4 stroke-[1.75]" />
                  </div>
                  <div>
                    <h3 className="font-bold text-charcoal">Private Advisory Line</h3>
                    <a href={`tel:${(company?.phone || '+919820012345').replace(/\s+/g, '')}`} className="text-primary hover:underline text-xs font-semibold block mt-0.5">
                      {company?.phone || '+91 98200 12345'}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-full bg-[#F5F5F5] text-primary flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Mail className="w-4 h-4 stroke-[1.75]" />
                  </div>
                  <div>
                    <h3 className="font-bold text-charcoal">Official Enquiries</h3>
                    <a href={`mailto:${company?.email || 'concierge@hevanproperty.com'}`} className="text-primary hover:underline text-xs font-semibold block mt-0.5">
                      {company?.email || 'concierge@hevanproperty.com'}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-full bg-[#F5F5F5] text-primary flex items-center justify-center flex-shrink-0 mt-0.5">
                    <MessageCircle className="w-4 h-4 stroke-[1.75]" />
                  </div>
                  <div>
                    <h3 className="font-bold text-charcoal">Instant WhatsApp Desk</h3>
                    <a
                      href={`https://wa.me/${(company?.whatsappNumber || '919820012345').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hello ${company?.companyName || 'Hevan Property'}`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-primary hover:underline text-xs font-semibold block mt-0.5"
                    >
                      Connect on WhatsApp (24/7 Support)
                    </a>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-border flex items-center gap-2 text-xs text-muted">
                <Clock className="w-3.5 h-3.5 text-muted" />
                <span>{company?.officeHours || 'Mon – Sat: 9:30 AM – 7:30 PM IST'}</span>
              </div>
            </div>

            {/* Google Maps embed */}
            <div className="bg-white rounded-3xl border border-border p-3 shadow-sm overflow-hidden">
              <div className="aspect-[16/9] rounded-2xl bg-[#F0F0F0] relative overflow-hidden flex items-center justify-center border border-border">
                <iframe
                  title="Hevan Property Location"
                  src="https://maps.google.com/maps?q=One%20World%20Center%20Lower%20Parel%20Mumbai&t=&z=14&ie=UTF8&iwloc=&output=embed"
                  className="w-full h-full border-0"
                  loading="lazy"
                />
              </div>
            </div>
          </div>

          {/* Right Column: Contact Form */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-3xl border border-border p-6 sm:p-10 shadow-sm">
              <span className="text-[10px] font-bold text-muted uppercase tracking-wider block mb-1">
                Direct Inquiry
              </span>
              <h2 className="text-xl sm:text-2xl font-bold font-sans text-primary mb-6">
                Request a Private Consultation
              </h2>

              {success ? (
                <div className="p-8 bg-[#F9F9F9] border border-border rounded-2xl text-center space-y-3 animate-fadeIn">
                  <CheckCircle2 className="w-12 h-12 text-primary mx-auto" />
                  <h3 className="text-base font-bold text-primary">Message Dispatched Successfully</h3>
                  <p className="text-xs text-muted max-w-sm mx-auto leading-relaxed font-light">
                    Thank you for reaching out to Hevan Property. Our senior relationship manager has received your inquiry and will connect with you within 2 business hours.
                  </p>
                  <button
                    onClick={() => setSuccess(false)}
                    className="mt-4 px-6 py-2.5 bg-primary text-white text-xs font-semibold rounded-full hover:bg-[#303030]"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {error && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold text-charcoal uppercase mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="e.g. Vikram Malhotra"
                        className="w-full px-3.5 py-2.5 bg-[#F9F9F9] border border-border rounded-xl text-xs font-medium text-charcoal focus:outline-none focus:border-primary"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-charcoal uppercase mb-1">
                        Mobile Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="+91 98765 43210"
                        className="w-full px-3.5 py-2.5 bg-[#F9F9F9] border border-border rounded-xl text-xs font-medium text-charcoal focus:outline-none focus:border-primary"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold text-charcoal uppercase mb-1">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="name@example.com"
                        className="w-full px-3.5 py-2.5 bg-[#F9F9F9] border border-border rounded-xl text-xs font-medium text-charcoal focus:outline-none focus:border-primary"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-charcoal uppercase mb-1">
                        Subject / Requirement
                      </label>
                      <input
                        type="text"
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        placeholder="e.g. Inquiring for 4 BHK in Worli"
                        className="w-full px-3.5 py-2.5 bg-[#F9F9F9] border border-border rounded-xl text-xs font-medium text-charcoal focus:outline-none focus:border-primary"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-charcoal uppercase mb-1">
                      Message / Specifications *
                    </label>
                    <textarea
                      rows={5}
                      required
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Share details on your target budget, timeline, desired amenities, or specific property references..."
                      className="w-full px-3.5 py-2.5 bg-[#F9F9F9] border border-border rounded-xl text-xs text-charcoal focus:outline-none focus:border-primary"
                    />
                  </div>

                  <div className="flex items-center gap-2 text-[11px] text-muted pt-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-muted flex-shrink-0" />
                    <span>Your privacy is protected. We maintain zero unsolicited communications.</span>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 px-6 bg-primary hover:bg-[#303030] disabled:opacity-50 text-white font-semibold text-xs sm:text-sm rounded-full transition-all shadow-sm flex items-center justify-center gap-2"
                  >
                    {loading ? 'Transmitting...' : 'Send Message to Concierge'}
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
