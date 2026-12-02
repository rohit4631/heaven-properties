import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { unstable_cache } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { HeroSection } from '@/components/home/HeroSection'
import { PropertyCard } from '@/components/property/PropertyCard'
import {
  ArrowRight,
  ShieldCheck,
  Building,
  CheckCircle2,
  Clock,
  Star,
  ChevronRight,
  Award,
  Headphones,
} from 'lucide-react'

export const revalidate = 0 // Dynamic rendering at runtime; DB queries cached 60s via unstable_cache

const getHomePageData = unstable_cache(
  async () => {
    const [
      featuredProps,
      categories,
      popularLocations,
      newlyListedProps,
      luxuryProps,
      commercialProps,
      agents,
      testimonials,
      blogs,
    ] = await Promise.all([
      prisma.property.findMany({
        where: { status: 'approved', isFeatured: true },
        take: 6,
        orderBy: { createdAt: 'desc' },
        include: { images: true, category: true },
      }),
      prisma.propertyCategory.findMany({
        take: 6,
        include: { _count: { select: { properties: true } } },
      }),
      prisma.location.findMany({
        where: { isPopular: true },
        take: 6,
        include: { _count: { select: { properties: true } } },
      }),
      prisma.property.findMany({
        where: { status: 'approved' },
        take: 4,
        orderBy: { createdAt: 'desc' },
        include: { images: true },
      }),
      prisma.property.findMany({
        where: { status: 'approved', isLuxury: true },
        take: 4,
        orderBy: { price: 'desc' },
        include: { images: true },
      }),
      prisma.property.findMany({
        where: { status: 'approved', isCommercial: true },
        take: 4,
        orderBy: { createdAt: 'desc' },
        include: { images: true },
      }),
      prisma.agent.findMany({
        where: { isActive: true },
        take: 3,
        include: { _count: { select: { properties: true } } },
      }),
      prisma.testimonial.findMany({
        where: { isFeatured: true },
        take: 3,
      }),
      prisma.blog.findMany({
        take: 3,
        orderBy: { createdAt: 'desc' },
        include: { category: true },
      }),
    ])
    return {
      featuredProps,
      categories,
      popularLocations,
      newlyListedProps,
      luxuryProps,
      commercialProps,
      agents,
      testimonials,
      blogs,
    }
  },
  ['home-page-data'],
  { revalidate: 60 }
)

