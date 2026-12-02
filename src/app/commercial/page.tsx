'use client'

import React, { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { PropertyCard } from '@/components/property/PropertyCard'
import { PropertyFilterBar, FilterState } from '@/components/property/PropertyFilterBar'
import { Building2, Briefcase, Store, Layers, Warehouse, ChevronLeft, ChevronRight } from 'lucide-react'

function CommercialContent() {
  const searchParams = useSearchParams()

  const [filters, setFilters] = useState<FilterState>({
    q: searchParams.get('q') || '',
    type: searchParams.get('type') || 'All',
    city: searchParams.get('city') || 'All',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    bedrooms: 'All',
    furnishing: 'All',
    sort: searchParams.get('sort') || 'new',
  })

  const [properties, setProperties] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')

  const fetchProperties = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      params.set('isCommercial', 'true')
      params.set('page', page.toString())
      params.set('limit', '9')
      params.set('sort', filters.sort)

      if (filters.q) params.set('q', filters.q)
      if (filters.type !== 'All') params.set('type', filters.type)
      if (filters.city !== 'All') params.set('city', filters.city)
      if (filters.minPrice) params.set('minPrice', filters.minPrice)
      if (filters.maxPrice) params.set('maxPrice', filters.maxPrice)

      const res = await fetch(`/api/properties?${params.toString()}`)
      const data = await res.json()
      if (res.ok) {
        setProperties(data.properties || [])
        setTotal(data.pagination?.total || 0)
        setTotalPages(data.pagination?.totalPages || 1)
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProperties()
  }, [filters, page])

  const handleReset = () => {
    setFilters({
      q: '',
      type: 'All',
      city: 'All',
      minPrice: '',
      maxPrice: '',
      bedrooms: 'All',
      furnishing: 'All',
      sort: 'new',
    })
    setPage(1)
  }

  return (
    <div className="bg-background-alt min-h-screen py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Breadcrumbs & Title */}
        <div className="mb-6 sm:mb-8">
          <div className="flex items-center gap-2 text-xs text-muted mb-2 font-medium">
            <Link href="/" className="hover:text-primary">Home</Link>
            <span>/</span>
            <span className="text-primary font-semibold">Commercial Properties</span>
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold font-sans text-primary">
              Prime Commercial Real Estate & Offices
            </h1>
            <p className="text-xs sm:text-sm text-muted mt-1 font-normal">
              Corporate office floors, retail showrooms, tech parks, and enterprise spaces.
            </p>
          </div>
        </div>

        {/* Commercial Category Shortcuts */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3 mb-6">
          {[
            { label: 'All Commercial', type: 'All', icon: Building2 },
            { label: 'Offices', type: 'Office', icon: Briefcase },
            { label: 'Showrooms', type: 'Shop', icon: Store },
            { label: 'Co-Working', type: 'Co-Working', icon: Layers },
            { label: 'Plots', type: 'Plot', icon: Layers },
            { label: 'Warehouses', type: 'Warehouse', icon: Warehouse },
          ].map((item) => {
            const Icon = item.icon
            const isSelected = filters.type === item.type
            return (
              <button
                key={item.label}
                onClick={() => setFilters((prev) => ({ ...prev, type: item.type }))}
                className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition-all ${
                  isSelected
                    ? 'bg-primary text-white border-primary shadow-sm'
                    : 'bg-white border-border text-charcoal hover:bg-[#F9F9F9]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-muted'}`} />
                <span className="text-xs font-semibold truncate">{item.label}</span>
              </button>
            )
          })}
        </div>

        {/* Filter Bar */}
        <PropertyFilterBar
          filters={filters}
          setFilters={setFilters}
          totalResults={total}
          viewMode={viewMode}
          setViewMode={setViewMode}
          onReset={handleReset}
          purpose="lease"
        />

        {/* Properties Listing */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-white rounded-2xl p-4 border border-border space-y-4">
                <div className="aspect-[16/10] rounded-xl skeleton" />
                <div className="h-5 w-3/4 rounded skeleton" />
                <div className="h-4 w-1/2 rounded skeleton" />
                <div className="h-9 rounded-xl skeleton mt-4" />
              </div>
            ))}
          </div>
        ) : properties.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 border border-border text-center max-w-lg mx-auto">
            <Building2 className="w-10 h-10 text-muted mx-auto mb-3" />
            <h3 className="text-base font-bold text-charcoal">No commercial properties found</h3>
            <p className="text-xs text-muted mt-1 mb-6">
              Adjust your criteria or speak with our commercial leasing advisory team.
            </p>
            <button
              onClick={handleReset}
              className="px-6 py-2.5 bg-primary text-white text-xs font-semibold rounded-full shadow-sm hover:bg-[#303030]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div
            className={
              viewMode === 'grid'
                ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
                : 'grid grid-cols-1 gap-6'
            }
          >
            {properties.map((prop) => (
              <PropertyCard key={prop.id} property={prop} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-12 flex items-center justify-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="p-2.5 rounded-full border border-border bg-white text-charcoal disabled:opacity-30 hover:bg-[#F5F5F5] transition-colors"
              aria-label="Previous page"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            {[...Array(totalPages)].map((_, i) => (
              <button
                key={i}
                onClick={() => setPage(i + 1)}
                className={`w-9 h-9 rounded-full text-xs font-semibold transition-all ${
                  page === i + 1
                    ? 'bg-primary text-white shadow-sm'
                    : 'bg-white border border-border text-charcoal hover:bg-[#F5F5F5]'
                }`}
              >
                {i + 1}
              </button>
            ))}
            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="p-2.5 rounded-full border border-border bg-white text-charcoal disabled:opacity-30 hover:bg-[#F5F5F5] transition-colors"
              aria-label="Next page"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default function CommercialPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background-alt py-20 text-center"><div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" /></div>}>
      <CommercialContent />
    </Suspense>
  )
}
