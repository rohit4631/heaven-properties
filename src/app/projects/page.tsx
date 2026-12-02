import React from 'react'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { MapPin, ShieldCheck, ArrowRight } from 'lucide-react'

export const revalidate = 0

export default async function ProjectsPage() {
  const projects = await prisma.project.findMany({
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div className="bg-background-alt min-h-screen py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Breadcrumbs & Title */}
        <div className="mb-10 text-center max-w-3xl mx-auto">
          <div className="flex items-center justify-center gap-2 text-xs text-muted mb-2 font-medium">
            <Link href="/" className="hover:text-primary">Home</Link>
            <span>/</span>
            <span className="text-primary font-semibold">New Projects</span>
          </div>
          <span className="text-[11px] font-bold text-muted uppercase tracking-widest block mb-1">
            Marquee Developments
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold font-sans text-primary">
            Premier Projects & Integrated Townships
          </h1>
          <p className="text-xs sm:text-sm text-muted mt-2 leading-relaxed font-light">
            Direct developer allocations, pre-launch priority allotments, and landmark residential architectural towers across top Indian metros.
          </p>
        </div>

        {/* Project List */}
        <div className="space-y-6 sm:space-y-8">
          {projects.map((proj) => (
            <div
              key={proj.id}
              className="bg-white rounded-3xl border border-border overflow-hidden hover-lift shadow-sm grid grid-cols-1 lg:grid-cols-12"
            >
              {/* Left Column: Image Banner */}
              <div className="lg:col-span-5 relative aspect-[16/10] lg:aspect-auto overflow-hidden bg-black">
                <img
                  src={proj.bannerImage}
                  alt={proj.title}
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-105 opacity-95"
                />
                <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                  <span className="px-3 py-1 bg-primary text-white text-[10px] font-bold uppercase tracking-wider rounded-md shadow-sm">
                    {proj.status}
                  </span>
                  {proj.featured && (
                    <span className="px-3 py-1 bg-white/95 text-charcoal text-[10px] font-bold uppercase tracking-wider rounded-md shadow-sm border border-border">
                      Signature Launch
                    </span>
                  )}
                </div>
              </div>

              {/* Right Column: Project Highlights */}
              <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-muted uppercase tracking-wider">
                      By {proj.developerName}
                    </span>
                    <span className="text-xs font-semibold text-muted flex items-center gap-1">
                      <ShieldCheck className="w-4 h-4 text-charcoal" />
                      RERA Approved
                    </span>
                  </div>

                  <h2 className="text-xl sm:text-2xl font-bold font-sans text-primary">
                    {proj.title}
                  </h2>
                  <p className="text-xs text-muted font-medium mt-0.5">{proj.tagline}</p>

                  <div className="flex items-center gap-1.5 text-xs text-muted mt-2">
                    <MapPin className="w-3.5 h-3.5 text-muted flex-shrink-0" />
                    <span>{proj.location}, {proj.city}</span>
                  </div>

                  <p className="text-xs text-charcoal leading-relaxed mt-4 line-clamp-3 font-light">
                    {proj.description}
                  </p>

                  {/* Specifications Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-6 p-4 bg-[#F9F9F9] rounded-2xl border border-border text-xs">
                    <div>
                      <span className="text-muted block text-[10px] uppercase font-bold">Configurations</span>
                      <span className="font-semibold text-charcoal">{proj.configurations}</span>
                    </div>
                    <div>
                      <span className="text-muted block text-[10px] uppercase font-bold">Price Range</span>
                      <span className="font-extrabold text-primary">{proj.priceRange}</span>
                    </div>
                    <div>
                      <span className="text-muted block text-[10px] uppercase font-bold">Possession</span>
                      <span className="font-semibold text-charcoal">{proj.possessionDate}</span>
                    </div>
                  </div>
                </div>

                {/* Actions Bar */}
                <div className="mt-6 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="text-xs text-muted">
                    Inventory: <span className="font-bold text-charcoal">{proj.totalUnits || 40} Units</span>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <Link
                      href={`/contact?subject=Inquiry for ${encodeURIComponent(proj.title)}`}
                      className="flex-1 sm:flex-none px-6 py-2.5 bg-primary hover:bg-[#303030] text-white text-xs font-semibold rounded-full transition-all shadow-sm text-center"
                    >
                      Enquire for Brochure
                    </Link>
                    <Link
                      href="/buy"
                      className="px-4 py-2.5 bg-[#F7F7F7] hover:bg-primary hover:text-white border border-border text-charcoal text-xs font-semibold rounded-full transition-all flex items-center gap-1"
                    >
                      <span>Explore</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
