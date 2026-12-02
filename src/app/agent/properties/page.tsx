'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { AgentLayout } from '@/components/agent/AgentLayout'
import {
  Building,
  PlusCircle,
  Eye,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  ExternalLink,
  MessageSquare,
  Calendar,
} from 'lucide-react'

export default function AgentPropertiesPage() {
  const [properties, setProperties] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('all')

  const loadProperties = async () => {
    setLoading(true)
    try {
      const url = `/api/agent/properties?status=${statusFilter}`
      const res = await fetch(url)
      if (res.ok) {
        const data = await res.json()
        setProperties(data.properties || [])
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProperties()
  }, [statusFilter])

  return (
    <AgentLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111111] tracking-tight">
              My Real Estate Listings ({properties.length})
            </h1>
            <p className="text-xs text-[#777777] mt-1">
              Properties authored by you or assigned for exclusive management.
            </p>
          </div>

          <Link
            href="/agent/properties/add"
            className="px-4 py-2.5 bg-[#111111] hover:bg-[#303030] text-white text-xs font-semibold uppercase rounded-full transition-colors flex items-center gap-1.5 w-fit shadow-sm"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add New Property</span>
          </Link>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl border border-[#EAEAEA] p-4 shadow-sm flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold text-[#777777]">Filter Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-lg font-semibold text-[#111111]"
            >
              <option value="all">All Properties</option>
              <option value="approved">Approved & Active</option>
              <option value="pending">Pending Admin Review</option>
              <option value="rejected">Rejected / Incomplete</option>
            </select>
          </div>

          <span className="text-xs text-[#777777]">
            Showing <strong>{properties.length}</strong> listings
          </span>
        </div>

        {/* Listings Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {properties.length > 0 ? (
            properties.map((prop) => (
              <div
                key={prop.id}
                className="bg-white rounded-2xl border border-[#EAEAEA] overflow-hidden shadow-sm hover:border-[#111111] transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Image cover */}
                  <div className="relative aspect-[16/10] bg-[#F7F7F7] overflow-hidden">
                    <img
                      src={prop.images?.[0]?.url || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80'}
                      alt={prop.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 left-2 flex items-center gap-1.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        prop.status === 'approved'
                          ? 'bg-[#111111] text-white'
                          : 'bg-white/95 text-[#111111] border border-[#EAEAEA]'
                      }`}>
                        {prop.status === 'approved' ? 'Active Live' : prop.status === 'pending' ? 'Pending Approval' : prop.status}
                      </span>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="p-4 space-y-2">
                    <h3 className="text-sm font-bold text-[#111111] truncate">{prop.title}</h3>
                    <p className="text-xs text-[#777777]">
                      {prop.locality}, {prop.city} • {prop.propertyType}
                    </p>
                    <p className="text-base font-extrabold text-[#111111]">
                      {prop.priceDisplay}
                    </p>

                    <div className="pt-2 border-t border-[#EAEAEA] flex items-center justify-between text-[11px] text-[#777777]">
                      <span>{prop.bedrooms} BHK • {prop.carpetArea} sq.ft</span>
                      <span>Enquiries: <strong className="text-[#111111]">{prop._count?.enquiries || 0}</strong></span>
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-[#F7F7F7] border-t border-[#EAEAEA] flex items-center justify-between">
                  <span className="text-[10px] text-[#777777]">
                    Listed: {new Date(prop.createdAt).toLocaleDateString()}
                  </span>
                  {prop.status === 'approved' && (
                    <Link
                      href={`/property/${prop.slug}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#111111] hover:underline"
                    >
                      <span>Public Page</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full py-16 text-center bg-white rounded-2xl border border-[#EAEAEA]">
              <Building className="w-10 h-10 text-[#777777] mx-auto mb-2" />
              <p className="text-sm font-bold text-[#111111]">No properties found</p>
              <p className="text-xs text-[#777777] mt-1">Submit a new listing to start managing inquiries.</p>
              <Link
                href="/agent/properties/add"
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-[#111111] text-white text-xs font-semibold rounded-full"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Submit Property</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </AgentLayout>
  )
}
