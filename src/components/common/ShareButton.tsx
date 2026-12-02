'use client'

import React, { useState, useRef, useEffect } from 'react'
import { Share2, Check, Copy, MessageCircle } from 'lucide-react'

interface ShareButtonProps {
  title?: string
  text?: string
  url?: string
  label?: string
  variant?: 'icon' | 'pill'
}

export function ShareButton({
  title = 'Hevan Property | Luxury Real Estate & Management Platform',
  text = "Find a Place You'll Love to Call Home. Explore curated luxury apartments, villas, and commercial spaces.",
  url,
  label = 'Share',
  variant = 'icon',
}: ShareButtonProps) {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  const getShareUrl = () => {
    if (url) return url
    if (typeof window !== 'undefined') return window.location.href
    return 'https://heaven-propertiy.vercel.app'
  }

  const handleShareClick = async () => {
    const shareUrl = getShareUrl()
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title, text, url: shareUrl })
        return
      } catch {
        // Fallback to popover if user cancels or browser blocks
      }
    }
    setOpen((prev) => !prev)
  }

  const handleCopy = async () => {
    const shareUrl = getShareUrl()
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      setTimeout(() => {
        setCopied(false)
        setOpen(false)
      }, 1500)
    } catch {
      // ignore
    }
  }

  const shareUrl = getShareUrl()
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(`${title}\n${text}\n${shareUrl}`)}`

  return (
    <div className="relative inline-block" ref={ref}>
      {variant === 'pill' ? (
        <button
          type="button"
          onClick={handleShareClick}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-border bg-white hover:bg-[#F7F7F7] text-xs font-semibold text-charcoal transition-colors"
          title="Share"
        >
          <Share2 className="w-3.5 h-3.5" />
          <span>{label}</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleShareClick}
          className="p-2 rounded-full border border-[#EAEAEA] bg-white hover:bg-[#F7F7F7] text-[#111111] transition-colors"
          title="Share this page"
          aria-label="Share this page"
        >
          <Share2 className="w-4 h-4" />
        </button>
      )}

      {open && (
        <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl border border-[#EAEAEA] shadow-xl py-1.5 z-50 text-xs">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 px-3.5 py-2.5 text-[#111111] hover:bg-[#F7F7F7] font-semibold"
          >
            <MessageCircle className="w-4 h-4 text-emerald-600" />
            <span>Share on WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={handleCopy}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-[#111111] hover:bg-[#F7F7F7] font-semibold text-left"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-600" />
                <span className="text-emerald-700">Link Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-[#555555]" />
                <span>Copy Link</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  )
}
