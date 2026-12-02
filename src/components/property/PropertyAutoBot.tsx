'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { Bot, Send, CheckCircle2, Sparkles, RotateCcw, ArrowRight } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'

interface PropertyAutoBotProps {
  propertyId: string
  propertyTitle: string
}

interface BotQA {
  question: string
  answer: string
}

const STEPS = [
  {
    key: 'purpose',
    question: 'What is your primary purpose for this property?',
    options: ['Self-Use Residence', 'Investment & Rental Yield', 'Corporate / Relocation', 'Second / Vacation Home'],
  },
  {
    key: 'financing',
    question: 'How do you plan to finance this purchase?',
    options: ['Self-Funded / Cash', 'Home Loan Pre-Approved', 'Need Home Loan Assistance'],
  },
  {
    key: 'timeline',
    question: 'When are you looking to finalize or visit?',
    options: ['Immediate (Within 30 Days)', '1–3 Months', '3–6 Months', 'Just Exploring Options'],
  },
]

export function PropertyAutoBot({ propertyId, propertyTitle }: PropertyAutoBotProps) {
  const { user } = useAuth()
  const [stepIndex, setStepIndex] = useState(0)
  const [answers, setAnswers] = useState<BotQA[]>([])
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [customNote, setCustomNote] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (user) {
      if (user.fullName && !name) setName(user.fullName)
      if (user.phone && !phone) setPhone(user.phone)
      if (user.email && !email) setEmail(user.email)
    }
  }, [user])

  const handleSelectOption = (option: string) => {
    const currentStep = STEPS[stepIndex]
    setAnswers((prev) => [...prev, { question: currentStep.question, answer: option }])
    setStepIndex((prev) => prev + 1)
  }

  const handleReset = () => {
    setStepIndex(0)
    setAnswers([])
    setCustomNote('')
    setSubmitted(false)
    setError(null)
  }

  const handleSubmitAll = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!name.trim() || !phone.trim()) {
      setError('Please enter your name and mobile number so our team can reach you.')
      return
    }
    setSubmitting(true)
    try {
      const summaryLines = answers.map((a) => `${a.question} → ${a.answer}`).join(' | ')
      const finalMessage = customNote.trim()
        ? `${customNote.trim()}\n\n[Buying Profile: ${summaryLines}]`
        : `Interested in ${propertyTitle}. Buying Profile: ${summaryLines}`

      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propertyId,
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim() || undefined,
          subject: `Auto-Bot Enquiry: ${propertyTitle}`,
          message: finalMessage,
          botTranscript: answers,
          source: 'autobot',
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit enquiry')
      }
      setSubmitted(true)
    } catch (err: any) {
      setError(err.message || 'Something went wrong')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
      {/* Header */}
      <div className="bg-[#111111] text-white px-5 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center">
            <Bot className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
              Property Buying Assistant
              <Sparkles className="w-3 h-3 text-amber-300" />
            </h3>
            <p className="text-[11px] text-white/70">Answer 3 quick questions & send to our advisor</p>
          </div>
        </div>
        {(answers.length > 0 || submitted) && (
          <button
            type="button"
            onClick={handleReset}
            className="p-1.5 rounded-lg hover:bg-white/10 text-white/80 hover:text-white transition-colors"
            title="Restart assistant"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <div className="p-5 space-y-4">
        {/* Chat History */}
        <div className="space-y-2.5">
          <div className="bg-[#F7F7F7] rounded-xl p-3 text-xs text-charcoal border border-border">
            Hi! I can help fast-track your enquiry for <strong className="font-semibold">{propertyTitle}</strong>.
          </div>

          {answers.map((qa, idx) => (
            <div key={idx} className="space-y-1.5">
              <div className="bg-[#F7F7F7] rounded-xl p-2.5 text-[11px] text-muted border border-border">
                {qa.question}
              </div>
              <div className="flex justify-end">
                <span className="px-3 py-1.5 bg-[#111111] text-white rounded-xl text-xs font-medium">
                  {qa.answer}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Active Step */}
        {!submitted && stepIndex < STEPS.length && (
          <div className="space-y-2.5 pt-1 border-t border-border">
            <p className="text-xs font-bold text-primary">
              Step {stepIndex + 1} of {STEPS.length}: {STEPS[stepIndex].question}
            </p>
            <div className="flex flex-wrap gap-2">
              {STEPS[stepIndex].options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleSelectOption(opt)}
                  className="px-3 py-1.5 rounded-full border border-border bg-[#F9F9F9] hover:bg-[#111111] hover:text-white hover:border-[#111111] text-xs font-medium text-charcoal transition-colors"
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Final Contact & Send Form */}
        {!submitted && stepIndex >= STEPS.length && (
          <form onSubmit={handleSubmitAll} className="space-y-3 pt-2 border-t border-border">
            <p className="text-xs font-bold text-primary">
              Great! Enter your details to send everything together to Admin:
            </p>
            {error && (
              <p className="text-[11px] text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {error}
              </p>
            )}
            <input
              type="text"
              placeholder="Your Full Name *"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 bg-[#F7F7F7] border border-border rounded-xl text-xs text-charcoal"
              required
            />
            <input
              type="tel"
              placeholder="Mobile / WhatsApp Number *"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-2 bg-[#F7F7F7] border border-border rounded-xl text-xs text-charcoal"
              required
            />
            <input
              type="email"
              placeholder="Email Address (optional)"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 bg-[#F7F7F7] border border-border rounded-xl text-xs text-charcoal"
            />
            <textarea
              rows={2}
              placeholder="Any specific question (floor plan, negotiation, site visit)..."
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
              className="w-full px-3 py-2 bg-[#F7F7F7] border border-border rounded-xl text-xs text-charcoal"
            />
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 bg-[#111111] hover:bg-[#303030] disabled:opacity-50 text-white text-xs font-bold uppercase tracking-wider rounded-xl flex items-center justify-center gap-2 transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{submitting ? 'Sending to Admin...' : 'Send Buying Profile & Enquiry'}</span>
            </button>
          </form>
        )}

        {/* Confirmation */}
        {submitted && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl space-y-2.5 text-xs">
            <div className="flex items-center gap-2 text-emerald-800 font-bold">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Sent to Admin & Advisory Team!</span>
            </div>
            <p className="text-emerald-700 text-[11px] leading-relaxed">
              Your buying preferences and enquiry have been submitted. Our team will contact you shortly, and you can track replies in your dashboard.
            </p>
            <Link
              href="/dashboard?tab=enquiries"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#111111] hover:underline"
            >
              <span>View My Enquiries & Admin Replies</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
