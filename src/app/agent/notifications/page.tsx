'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { AgentLayout } from '@/components/agent/AgentLayout'
import {
  Bell,
  CheckCircle2,
  Clock,
  ExternalLink,
  Users,
  Briefcase,
  Building,
  BadgePercent,
  Check,
} from 'lucide-react'

export default function AgentNotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [notice, setNotice] = useState<string | null>(null)

  const loadNotifications = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/agent/notifications')
      if (res.ok) {
        const d = await res.json()
        setNotifications(d.notifications || [])
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadNotifications()
  }, [])

  const handleMarkAllRead = async () => {
    try {
      const res = await fetch('/api/agent/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ markAll: true }),
      })
      if (res.ok) {
        setNotice('All notifications marked as read')
        setTimeout(() => setNotice(null), 3000)
        loadNotifications()
      }
    } catch (e) {
      console.error(e)
    }
  }

  const handleMarkSingleRead = async (id: string) => {
    try {
      await fetch('/api/agent/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      })
      loadNotifications()
    } catch (e) {
      console.error(e)
    }
  }

  const unreadCount = notifications.filter(n => !n.isRead).length

  return (
    <AgentLayout>
      <div className="space-y-6 max-w-4xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111111] tracking-tight">
              Activity Alerts & Notifications ({unreadCount} unread)
            </h1>
            <p className="text-xs text-[#777777] mt-1">
              Lead assignments, approvals, deadline reminders, and commission payouts.
            </p>
          </div>

          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllRead}
              className="px-4 py-2 bg-white hover:bg-[#F7F7F7] border border-[#EAEAEA] text-[#111111] text-xs font-semibold rounded-full transition-colors flex items-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Mark All as Read</span>
            </button>
          )}
        </div>

        {notice && (
          <div className="p-3.5 bg-[#111111] text-white text-xs font-medium rounded-xl flex items-center gap-2 shadow-sm animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-white" />
            <span>{notice}</span>
          </div>
        )}

        <div className="space-y-3">
          {notifications.length > 0 ? (
            notifications.map((n) => (
              <div
                key={n.id}
                onClick={() => !n.isRead && handleMarkSingleRead(n.id)}
                className={`p-4 sm:p-5 rounded-2xl border transition-all flex items-start justify-between gap-4 cursor-pointer ${
                  n.isRead
                    ? 'bg-white border-[#EAEAEA]'
                    : 'bg-[#F7F7F7] border-[#111111] shadow-sm'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                    n.isRead ? 'bg-[#F7F7F7] text-[#777777] border border-[#EAEAEA]' : 'bg-[#111111] text-white'
                  }`}>
                    {n.type === 'lead' ? (
                      <Users className="w-4 h-4" />
                    ) : n.type === 'commission' ? (
                      <BadgePercent className="w-4 h-4" />
                    ) : n.type === 'property' ? (
                      <Building className="w-4 h-4" />
                    ) : (
                      <Bell className="w-4 h-4" />
                    )}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-bold text-[#111111]">{n.title}</h4>
                      {!n.isRead && (
                        <span className="w-2 h-2 rounded-full bg-red-600 inline-block" />
                      )}
                    </div>
                    <p className="text-xs text-[#777777] mt-1 leading-relaxed">{n.message}</p>
                    <span className="text-[10px] text-[#999999] block mt-1.5">
                      {new Date(n.createdAt).toLocaleString('en-IN', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </span>
                  </div>
                </div>

                {n.link && (
                  <Link
                    href={n.link}
                    className="p-1.5 text-[#777777] hover:text-[#111111] shrink-0"
                    title="View related record"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </Link>
                )}
              </div>
            ))
          ) : (
            <div className="py-16 text-center bg-white rounded-2xl border border-[#EAEAEA]">
              <Bell className="w-10 h-10 text-[#777777] mx-auto mb-2" />
              <p className="text-sm font-bold text-[#111111]">No notifications</p>
              <p className="text-xs text-[#777777] mt-1">You are completely up to date.</p>
            </div>
          )}
        </div>
      </div>
    </AgentLayout>
  )
}
