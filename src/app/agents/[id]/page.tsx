import React from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { PropertyCard } from '@/components/property/PropertyCard'
import {
  CheckCircle2,
  Star,
  MapPin,
  Building2,
  Phone,
  Mail,
  ShieldCheck,
} from 'lucide-react'

export const revalidate = 0

export default async function AgentDetailPage({ params }: { params: { id: string } }) {
  const agent = await prisma.agent.findUnique({
    where: { id: params.id },
    include: {
      properties: {
        where: { status: 'approved' },
        include: { images: true, category: true },
      },
    },
  })

  if (!agent) {
    notFound()
  }

  return (
    <div className="bg-background-alt min-h-screen py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-muted mb-6 font-medium">
          <Link href="/" className="hover:text-primary">Home</Link>
          <span>/</span>
          <Link href="/agents" className="hover:text-primary">Agents</Link>
          <span>/</span>
          <span className="text-primary font-semibold">{agent.name}</span>
        </div>

        {/* Top Profile Card */}
        <div className="bg-white rounded-3xl border border-border p-6 sm:p-10 shadow-sm mb-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Avatar */}
            <div className="lg:col-span-3 flex justify-center lg:justify-start">
              <div className="relative">
                <img
                  src={agent.avatar || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80'}
                  alt={agent.name}
                  className="w-32 h-32 sm:w-40 sm:h-40 rounded-full object-cover border border-border shadow-sm"
                />
                <div className="absolute bottom-0 right-1 p-2 bg-primary rounded-full text-white shadow-md">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
              </div>
            </div>

            {/* Info */}
            <div className="lg:col-span-6 space-y-3 text-center lg:text-left">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#F5F5F5] text-charcoal text-xs font-semibold rounded-md border border-border">
                <ShieldCheck className="w-3.5 h-3.5 text-muted" />
                <span>Certified Hevan Luxury Advisor</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold font-sans text-primary">
                {agent.name}
              </h1>
              <p className="text-xs sm:text-sm font-semibold text-muted">{agent.specialization}</p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 text-xs text-muted pt-1">
                <div className="flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5 text-muted" />
                  <span>{agent.company}</span>
                </div>
                <div className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-muted" />
                  <span>{agent.location}</span>
                </div>
                <div className="flex items-center gap-1 text-primary font-bold">
                  <Star className="w-3.5 h-3.5 fill-current stroke-none" />
                  <span>{agent.rating} ({agent.reviewCount} Reviews)</span>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-charcoal leading-relaxed pt-2 font-light">
                {agent.bio}
              </p>
            </div>

            {/* Quick Contact Box */}
            <div className="lg:col-span-3 bg-[#F9F9F9] p-5 sm:p-6 rounded-2xl border border-border space-y-3">
              <span className="text-[10px] font-bold text-muted uppercase tracking-wider block text-center">
                Direct Contact
              </span>
              <a
                href={`tel:${agent.phone}`}
                className="w-full py-2.5 px-4 bg-primary hover:bg-[#303030] text-white text-xs font-semibold rounded-full transition-all shadow-sm flex items-center justify-center gap-2"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>{agent.phone}</span>
              </a>
              <a
                href={`mailto:${agent.email}`}
                className="w-full py-2.5 px-4 bg-white hover:bg-[#F0F0F0] text-charcoal border border-border text-xs font-semibold rounded-full transition-all flex items-center justify-center gap-2 truncate"
              >
                <Mail className="w-3.5 h-3.5 text-muted" />
                <span className="truncate">{agent.email}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Properties Represented */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <div>
              <span className="text-[11px] font-bold text-muted uppercase tracking-widest block mb-0.5">
                Represented Portfolio
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold font-sans text-primary">
                Listings by {agent.name} ({agent.properties.length})
              </h2>
            </div>
          </div>

          {agent.properties.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 text-center border border-border">
              <p className="text-xs text-muted">No active listings currently assigned to this advisor.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {agent.properties.map((prop) => (
                <PropertyCard key={prop.id} property={prop} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
