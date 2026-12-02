'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import { useWishlist } from '@/context/WishlistContext'
import { PropertyCard } from '@/components/property/PropertyCard'
import { Heart, Layers, ArrowRight, ShieldCheck, Check } from 'lucide-react'

export default function WishlistPage() {
  const { user, openAuthModal } = useAuth()
  const { wishlistIds, toggleWishlist } = useWishlist()
  const [properties, setProperties] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [compareMode, setCompareMode] = useState(false)
  const [selectedForCompare, setSelectedForCompare] = useState<string[]>([])

  useEffect(() => {
    const fetchWishlistProperties = async () => {
      setLoading(true)
      try {
        if (wishlistIds.length === 0) {
          setProperties([])
          setLoading(false)
          return
        }

        const res = await fetch('/api/properties?limit=50')
        const data = await res.json()
        if (res.ok && data.properties) {
          const matched = data.properties.filter((p: any) => wishlistIds.includes(p.id))
          setProperties(matched)
        }
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }

    fetchWishlistProperties()
  }, [wishlistIds])

  const toggleCompare = (id: string) => {
    if (selectedForCompare.includes(id)) {
      setSelectedForCompare(selectedForCompare.filter((item) => item !== id))
    } else {
      if (selectedForCompare.length >= 3) {
        alert('You can compare up to 3 properties side-by-side.')
        return
      }
      setSelectedForCompare([...selectedForCompare, id])
    }
  }

  const comparedProperties = properties.filter((p) => selectedForCompare.includes(p.id))

  return (
    <div className="bg-background-alt min-h-screen py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Breadcrumb */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-muted mb-2 font-medium">
              <Link href="/" className="hover:text-primary">Home</Link>
              <span>/</span>
              <span className="text-primary font-semibold">Saved Properties</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold font-sans text-primary">
              Saved Wishlist ({wishlistIds.length})
            </h1>
            <p className="text-xs sm:text-sm text-muted mt-1 font-normal">
              Review, compare, and monitor status updates on your shortlisted residences.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {properties.length > 1 && (
              <button
                onClick={() => setCompareMode(!compareMode)}
                className={`px-4 py-2 rounded-full text-xs font-semibold tracking-wide transition-all border flex items-center gap-1.5 ${
                  compareMode
                    ? 'bg-primary text-white border-primary shadow-sm'
                    : 'bg-white text-charcoal border-border hover:bg-[#F5F5F5]'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{compareMode ? 'Exit Compare' : 'Compare (Side-by-Side)'}</span>
              </button>
            )}

            {!user && (
              <button
                onClick={() => openAuthModal('Log in to synchronize your saved properties permanently')}
                className="px-4 py-2 bg-primary hover:bg-[#303030] text-white text-xs font-semibold rounded-full transition-all shadow-sm"
              >
                Save Permanently
              </button>
            )}
          </div>
        </div>

        {/* Guest notice banner */}
        {!user && wishlistIds.length > 0 && (
          <div className="mb-8 p-4 bg-white border border-border rounded-2xl flex items-center justify-between gap-4 shadow-sm">
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-primary flex-shrink-0" />
              <p className="text-xs text-charcoal">
                Browsing as guest. Your wishlist is temporarily stored in this browser. Log in with mobile OTP to sync across all your devices.
              </p>
            </div>
            <button
              onClick={() => openAuthModal('Log in with mobile OTP to save your wishlist')}
              className="px-4 py-1.5 bg-primary hover:bg-[#303030] text-white text-xs font-semibold rounded-full flex-shrink-0"
            >
              Sync Now
            </button>
          </div>
        )}

        {/* Compare Side-by-Side Panel */}
        {compareMode && comparedProperties.length > 0 && (
          <div className="bg-white rounded-3xl border border-border p-5 sm:p-6 shadow-card mb-10 animate-fadeIn">
            <div className="flex items-center justify-between mb-5 pb-3 border-b border-border">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-primary font-sans">
                  Side-by-Side Comparison ({comparedProperties.length}/3)
                </h3>
                <p className="text-xs text-muted">Select up to 3 properties to compare.</p>
              </div>
              <button
                onClick={() => setSelectedForCompare([])}
                className="text-xs text-muted hover:text-black font-semibold"
              >
                Clear Selection
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {comparedProperties.map((p) => (
                <div key={p.id} className="border border-border rounded-2xl p-4 bg-[#F9F9F9] space-y-3">
                  <div className="aspect-[16/10] rounded-xl overflow-hidden">
                    <img src={p.images?.[0]?.url} alt="" className="w-full h-full object-cover" />
                  </div>
                  <h4 className="text-sm font-bold text-charcoal line-clamp-1">{p.title}</h4>
                  <p className="text-base font-extrabold text-primary">{p.priceDisplay}</p>
                  <div className="space-y-1.5 text-xs text-charcoal pt-2 border-t border-border">
                    <div className="flex justify-between"><span className="text-muted">Type:</span> <span className="font-semibold">{p.propertyType}</span></div>
                    <div className="flex justify-between"><span className="text-muted">Location:</span> <span className="font-semibold">{p.locality}, {p.city}</span></div>
                    <div className="flex justify-between"><span className="text-muted">Bedrooms:</span> <span className="font-semibold">{p.bedrooms} BHK</span></div>
                    <div className="flex justify-between"><span className="text-muted">Bathrooms:</span> <span className="font-semibold">{p.bathrooms}</span></div>
                    <div className="flex justify-between"><span className="text-muted">Carpet:</span> <span className="font-semibold">{p.carpetArea} sq.ft</span></div>
                    <div className="flex justify-between"><span className="text-muted">Furnishing:</span> <span className="font-semibold">{p.furnishing}</span></div>
                  </div>
                  <Link
                    href={`/property/${p.slug}`}
                    className="mt-3 block text-center py-2 bg-primary text-white text-xs font-semibold rounded-full hover:bg-[#303030]"
                  >
                    View Details
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Wishlist Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-2xl p-4 border border-border space-y-4">
                <div className="aspect-[16/10] rounded-xl skeleton" />
                <div className="h-5 w-3/4 rounded skeleton" />
                <div className="h-4 w-1/2 rounded skeleton" />
              </div>
            ))}
          </div>
        ) : properties.length === 0 ? (
          <div className="bg-white rounded-3xl p-16 border border-border text-center max-w-lg mx-auto shadow-sm">
            <Heart className="w-12 h-12 text-muted mx-auto mb-3 stroke-[1.5]" />
            <h3 className="text-lg font-bold text-charcoal">Your wishlist is empty</h3>
            <p className="text-xs text-muted mt-1.5 mb-6 leading-relaxed font-light">
              Explore our portfolio of verified luxury apartments, penthouses, and hillside estates to save your favorite residences.
            </p>
            <Link
              href="/buy"
              className="px-6 py-2.5 bg-primary hover:bg-[#303030] text-white text-xs font-semibold rounded-full shadow-sm transition-all inline-flex items-center gap-2"
            >
              <span>Explore Buy Properties</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map((prop) => (
              <div key={prop.id} className="relative group">
                {compareMode && (
                  <div className="absolute top-3 left-3 z-30">
                    <button
                      onClick={() => toggleCompare(prop.id)}
                      className={`px-3 py-1.5 rounded-md text-[11px] font-bold uppercase transition-all shadow-sm flex items-center gap-1.5 ${
                        selectedForCompare.includes(prop.id)
                          ? 'bg-primary text-white'
                          : 'bg-white text-charcoal border border-border hover:bg-[#F5F5F5]'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{selectedForCompare.includes(prop.id) ? 'Selected' : 'Select'}</span>
                    </button>
                  </div>
                )}
                <PropertyCard property={prop} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
