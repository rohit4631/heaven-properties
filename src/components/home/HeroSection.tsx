'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { Search, MapPin, Building, ChevronDown, ArrowRight } from 'lucide-react'

export function HeroSection() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'buy' | 'rent' | 'commercial'>('buy')
  const [city, setCity] = useState('All')
  const [propertyType, setPropertyType] = useState('All')
  const [budget, setBudget] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const targetRoute = activeTab === 'buy' ? '/buy' : activeTab === 'rent' ? '/rent' : '/commercial'
    const params = new URLSearchParams()

    if (searchQuery.trim()) params.set('q', searchQuery.trim())
    if (city !== 'All') params.set('city', city)
    if (propertyType !== 'All') params.set('type', propertyType)

    if (budget !== 'All') {
      if (budget === 'under-2cr') {
        params.set('maxPrice', '20000000')
      } else if (budget === '2cr-5cr') {
        params.set('minPrice', '20000000')
        params.set('maxPrice', '50000000')
      } else if (budget === '5cr-15cr') {
        params.set('minPrice', '50000000')
        params.set('maxPrice', '150000000')
      } else if (budget === 'above-15cr') {
        params.set('minPrice', '150000000')
      } else if (budget === 'under-1lac') {
        params.set('maxPrice', '100000')
      } else if (budget === '1lac-3lac') {
        params.set('minPrice', '100000')
        params.set('maxPrice', '300000')
      } else if (budget === 'above-3lac') {
        params.set('minPrice', '300000')
      }
    }

    const queryString = params.toString()
    router.push(queryString ? `${targetRoute}?${queryString}` : targetRoute)
  }

  return (
    <div className="relative min-h-[620px] lg:min-h-[700px] flex items-center justify-center overflow-hidden">
      {/* Background Photography with Minimal Subtle Monochrome Gradient Overlay */}
      <div className="absolute inset-0 z-0 bg-[#1A1A1A]">
        <Image
          src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=85"
          alt="Luxury Architecture"
          fill
          priority
          quality={85}
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/50 to-black/35" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center flex flex-col items-center">
        {/* Minimal Category Tag */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white text-[11px] font-semibold uppercase tracking-widest mb-6">
          <span>Curated Architectural Living</span>
        </div>

        {/* Large Elegant Headline */}
        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight max-w-4xl font-sans leading-[1.12]">
          Find a Place You’ll Love to Call Home.
        </h1>

        {/* Minimal Subtitle */}
        <p className="mt-4 text-sm sm:text-lg text-white/85 max-w-2xl font-light leading-relaxed">
          Discover exceptional residential and commercial spaces across India’s most coveted pin codes.
        </p>

        {/* Quick CTA Actions */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/buy"
            className="px-6 py-3 bg-white text-primary text-xs sm:text-sm font-semibold rounded-full hover:bg-gray-100 transition-colors shadow-sm"
          >
            Explore Properties
          </Link>
          <Link
            href="/list-property"
            className="px-6 py-3 bg-black/40 hover:bg-black/60 text-white border border-white/30 text-xs sm:text-sm font-semibold rounded-full backdrop-blur-md transition-colors"
          >
            List Your Property
          </Link>
        </div>

        {/* Floating Property Search Card inspired by reference */}
        <div className="w-full max-w-4xl mt-10 bg-white rounded-2xl sm:rounded-3xl shadow-search p-3 sm:p-5 border border-border text-left">
          {/* Tabs: Buy / Rent / Commercial */}
          <div className="flex items-center gap-1 border-b border-[#F0F0F0] pb-3 mb-3 px-1">
            {[
              { id: 'buy', label: 'Buy' },
              { id: 'rent', label: 'Rent' },
              { id: 'commercial', label: 'Commercial' },
            ].map((tab) => (
              <button
                type="button"
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 sm:px-6 py-2 rounded-full text-xs sm:text-[13px] font-semibold transition-all ${
                  activeTab === tab.id
                    ? 'bg-primary text-white shadow-sm'
                    : 'text-muted hover:text-primary hover:bg-[#F7F7F7]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search Inputs Row with minimal dividers */}
          <form onSubmit={handleSearch}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 items-center">
              {/* Location Input */}
              <div className="p-2 sm:p-2.5 rounded-xl hover:bg-[#FAFAFA] transition-colors border border-transparent focus-within:border-border">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-muted">
                  Location
                </label>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-muted flex-shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Worli, Bandra, BKC..."
                    className="w-full bg-transparent text-xs font-semibold text-charcoal focus:outline-none placeholder-muted"
                  />
                </div>
              </div>

              {/* City Dropdown */}
              <div className="p-2 sm:p-2.5 rounded-xl hover:bg-[#FAFAFA] transition-colors border border-transparent focus-within:border-border">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-muted">
                  City
                </label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full bg-transparent text-xs font-semibold text-charcoal focus:outline-none cursor-pointer mt-0.5"
                >
                  <option value="All">All Indian Cities</option>
                  <option value="Mumbai">Mumbai</option>
                  <option value="Bengaluru">Bengaluru</option>
                  <option value="Hyderabad">Hyderabad</option>
                  <option value="Gurgaon">Gurgaon</option>
                  <option value="Pune">Pune</option>
                </select>
              </div>

              {/* Property Type Dropdown */}
              <div className="p-2 sm:p-2.5 rounded-xl hover:bg-[#FAFAFA] transition-colors border border-transparent focus-within:border-border">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-muted">
                  Property Type
                </label>
                <select
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="w-full bg-transparent text-xs font-semibold text-charcoal focus:outline-none cursor-pointer mt-0.5"
                >
                  <option value="All">All Categories</option>
                  <option value="Apartment">Apartment</option>
                  <option value="Villa">Villa / Bungalow</option>
                  <option value="Penthouse">Sky Penthouse</option>
                  <option value="Office">Commercial Office</option>
                  <option value="Shop">Retail Showroom</option>
                </select>
              </div>

              {/* Search Action Button */}
              <div className="p-1 flex items-center justify-end">
                <button
                  type="submit"
                  className="w-full py-3.5 px-6 bg-primary hover:bg-[#303030] text-white text-xs sm:text-[13px] font-semibold rounded-full transition-all flex items-center justify-center gap-2 shadow-sm"
                >
                  <Search className="w-4 h-4 stroke-[2.5]" />
                  <span>Search</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
