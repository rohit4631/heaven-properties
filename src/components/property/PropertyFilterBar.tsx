'use client'

import React, { useState } from 'react'
import { Search, SlidersHorizontal, Grid, List, RotateCcw, X } from 'lucide-react'

export interface FilterState {
  q: string
  type: string
  city: string
  minPrice: string
  maxPrice: string
  bedrooms: string
  furnishing: string
  sort: string
  isLuxury?: boolean
  isCommercial?: boolean
}

interface PropertyFilterBarProps {
  filters: FilterState
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>
  totalResults: number
  viewMode: 'grid' | 'list'
  setViewMode: (mode: 'grid' | 'list') => void
  onReset: () => void
  purpose: 'sale' | 'rent' | 'lease'
}

export function PropertyFilterBar({
  filters,
  setFilters,
  totalResults,
  viewMode,
  setViewMode,
  onReset,
  purpose,
}: PropertyFilterBarProps) {
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false)

  const handleChange = (key: keyof FilterState, value: any) => {
    setFilters((prev) => ({ ...prev, [key]: value }))
  }

  return (
    <>
      <div className="bg-white rounded-2xl border border-border p-4 sm:p-5 shadow-sm mb-8 space-y-4">
        {/* Desktop & Tablet Top row: search & primary filters */}
        <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {/* Search input */}
          <div className="lg:col-span-2 relative flex items-center">
            <Search className="absolute left-3.5 w-4 h-4 text-muted pointer-events-none stroke-[2]" />
            <input
              type="text"
              value={filters.q}
              onChange={(e) => handleChange('q', e.target.value)}
              placeholder="Search locality, project, or landmark..."
              className="w-full pl-10 pr-4 py-2.5 bg-[#F9F9F9] border border-border rounded-xl text-xs sm:text-sm font-medium text-charcoal focus:outline-none focus:border-primary placeholder-muted"
            />
          </div>

          {/* City */}
          <div className="hidden sm:block">
            <select
              value={filters.city}
              onChange={(e) => handleChange('city', e.target.value)}
              className="w-full px-3 py-2.5 bg-[#F9F9F9] border border-border rounded-xl text-xs sm:text-sm font-medium text-charcoal focus:outline-none focus:border-primary cursor-pointer"
            >
              <option value="All">All Cities</option>
              <option value="Mumbai">Mumbai</option>
              <option value="Bengaluru">Bengaluru</option>
              <option value="Hyderabad">Hyderabad</option>
              <option value="Gurgaon">Gurgaon</option>
              <option value="Pune">Pune</option>
            </select>
          </div>

          {/* Property Type */}
          <div className="hidden sm:block">
            <select
              value={filters.type}
              onChange={(e) => handleChange('type', e.target.value)}
              className="w-full px-3 py-2.5 bg-[#F9F9F9] border border-border rounded-xl text-xs sm:text-sm font-medium text-charcoal focus:outline-none focus:border-primary cursor-pointer"
            >
              <option value="All">All Types</option>
              <option value="Apartment">Apartment</option>
              <option value="Villa">Villa / Bungalow</option>
              <option value="Penthouse">Sky Penthouse</option>
              <option value="Office">Commercial Office</option>
              <option value="Shop">Retail Shop</option>
            </select>
          </div>

          {/* Bedrooms */}
          <div className="hidden lg:block">
            <select
              value={filters.bedrooms}
              onChange={(e) => handleChange('bedrooms', e.target.value)}
              className="w-full px-3 py-2.5 bg-[#F9F9F9] border border-border rounded-xl text-xs sm:text-sm font-medium text-charcoal focus:outline-none focus:border-primary cursor-pointer"
            >
              <option value="All">All Bedrooms</option>
              <option value="2">2 BHK</option>
              <option value="3">3 BHK</option>
              <option value="4">4+ BHK</option>
            </select>
          </div>

          {/* Mobile Filter Button */}
          <div className="sm:hidden flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="flex-1 py-2.5 px-4 bg-primary text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-2"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filters & Sort</span>
            </button>
            <button
              type="button"
              onClick={onReset}
              className="p-2.5 border border-border rounded-xl text-muted hover:text-charcoal"
              title="Reset"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Second row: Count, Sorting, View toggle & Reset */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border">
          {/* Results Counter */}
          <div className="text-xs font-semibold text-charcoal">
            Showing <span className="font-bold">{totalResults}</span> Properties
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Furnishing */}
            <select
              value={filters.furnishing}
              onChange={(e) => handleChange('furnishing', e.target.value)}
              className="hidden md:block px-3 py-1.5 bg-[#F9F9F9] border border-border rounded-lg text-xs font-medium text-charcoal cursor-pointer"
            >
              <option value="All">All Furnishing</option>
              <option value="Fully-Furnished">Fully Furnished</option>
              <option value="Semi-Furnished">Semi Furnished</option>
              <option value="Unfurnished">Unfurnished</option>
            </select>

            {/* Sort By */}
            <select
              value={filters.sort}
              onChange={(e) => handleChange('sort', e.target.value)}
              className="hidden sm:block px-3 py-1.5 bg-[#F9F9F9] border border-border rounded-lg text-xs font-medium text-charcoal cursor-pointer"
            >
              <option value="new">Newest First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="views">Most Popular</option>
            </select>

            {/* View Mode Toggle */}
            <div className="flex items-center border border-border rounded-lg overflow-hidden bg-[#F9F9F9]">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 transition-colors ${
                  viewMode === 'grid' ? 'bg-primary text-white' : 'text-muted hover:text-charcoal'
                }`}
                title="Grid View"
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`p-1.5 transition-colors ${
                  viewMode === 'list' ? 'bg-primary text-white' : 'text-muted hover:text-charcoal'
                }`}
                title="List View"
              >
                <List className="w-4 h-4" />
              </button>
            </div>

            {/* Reset Button */}
            <button
              type="button"
              onClick={onReset}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs text-muted hover:text-primary transition-colors font-medium"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm sm:hidden flex justify-end animate-fadeIn">
          <div className="w-full max-w-xs bg-white h-full p-6 flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-border">
                <h3 className="text-base font-bold text-charcoal">Filter Properties</h3>
                <button
                  onClick={() => setMobileFilterOpen(false)}
                  className="p-1.5 text-muted hover:text-charcoal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-5 space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-charcoal uppercase mb-1">City</label>
                  <select
                    value={filters.city}
                    onChange={(e) => handleChange('city', e.target.value)}
                    className="w-full px-3 py-2 bg-[#F9F9F9] border border-border rounded-xl text-charcoal"
                  >
                    <option value="All">All Cities</option>
                    <option value="Mumbai">Mumbai</option>
                    <option value="Bengaluru">Bengaluru</option>
                    <option value="Hyderabad">Hyderabad</option>
                    <option value="Gurgaon">Gurgaon</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-charcoal uppercase mb-1">Property Type</label>
                  <select
                    value={filters.type}
                    onChange={(e) => handleChange('type', e.target.value)}
                    className="w-full px-3 py-2 bg-[#F9F9F9] border border-border rounded-xl text-charcoal"
                  >
                    <option value="All">All Types</option>
                    <option value="Apartment">Apartment</option>
                    <option value="Villa">Villa</option>
                    <option value="Penthouse">Penthouse</option>
                    <option value="Office">Commercial Office</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-charcoal uppercase mb-1">Bedrooms</label>
                  <select
                    value={filters.bedrooms}
                    onChange={(e) => handleChange('bedrooms', e.target.value)}
                    className="w-full px-3 py-2 bg-[#F9F9F9] border border-border rounded-xl text-charcoal"
                  >
                    <option value="All">All Bedrooms</option>
                    <option value="2">2 BHK</option>
                    <option value="3">3 BHK</option>
                    <option value="4">4+ BHK</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-charcoal uppercase mb-1">Sort By</label>
                  <select
                    value={filters.sort}
                    onChange={(e) => handleChange('sort', e.target.value)}
                    className="w-full px-3 py-2 bg-[#F9F9F9] border border-border rounded-xl text-charcoal"
                  >
                    <option value="new">Newest First</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="views">Most Popular</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-border space-y-2">
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="w-full py-3 bg-primary text-white text-xs font-semibold rounded-full"
              >
                Apply Filters ({totalResults} results)
              </button>
              <button
                onClick={() => {
                  onReset()
                  setMobileFilterOpen(false)
                }}
                className="w-full py-2.5 text-xs text-muted hover:text-charcoal"
              >
                Reset All
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
