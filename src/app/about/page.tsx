import React from 'react'
import Link from 'next/link'
import {
  ShieldCheck,
  Award,
  Compass,
  Target,
} from 'lucide-react'

export default function AboutPage() {
  return (
    <div className="bg-white min-h-screen">
      {/* Hero Header */}
      <div className="bg-primary text-white py-16 sm:py-20 relative overflow-hidden border-b border-[#242424]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest block mb-2">
            The Hevan Legacy
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold font-sans leading-tight">
            Redefining High-Value Real Estate Advisory
          </h1>
          <p className="text-xs sm:text-base text-gray-400 mt-4 leading-relaxed font-light max-w-2xl mx-auto">
            Founded to eliminate opacity and bring white-glove institutional rigor to India's most prestigious residential and commercial property markets.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-16 sm:space-y-24">
        {/* Mission & Vision */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          <div className="bg-[#F9F9F9] p-8 sm:p-10 rounded-3xl border border-border space-y-4">
            <div className="w-11 h-11 rounded-full bg-white text-primary border border-border flex items-center justify-center">
              <Target className="w-5 h-5 stroke-[2]" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-primary font-sans">Our Mission</h2>
            <p className="text-xs sm:text-sm text-charcoal leading-relaxed font-light">
              To empower discerning homeowners, corporate occupiers, and real estate investors with transparent data, verified physical property audits, and bespoke advisory that protects capital and builds generational wealth.
            </p>
          </div>

          <div className="bg-[#F9F9F9] p-8 sm:p-10 rounded-3xl border border-border space-y-4">
            <div className="w-11 h-11 rounded-full bg-white text-primary border border-border flex items-center justify-center">
              <Compass className="w-5 h-5 stroke-[2]" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-primary font-sans">Our Vision</h2>
            <p className="text-xs sm:text-sm text-charcoal leading-relaxed font-light">
              To be India’s definitive benchmark for luxury real estate and asset management, recognized worldwide for confidential representation, architectural appreciation, and ethical excellence.
            </p>
          </div>
        </div>

        {/* Core Values */}
        <div>
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
            <span className="text-[11px] font-bold text-muted uppercase tracking-widest block mb-1">
              Guiding Principles
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-primary font-sans">
              Core Pillars of Excellence
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                title: 'Absolute Integrity',
                desc: 'Zero undisclosed markups, direct seller access, and uncompromising legal clarity on every deed.',
              },
              {
                title: 'Data-Driven Precision',
                desc: 'Carpet area verified against municipal sanctioned floor plans with exact coordinate tags.',
              },
              {
                title: 'White-Glove Discretion',
                desc: 'High-profile client privacy protected through strict non-disclosure protocols and private showings.',
              },
              {
                title: 'End-to-End Execution',
                desc: 'From initial curation and structural inspection to escrow coordination and interior fit-outs.',
              },
            ].map((v, i) => (
              <div key={i} className="p-6 bg-white rounded-2xl border border-border shadow-sm hover-lift">
                <div className="w-9 h-9 rounded-full bg-primary text-white flex items-center justify-center font-bold text-xs mb-4">
                  0{i + 1}
                </div>
                <h3 className="text-sm font-bold text-charcoal mb-1.5">{v.title}</h3>
                <p className="text-xs text-muted leading-relaxed font-light">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Key Achievements Metrics */}
        <div className="bg-primary text-white rounded-3xl p-8 sm:p-12 border border-[#242424]">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 text-center">
            <div>
              <p className="text-2xl sm:text-4xl font-extrabold text-white font-sans">₹1,500+ Cr</p>
              <p className="text-[10px] sm:text-xs text-gray-400 mt-1 uppercase tracking-wider font-semibold">
                Transaction Volume
              </p>
            </div>
            <div>
              <p className="text-2xl sm:text-4xl font-extrabold text-white font-sans">100%</p>
              <p className="text-[10px] sm:text-xs text-gray-400 mt-1 uppercase tracking-wider font-semibold">
                Title Verified Listings
              </p>
            </div>
            <div>
              <p className="text-2xl sm:text-4xl font-extrabold text-white font-sans">12+ Years</p>
              <p className="text-[10px] sm:text-xs text-gray-400 mt-1 uppercase tracking-wider font-semibold">
                Industry Excellence
              </p>
            </div>
            <div>
              <p className="text-2xl sm:text-4xl font-extrabold text-white font-sans">4.95 / 5</p>
              <p className="text-[10px] sm:text-xs text-gray-400 mt-1 uppercase tracking-wider font-semibold">
                Client Satisfaction
              </p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center py-6">
          <h3 className="text-xl sm:text-2xl font-bold text-primary font-sans mb-2">
            Ready to Discover Your Next Marquee Residence?
          </h3>
          <p className="text-xs sm:text-sm text-muted max-w-xl mx-auto mb-6 font-light">
            Speak with our senior luxury advisors for a confidential discussion regarding your property requirements.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/contact"
              className="px-6 py-3 bg-primary hover:bg-[#303030] text-white text-xs font-semibold rounded-full shadow-sm transition-all"
            >
              Contact Advisory Team
            </Link>
            <Link
              href="/buy"
              className="px-6 py-3 bg-white hover:bg-[#F5F5F5] text-charcoal border border-border text-xs font-semibold rounded-full transition-all"
            >
              Browse Properties
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
