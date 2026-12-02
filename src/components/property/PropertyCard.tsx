'use client'

import React from 'react'
import Link from 'next/link'
import { Heart, Bed, Bath, Maximize2, MapPin } from 'lucide-react'
import { useWishlist } from '@/context/WishlistContext'
import { optimizeImageUrl } from '@/lib/image'

export interface PropertyCardProps {
  property: {
    id: string
    slug: string
    title: string
    priceDisplay?: string | null
    price: number
    purpose: string
    propertyType: string
    city: string
    locality: string
    bedrooms: number
    bathrooms: number
    carpetArea: number
    isFeatured?: boolean
    isVerified?: boolean
    isLuxury?: boolean
    isCommercial?: boolean
    images?: Array<{ url: string }>
  }
}

export function PropertyCard({ property }: PropertyCardProps) {
  const { isWishlisted, toggleWishlist } = useWishlist()
  const wishlisted = isWishlisted(property.id)

  const rawImageUrl =
    property.images && property.images.length > 0
      ? property.images[0].url
      : 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=640&q=75&fm=webp'
  const imageUrl = optimizeImageUrl(rawImageUrl, 640, 75)

  return (
    <div className="group bg-white rounded-2xl border border-border overflow-hidden hover-lift flex flex-col h-full">
      {/* Image Container with rounded inner/top corners */}
      <div className="relative aspect-[16/10] overflow-hidden bg-[#F7F7F7]">
        <img
          src={imageUrl}
          alt={property.title}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Minimal Black & White Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 z-10">
          {property.isFeatured && (
            <span className="px-2.5 py-1 bg-primary text-white text-[10px] font-bold uppercase tracking-wider rounded-md shadow-sm">
              Featured
            </span>
          )}
          {property.isVerified && (
            <span className="px-2.5 py-1 bg-white/95 text-charcoal text-[10px] font-bold uppercase tracking-wider rounded-md shadow-sm border border-border">
              Verified
            </span>
          )}
        </div>

        {/* Minimal Wishlist Button */}
        <button
          onClick={(e) => {
            e.preventDefault()
            toggleWishlist(property.id)
          }}
          className={`absolute top-3 right-3 p-2 rounded-full transition-all duration-150 z-10 shadow-sm ${
            wishlisted
              ? 'bg-primary text-white scale-105'
              : 'bg-white/90 text-charcoal hover:bg-white hover:text-black'
          }`}
          title={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
          aria-label="Wishlist property"
        >
          <Heart className={`w-3.5 h-3.5 ${wishlisted ? 'fill-current' : 'stroke-[2]'}`} />
        </button>

        {/* Purpose Tag */}
        <div className="absolute bottom-3 left-3 z-10">
          <span className="px-2.5 py-0.5 bg-black/60 backdrop-blur-md text-white text-[10px] font-semibold uppercase tracking-wider rounded">
            For {property.purpose}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Price */}
          <div className="flex items-baseline justify-between mb-1">
            <span className="text-lg sm:text-xl font-extrabold text-primary font-sans tracking-tight">
              {property.priceDisplay || `₹${property.price.toLocaleString('en-IN')}`}
            </span>
            {property.purpose === 'rent' && (
              <span className="text-[11px] text-muted font-medium">/ month</span>
            )}
          </div>

          {/* Title */}
          <Link href={`/property/${property.slug}`}>
            <h3 className="text-sm sm:text-[15px] font-bold text-charcoal line-clamp-1 hover:text-muted transition-colors">
              {property.title}
            </h3>
          </Link>

          {/* Location */}
          <div className="flex items-center gap-1.5 text-xs text-muted mt-1.5">
            <MapPin className="w-3.5 h-3.5 text-muted flex-shrink-0" />
            <span className="line-clamp-1">
              {property.locality}, {property.city}
            </span>
          </div>
        </div>

        {/* Specifications specs */}
        <div className="mt-4 pt-3.5 border-t border-border">
          <div className="grid grid-cols-3 gap-2 text-xs text-charcoal font-medium">
            {!property.isCommercial ? (
              <>
                <div className="flex items-center gap-1.5" title="Bedrooms">
                  <Bed className="w-3.5 h-3.5 text-muted stroke-[1.75]" />
                  <span>{property.bedrooms} Beds</span>
                </div>
                <div className="flex items-center gap-1.5" title="Bathrooms">
                  <Bath className="w-3.5 h-3.5 text-muted stroke-[1.75]" />
                  <span>{property.bathrooms} Baths</span>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-1.5 col-span-2">
                <span className="text-[11px] text-muted">Grade-A Commercial</span>
              </div>
            )}
            <div className="flex items-center gap-1 justify-end" title="Carpet Area">
              <Maximize2 className="w-3 h-3 text-muted stroke-[1.75]" />
              <span className="text-[11px]">{property.carpetArea} sq.ft</span>
            </div>
          </div>

          {/* View Details Button */}
          <Link
            href={`/property/${property.slug}`}
            className="mt-4 w-full block text-center py-2.5 px-4 bg-[#F7F7F7] hover:bg-primary hover:text-white text-charcoal text-xs font-semibold rounded-xl transition-all duration-150 border border-border"
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  )
}
