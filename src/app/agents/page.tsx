import React from 'react'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { CheckCircle2, Star, MapPin, Award, Building2, Phone } from 'lucide-react'

export const revalidate = 0

export default async function AgentsPage() {
  const agents = await prisma.agent.findMany({
    where: { isActive: true },
    include: {
      _count: {
        select: { properties: true },
      },
    },
  })

  return (
    <div className="bg-background-alt min-h-screen py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Breadcrumbs & Title */}
        <div className="mb-10 text-center max-w-3xl mx-auto">
          <div className="flex items-center justify-center gap-2 text-xs text-muted mb-2 font-medium">
            <Link href="/" className="hover:text-primary">Home</Link>
            <span>/</span>
            <span className="text-primary font-semibold">Verified Agents</span>
          </div>
          <span className="text-[11px] font-bold text-muted uppercase tracking-widest block mb-1">
            Advisory Specialists
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold font-sans text-primary">
            Certified Luxury Real Estate Advisors
          </h1>
          <p className="text-xs sm:text-sm text-muted mt-2 font-light leading-relaxed">
            Work directly with industry leaders specializing in high-value residential acquisitions, commercial leasing, and portfolio management.
          </p>
        </div>

        {/* Agents Grid: 3 cols desktop, 2 cols tablet, 1 col mobile */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {agents.map((agent) => (
            <div
              key={agent.id}
              className="bg-white rounded-3xl border border-border p-6 sm:p-7 hover-lift shadow-sm flex flex-col justify-between"
            >
              <div>
                {/* Agent Header */}
                <div className="flex items-center gap-4 mb-4">
                  <div className="relative">
                    <img
                      src={agent.avatar || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80'}
                      alt={agent.name}
                      className="w-16 h-16 sm:w-18 sm:h-18 rounded-full object-cover border border-border"
                    />
                    {agent.isVerified && (
                      <div className="absolute -bottom-1 -right-1 p-1 bg-primary rounded-full text-white shadow-sm" title="Verified Agent">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </div>
                    )}
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-primary font-sans">
                      {agent.name}
                    </h3>
                    <p className="text-xs text-muted font-medium">{agent.company}</p>

                    <div className="flex items-center gap-1 text-primary text-xs font-bold mt-1">
                      <Star className="w-3.5 h-3.5 fill-current stroke-none" />
                      <span>{agent.rating} ({agent.reviewCount} Reviews)</span>
                    </div>
                  </div>
                </div>

                {/* Bio */}
                <p className="text-xs text-charcoal leading-relaxed mb-5 line-clamp-3 font-light">
                  {agent.bio}
                </p>

                {/* Specs Box */}
                <div className="space-y-2 p-3.5 bg-[#F9F9F9] rounded-2xl border border-border text-xs mb-5">
                  <div className="flex items-center justify-between">
                    <span className="text-muted flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5 text-muted" /> Experience:
                    </span>
                    <span className="font-semibold text-charcoal">{agent.experience} Years</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-muted" /> Specialty:
                    </span>
                    <span className="font-semibold text-charcoal line-clamp-1 text-right">
                      {agent.specialization}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-muted" /> Territory:
                    </span>
                    <span className="font-semibold text-charcoal">{agent.location}</span>
                  </div>
                  <div className="flex items-center justify-between pt-1 border-t border-border">
                    <span className="text-muted">Active Listings:</span>
                    <span className="font-bold text-primary">
                      {agent._count.properties} Properties
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Link
                  href={`/agents/${agent.id}`}
                  className="py-2.5 px-3 bg-primary hover:bg-[#303030] text-white text-xs font-semibold rounded-full transition-all text-center shadow-sm"
                >
                  View Profile
                </Link>
                <a
                  href={`tel:${agent.phone}`}
                  className="py-2.5 px-3 bg-[#F7F7F7] hover:bg-[#EAEAEA] text-charcoal border border-border text-xs font-semibold rounded-full transition-all text-center flex items-center justify-center gap-1"
                >
                  <Phone className="w-3 h-3 text-muted" />
                  <span>Call</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