export default async function HomePage() {
  const {
    featuredProps,
    categories,
    popularLocations,
    newlyListedProps,
    luxuryProps,
    commercialProps,
    agents,
    testimonials,
    blogs,
  } = await getHomePageData()

  return (
    <div className="space-y-16 sm:space-y-24 pb-20">
      {/* 1. Hero Section with Floating Search */}
      <HeroSection />

      {/* 2. Featured Properties */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 sm:mb-10 gap-4">
          <div>
            <span className="text-[11px] font-bold text-muted tracking-widest uppercase block mb-1">
              Curated Selection
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold font-sans text-primary">
              Featured Properties
            </h2>
            <p className="text-xs sm:text-sm text-muted mt-1 font-normal">
              Verified residences and commercial developments meeting high standards of architecture.
            </p>
          </div>
          <Link
            href="/buy?isFeatured=true"
            className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-semibold text-primary hover:text-muted transition-colors flex-shrink-0"
          >
            <span>View All Featured</span>
            <ArrowRight className="w-4 h-4 stroke-[2]" />
          </Link>
        </div>

        {/* 3 cols desktop, 2 cols tablet, 1 col mobile */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {featuredProps.map((prop) => (
            <PropertyCard key={prop.id} property={prop} />
          ))}
        </div>
      </section>

      {/* 3. Explore Properties by Category */}
      <section className="bg-background-alt py-16 sm:py-20 border-y border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
            <span className="text-[11px] font-bold text-muted uppercase tracking-widest block mb-1">
              Asset Classes
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold font-sans text-primary">
              Explore by Category
            </h2>
            <p className="text-xs sm:text-sm text-muted mt-2">
              Browse tailored portfolios according to your lifestyle or commercial investment criteria.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={
                  cat.type === 'commercial'
                    ? `/commercial?category=${cat.slug}`
                    : `/buy?category=${cat.slug}`
                }
                className="group p-5 bg-white rounded-2xl border border-border hover-lift text-center flex flex-col items-center justify-between transition-all"
              >
                <div className="w-12 h-12 rounded-full bg-[#F5F5F5] group-hover:bg-primary group-hover:text-white text-primary flex items-center justify-center transition-colors mb-3">
                  <Building className="w-5 h-5 stroke-[1.75]" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-charcoal group-hover:text-black transition-colors line-clamp-1">
                    {cat.name}
                  </h3>
                  <p className="text-[11px] text-muted mt-0.5">
                    {cat._count.properties} Listings
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Popular Locations */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 sm:mb-10 gap-4">
          <div>
            <span className="text-[11px] font-bold text-muted uppercase tracking-widest block mb-1">
              Top Micro-Markets
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold font-sans text-primary">
              Popular Locations
            </h2>
            <p className="text-xs sm:text-sm text-muted mt-1 font-normal">
              High-yielding corporate epicenters and prime residential boulevards.
            </p>
          </div>
          <Link
            href="/buy"
            className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-semibold text-primary hover:text-muted transition-colors flex-shrink-0"
          >
            <span>Explore All Cities</span>
            <ArrowRight className="w-4 h-4 stroke-[2]" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {popularLocations.map((loc) => (
            <Link
              key={loc.id}
              href={`/buy?city=${encodeURIComponent(loc.city)}`}
              className="group relative h-60 sm:h-64 rounded-2xl overflow-hidden border border-border hover-lift shadow-sm bg-black"
            >
              <Image
                src={loc.image || 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=800&q=85'}
                alt={loc.name}
                fill
                quality={85}
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105 opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 text-white">
                <span className="text-[10px] font-semibold text-gray-300 uppercase tracking-wider block">
                  {loc.state}
                </span>
                <h3 className="text-lg font-bold font-sans mt-0.5">
                  {loc.name}
                </h3>
                <p className="text-xs text-gray-300 mt-1 flex items-center justify-between">
                  <span>{loc._count.properties} Active Listings</span>
                  <span className="inline-flex items-center gap-1 font-semibold group-hover:translate-x-1 transition-transform">
                    View <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. Newly Listed Properties */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 sm:mb-10 gap-4">
          <div>
            <span className="text-[11px] font-bold text-muted uppercase tracking-widest block mb-1">
              Fresh Inventory
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold font-sans text-primary">
              Newly Listed Properties
            </h2>
            <p className="text-xs sm:text-sm text-muted mt-1 font-normal">
              Recently approved luxury apartments, villas, and commercial spaces.
            </p>
          </div>
          <Link
            href="/buy?sort=new"
            className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-semibold text-primary hover:text-muted transition-colors flex-shrink-0"
          >
            <span>View All New</span>
            <ArrowRight className="w-4 h-4 stroke-[2]" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {newlyListedProps.map((prop) => (
            <PropertyCard key={prop.id} property={prop} />
          ))}
        </div>
      </section>

      {/* 6. Luxury Showcase: The Trophy Collection */}
      <section className="bg-primary text-white py-16 sm:py-20 border-y border-[#242424]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-start lg:items-end justify-between gap-6 mb-10">
            <div className="max-w-xl">
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest block mb-1">
                Private Reserve Portfolio
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold font-sans">
                The Trophy Collection
              </h2>
              <p className="text-xs sm:text-sm text-gray-400 mt-2 font-light leading-relaxed">
                Rare architectural statements offering unobstructed panoramic views, private elevators, and bespoke concierge management.
              </p>
            </div>
            <Link
              href="/buy?isLuxury=true"
              className="px-6 py-3 bg-white hover:bg-gray-200 text-primary text-xs sm:text-sm font-semibold rounded-full transition-colors flex items-center gap-2 flex-shrink-0"
            >
              <span>Explore Trophy Residences</span>
              <ArrowRight className="w-4 h-4 stroke-[2]" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {luxuryProps.map((prop) => (
              <PropertyCard key={prop.id} property={prop} />
            ))}
          </div>
        </div>
      </section>

      {/* 7. Commercial Real Estate */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 sm:mb-10 gap-4">
          <div>
            <span className="text-[11px] font-bold text-muted uppercase tracking-widest block mb-1">
              Corporate & Retail
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold font-sans text-primary">
              Commercial Real Estate
            </h2>
            <p className="text-xs sm:text-sm text-muted mt-1 font-normal">
              LEED-certified floor plates, high-street retail showrooms, and managed tech campuses.
            </p>
          </div>
          <Link
            href="/commercial"
            className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-semibold text-primary hover:text-muted transition-colors flex-shrink-0"
          >
            <span>View All Commercial</span>
            <ArrowRight className="w-4 h-4 stroke-[2]" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {commercialProps.map((prop) => (
            <PropertyCard key={prop.id} property={prop} />
          ))}
        </div>
      </section>

      {/* 8. How It Works */}
      <section className="bg-background-alt py-16 sm:py-20 border-y border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
            <span className="text-[11px] font-bold text-muted uppercase tracking-widest block mb-1">
              Methodology
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold font-sans text-primary">
              How Hevan Property Works
            </h2>
            <p className="text-xs sm:text-sm text-muted mt-2">
              A discreet advisory process engineered for frictionless property transactions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            <div className="bg-white p-7 sm:p-8 rounded-2xl border border-border text-center hover-lift">
              <div className="w-12 h-12 rounded-full bg-primary text-white mx-auto flex items-center justify-center font-bold text-sm mb-5">
                01
              </div>
              <h3 className="text-base font-bold text-charcoal mb-2">Curated Search & Discovery</h3>
              <p className="text-xs text-muted leading-relaxed">
                Filter verified residential, penthouses, or commercial spaces with accurate carpet measurements and authentic photography.
              </p>
            </div>

            <div className="bg-white p-7 sm:p-8 rounded-2xl border border-border text-center hover-lift">
              <div className="w-12 h-12 rounded-full bg-primary text-white mx-auto flex items-center justify-center font-bold text-sm mb-5">
                02
              </div>
              <h3 className="text-base font-bold text-charcoal mb-2">Private Site Walkthrough</h3>
              <p className="text-xs text-muted leading-relaxed">
                Book a convenient site walkthrough slot directly with certified relationship advisors without unwanted marketing calls.
              </p>
            </div>

            <div className="bg-white p-7 sm:p-8 rounded-2xl border border-border text-center hover-lift">
              <div className="w-12 h-12 rounded-full bg-primary text-white mx-auto flex items-center justify-center font-bold text-sm mb-5">
                03
              </div>
              <h3 className="text-base font-bold text-charcoal mb-2">Due Diligence & Closing</h3>
              <p className="text-xs text-muted leading-relaxed">
                Complete title verification, escrow coordination, and seamless registration with full RERA compliance backing.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Why Choose Us */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 sm:gap-14 items-center">
          <div>
            <span className="text-[11px] font-bold text-muted uppercase tracking-widest block mb-1">
              The Hevan Advantage
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold font-sans text-primary">
              Why Discerning Clients Trust Hevan Property
            </h2>
            <p className="text-xs sm:text-sm text-muted mt-3 leading-relaxed font-light">
              We bridge traditional brokerage opacity with modern data transparency. Every property listed is physically inspected and verified for title authenticity.
            </p>

            <div className="mt-8 space-y-4">
              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-full bg-[#F5F5F5] text-primary flex items-center justify-center flex-shrink-0 mt-0.5">
                  <ShieldCheck className="w-4 h-4 stroke-[2]" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-charcoal">100% Title Verified & RERA Compliant</h4>
                  <p className="text-xs text-muted mt-0.5 leading-relaxed">
                    Legal scrutiny and title search certificates verified before any listing goes live.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-full bg-[#F5F5F5] text-primary flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Headphones className="w-4 h-4 stroke-[2]" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-charcoal">Zero Spam & Confidentiality Assured</h4>
                  <p className="text-xs text-muted mt-0.5 leading-relaxed">
                    Your contact information is strictly protected. You only speak with your designated advisor.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-full bg-[#F5F5F5] text-primary flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Award className="w-4 h-4 stroke-[2]" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-charcoal">₹1,500+ Cr in Closed Transactions</h4>
                  <p className="text-xs text-muted mt-0.5 leading-relaxed">
                    Over a decade of advisory experience serving corporate leaders, founders, and NRI families.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden shadow-card border border-border aspect-[4/3] bg-black">
              <Image
                src="https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1000&q=85"
                alt="Hevan Advisory Experience"
                fill
                quality={85}
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover opacity-95"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 p-4 sm:p-5 bg-white/95 backdrop-blur-md rounded-2xl border border-border">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[10px] text-muted font-bold uppercase tracking-wider">Client Trust Score</p>
                    <p className="text-xl sm:text-2xl font-extrabold text-primary font-sans mt-0.5">4.95 / 5.0</p>
                  </div>
                  <div className="flex items-center text-primary">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current stroke-none" />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 10. Verified Real Estate Agents */}
      <section className="bg-background-alt py-16 sm:py-20 border-y border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 sm:mb-10 gap-4">
            <div>
              <span className="text-[11px] font-bold text-muted uppercase tracking-widest block mb-1">
                Advisory Leadership
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold font-sans text-primary">
                Verified Real Estate Agents
              </h2>
              <p className="text-xs sm:text-sm text-muted mt-1 font-normal">
                Connect with specialists focusing on high-value micro-markets.
              </p>
            </div>
            <Link
              href="/agents"
              className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-semibold text-primary hover:text-muted transition-colors flex-shrink-0"
            >
              <span>View All Agents</span>
              <ArrowRight className="w-4 h-4 stroke-[2]" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {agents.map((agent) => (
              <div
                key={agent.id}
                className="bg-white rounded-2xl border border-border p-6 hover-lift flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-4 mb-4">
                    <Image
                      src={agent.avatar || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=85'}
                      alt={agent.name}
                      width={56}
                      height={56}
                      quality={85}
                      className="w-14 h-14 rounded-full object-cover border border-border"
                    />
                    <div>
                      <div className="flex items-center gap-1">
                        <h3 className="text-sm font-bold text-charcoal">{agent.name}</h3>
                        <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
                      </div>
                      <p className="text-xs text-muted">{agent.company}</p>
                      <div className="flex items-center gap-1 text-primary text-xs font-bold mt-1">
                        <Star className="w-3 h-3 fill-current stroke-none" />
                        <span>{agent.rating} ({agent.reviewCount} reviews)</span>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-muted line-clamp-2 leading-relaxed mb-4">
                    {agent.bio}
                  </p>

                  <div className="p-3 bg-background-alt rounded-xl text-xs space-y-1 mb-4">
                    <div className="flex justify-between">
                      <span className="text-muted">Specialization:</span>
                      <span className="font-semibold text-charcoal text-right line-clamp-1">
                        {agent.specialization}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted">Active Listings:</span>
                      <span className="font-bold text-primary">{agent._count.properties} Properties</span>
                    </div>
                  </div>
                </div>

                <Link
                  href={`/agents/${agent.id}`}
                  className="w-full py-2.5 px-4 bg-primary hover:bg-[#303030] text-white text-xs font-semibold rounded-full transition-all text-center"
                >
                  Contact Agent
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 11. Customer Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
          <span className="text-[11px] font-bold text-muted uppercase tracking-widest block mb-1">
            Client Endorsements
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold font-sans text-primary">
            Trusted by Connoisseurs
          </h2>
          <p className="text-xs sm:text-sm text-muted mt-2">
            Discerning investors, expatriates, and corporate occupiers share their experience.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <div
              key={t.id}
              className="bg-white rounded-2xl border border-border p-6 shadow-sm hover-lift flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-1 text-primary mb-4">
                  {[...Array(t.rating)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-current stroke-none" />
                  ))}
                </div>
                <p className="text-xs sm:text-sm text-charcoal leading-relaxed font-light">
                  "{t.content}"
                </p>
              </div>

              <div className="flex items-center gap-3 pt-5 border-t border-border mt-5">
                <Image
                  src={t.avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=85'}
                  alt={t.clientName}
                  width={36}
                  height={36}
                  quality={85}
                  className="w-9 h-9 rounded-full object-cover"
                />
                <div>
                  <h4 className="text-xs font-bold text-charcoal">{t.clientName}</h4>
                  <p className="text-[11px] text-muted">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 12. Latest Real Estate Insights */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 sm:mb-10 gap-4">
          <div>
            <span className="text-[11px] font-bold text-muted uppercase tracking-widest block mb-1">
              Market Intelligence
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold font-sans text-primary">
              Latest Real Estate Insights
            </h2>
            <p className="text-xs sm:text-sm text-muted mt-1 font-normal">
              Perspectives on property cycles, architectural mastery, and asset yields.
            </p>
          </div>
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-semibold text-primary hover:text-muted transition-colors flex-shrink-0"
          >
            <span>View All Insights</span>
            <ArrowRight className="w-4 h-4 stroke-[2]" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {blogs.map((b) => (
            <Link
              key={b.id}
              href={`/blog/${b.slug}`}
              className="group bg-white rounded-2xl border border-border overflow-hidden hover-lift flex flex-col"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-[#F7F7F7]">
                <Image
                  src={b.coverImage}
                  alt={b.title}
                  fill
                  quality={85}
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-[11px] text-muted mb-2">
                    <span className="text-charcoal font-semibold">{b.category?.name || 'Insights'}</span>
                    <span>•</span>
                    <span>{b.readTime}</span>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-charcoal group-hover:text-black transition-colors line-clamp-2">
                    {b.title}
                  </h3>
                  <p className="text-xs text-muted mt-2 line-clamp-2 leading-relaxed font-light">
                    {b.excerpt}
                  </p>
                </div>
                <div className="pt-4 border-t border-border mt-4 flex items-center justify-between text-xs">
                  <span className="text-muted">{b.author}</span>
                  <span className="font-semibold text-primary flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    Read Story <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
