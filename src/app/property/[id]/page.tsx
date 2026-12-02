'use client'

import React, { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import { useWishlist } from '@/context/WishlistContext'
import { PropertyCard } from '@/components/property/PropertyCard'
import { PropertyAutoBot } from '@/components/property/PropertyAutoBot'
import { ShareButton } from '@/components/common/ShareButton'
import {
  Heart,
  Share2,
  MapPin,
  Bed,
  Bath,
  Maximize2,
  Calendar,
  Building,
  ShieldCheck,
  CheckCircle2,
  Phone,
  MessageCircle,
  X,
  Check,
  ChevronRight,
} from 'lucide-react'

export default function PropertyDetailsPage() {
  const params = useParams()
  const router = useRouter()
  const propertyId = params.id as string

  const { user, openAuthModal } = useAuth()
  const { isWishlisted, toggleWishlist } = useWishlist()

  const [property, setProperty] = useState<any>(null)
  const [similar, setSimilar] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)

  // Visit Scheduling Modal / Form State
  const [showVisitModal, setShowVisitModal] = useState(false)
  const [visitDate, setVisitDate] = useState('')
  const [visitTime, setVisitTime] = useState('11:00 AM - 12:30 PM')
  const [visitNote, setVisitNote] = useState('')
  const [visitSubmitting, setVisitSubmitting] = useState(false)
  const [visitSuccess, setVisitSuccess] = useState(false)

  // Contact Enquiry Modal / Form State
  const [showEnquiryModal, setShowEnquiryModal] = useState(false)
  const [enquiryMessage, setEnquiryMessage] = useState('')
  const [enquirySubmitting, setEnquirySubmitting] = useState(false)
  const [enquirySuccess, setEnquirySuccess] = useState(false)

  // Reveal Private Owner Details State
  const [ownerDetailsRevealed, setOwnerDetailsRevealed] = useState(false)

  useEffect(() => {
    const fetchProperty = async () => {
      setLoading(true)
      try {
        const res = await fetch(`/api/properties/${propertyId}`)
        const data = await res.json()
        if (res.ok && data.property) {
          setProperty(data.property)
          setSimilar(data.similar || [])
        }
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    fetchProperty()
  }, [propertyId])

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="h-6 w-1/4 rounded skeleton mb-6" />
        <div className="h-[440px] rounded-3xl skeleton mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <div className="h-6 w-full rounded skeleton" />
            <div className="h-32 w-full rounded skeleton" />
          </div>
          <div className="h-72 rounded-2xl skeleton" />
        </div>
      </div>
    )
  }

  if (!property) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <h2 className="text-xl font-bold text-charcoal">Property Not Found</h2>
        <p className="text-xs text-muted mt-2 mb-6">
          The property you are looking for does not exist or may have been unlisted.
        </p>
        <Link
          href="/buy"
          className="px-6 py-2.5 bg-primary text-white text-xs font-semibold rounded-full"
        >
          Back to Properties
        </Link>
      </div>
    )
  }

  const wishlisted = isWishlisted(property.id)
  const images = property.images && property.images.length > 0
    ? property.images
    : [{ url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80' }]

  const handleContactOwnerClick = () => {
    if (!user) {
      openAuthModal('Please log in with mobile OTP to view verified owner contact details', () => {
        setOwnerDetailsRevealed(true)
      })
    } else {
      setOwnerDetailsRevealed(true)
    }
  }

  const handleScheduleVisitClick = () => {
    if (!user) {
      openAuthModal('Please log in with mobile OTP to schedule a private walkthrough', () => {
        setShowVisitModal(true)
      })
    } else {
      setShowVisitModal(true)
    }
  }

  const handleEnquiryClick = () => {
    if (!user) {
      openAuthModal('Please log in with mobile OTP to send an enquiry', () => {
        setShowEnquiryModal(true)
      })
    } else {
      setShowEnquiryModal(true)
    }
  }

  const submitAppointment = async (e: React.FormEvent) => {
    e.preventDefault()
    setVisitSubmitting(true)
    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propertyId: property.id,
          clientName: user?.fullName || 'Client',
          clientPhone: user?.phone || '',
          clientEmail: user?.email || '',
          date: visitDate,
          timeSlot: visitTime,
          note: visitNote,
        }),
      })
      if (res.ok) {
        setVisitSuccess(true)
        setTimeout(() => {
          setShowVisitModal(false)
          setVisitSuccess(false)
        }, 2200)
      }
    } catch (e) {
      console.error(e)
    } finally {
      setVisitSubmitting(false)
    }
  }

  const submitEnquiry = async (e: React.FormEvent) => {
    e.preventDefault()
    setEnquirySubmitting(true)
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propertyId: property.id,
          name: user?.fullName || 'Client',
          phone: user?.phone || '',
          email: user?.email || '',
          subject: `Enquiry about ${property.title}`,
          message: enquiryMessage || 'I am interested in this property. Please share further details.',
        }),
      })
      if (res.ok) {
        setEnquirySuccess(true)
        setTimeout(() => {
          setShowEnquiryModal(false)
          setEnquirySuccess(false)
        }, 2200)
      }
    } catch (e) {
      console.error(e)
    } finally {
      setEnquirySubmitting(false)
    }
  }

  return (
    <div className="bg-background-alt min-h-screen py-6 sm:py-10 pb-28 lg:pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-xs text-muted font-medium">
            <Link href="/" className="hover:text-primary">Home</Link>
            <span>/</span>
            <Link
              href={`/${property.purpose === 'sale' ? 'buy' : property.purpose === 'rent' ? 'rent' : 'commercial'}`}
              className="hover:text-primary capitalize"
            >
              {property.purpose}
            </Link>
            <span>/</span>
            <span className="text-primary font-semibold line-clamp-1">{property.title}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => toggleWishlist(property.id)}
              className={`p-2.5 rounded-full border border-border transition-all flex items-center gap-1.5 text-xs font-semibold ${
                wishlisted
                  ? 'bg-primary text-white border-primary'
                  : 'bg-white text-charcoal hover:bg-[#F5F5F5]'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${wishlisted ? 'fill-current' : ''}`} />
              <span className="hidden sm:inline">{wishlisted ? 'Saved' : 'Save'}</span>
            </button>
            <button
              onClick={() => {
                navigator.clipboard?.writeText(window.location.href)
                alert('Property link copied to clipboard!')
              }}
              className="p-2.5 rounded-full border border-border bg-white text-charcoal hover:bg-[#F5F5F5] text-xs font-semibold flex items-center gap-1.5"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Share</span>
            </button>
          </div>
        </div>

        {/* Gallery Section */}
        <div className="bg-white rounded-3xl border border-border p-3 sm:p-4 mb-8 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-3">
            {/* Main Featured Photo */}
            <div
              className="lg:col-span-3 aspect-[16/10] sm:aspect-[16/9] rounded-2xl overflow-hidden relative cursor-pointer group bg-black"
              onClick={() => setLightboxOpen(true)}
            >
              <img
                src={images[activeImageIndex]?.url}
                alt={property.title}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none" />

              <div className="absolute bottom-4 left-4 flex items-center gap-2">
                <span className="px-3 py-1 bg-white/95 backdrop-blur-md text-charcoal text-xs font-bold uppercase rounded-md shadow-sm">
                  {activeImageIndex + 1} of {images.length} Photos
                </span>
                <span className="hidden sm:inline-block px-3 py-1 bg-black/80 text-white text-xs font-medium rounded-md">
                  Click to Expand
                </span>
              </div>
            </div>

            {/* Thumbnail Strip */}
            <div className="flex lg:flex-col gap-2.5 overflow-x-auto lg:overflow-y-auto max-h-[480px]">
              {images.map((img: any, idx: number) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`relative aspect-[16/10] flex-shrink-0 w-24 sm:w-28 lg:w-full rounded-xl overflow-hidden border-2 transition-all ${
                    activeImageIndex === idx
                      ? 'border-primary ring-2 ring-black/10 scale-[0.98]'
                      : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main Content & Sticky Contact Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Left Column: Details & Amenities */}
          <div className="lg:col-span-2 space-y-8">
            {/* Title & Price Header Card */}
            <div className="bg-white rounded-3xl border border-border p-6 sm:p-8 shadow-sm">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="px-2.5 py-1 bg-[#F5F5F5] text-charcoal text-[11px] font-bold uppercase rounded-md">
                  For {property.purpose}
                </span>
                <span className="px-2.5 py-1 bg-primary text-white text-[11px] font-bold uppercase rounded-md">
                  {property.propertyType}
                </span>
                {property.isLuxury && (
                  <span className="px-2.5 py-1 bg-[#F5F5F5] text-charcoal text-[11px] font-bold uppercase rounded-md border border-border">
                    Trophy Collection
                  </span>
                )}
                {property.isVerified && (
                  <span className="px-2.5 py-1 bg-[#F5F5F5] text-charcoal text-[11px] font-bold uppercase rounded-md flex items-center gap-1 border border-border">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Verified
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold font-sans text-primary">
                {property.title}
              </h1>

              <div className="flex items-center gap-2 text-xs sm:text-sm text-muted mt-2">
                <MapPin className="w-4 h-4 text-muted flex-shrink-0" />
                <span>{property.fullAddress}</span>
              </div>

              {/* Price display */}
              <div className="mt-6 pt-6 border-t border-border flex items-baseline justify-between">
                <div>
                  <span className="text-[11px] text-muted block uppercase font-bold tracking-wider">
                    Offered At
                  </span>
                  <span className="text-2xl sm:text-3xl font-extrabold text-primary font-sans">
                    {property.priceDisplay || `₹${property.price.toLocaleString('en-IN')}`}
                  </span>
                  {property.purpose === 'rent' && (
                    <span className="text-xs text-muted font-medium ml-2">/ month</span>
                  )}
                </div>

                {property.securityDeposit && (
                  <div className="text-right">
                    <span className="text-[11px] text-muted block uppercase font-bold tracking-wider">
                      Deposit
                    </span>
                    <span className="text-sm sm:text-base font-bold text-charcoal">
                      ₹{property.securityDeposit.toLocaleString('en-IN')}
                    </span>
                  </div>
                )}
              </div>

              {/* Key Specs Row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mt-6 pt-6 border-t border-border text-center">
                <div className="p-3 bg-[#F9F9F9] rounded-2xl border border-border/80">
                  <Bed className="w-4 h-4 text-primary mx-auto mb-1 stroke-[1.75]" />
                  <span className="text-[11px] text-muted block">Bedrooms</span>
                  <span className="text-xs sm:text-sm font-bold text-charcoal">
                    {property.bedrooms > 0 ? `${property.bedrooms} BHK` : 'N/A'}
                  </span>
                </div>
                <div className="p-3 bg-[#F9F9F9] rounded-2xl border border-border/80">
                  <Bath className="w-4 h-4 text-primary mx-auto mb-1 stroke-[1.75]" />
                  <span className="text-[11px] text-muted block">Bathrooms</span>
                  <span className="text-xs sm:text-sm font-bold text-charcoal">{property.bathrooms} Baths</span>
                </div>
                <div className="p-3 bg-[#F9F9F9] rounded-2xl border border-border/80">
                  <Maximize2 className="w-4 h-4 text-primary mx-auto mb-1 stroke-[1.75]" />
                  <span className="text-[11px] text-muted block">Carpet Area</span>
                  <span className="text-xs sm:text-sm font-bold text-charcoal">{property.carpetArea} sq.ft</span>
                </div>
                <div className="p-3 bg-[#F9F9F9] rounded-2xl border border-border/80">
                  <Building className="w-4 h-4 text-primary mx-auto mb-1 stroke-[1.75]" />
                  <span className="text-[11px] text-muted block">Floor Level</span>
                  <span className="text-xs sm:text-sm font-bold text-charcoal">
                    {property.floorNumber} of {property.totalFloors}
                  </span>
                </div>
              </div>
            </div>

            {/* Overview & Description Card */}
            <div className="bg-white rounded-3xl border border-border p-6 sm:p-8 shadow-sm">
              <h2 className="text-lg font-bold text-primary mb-3 font-sans">
                Property Overview
              </h2>
              <div className="text-xs sm:text-sm text-charcoal leading-relaxed whitespace-pre-line font-light">
                {property.description}
              </div>
            </div>

            {/* Specifications Card */}
            <div className="bg-white rounded-3xl border border-border p-6 sm:p-8 shadow-sm">
              <h2 className="text-lg font-bold text-primary mb-4 font-sans">
                Detailed Specifications
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="flex justify-between py-2 border-b border-border">
                  <span className="text-muted">Property Type</span>
                  <span className="font-semibold text-charcoal">{property.propertyType}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-border">
                  <span className="text-muted">Furnishing</span>
                  <span className="font-semibold text-charcoal">{property.furnishing}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-border">
                  <span className="text-muted">Possession Status</span>
                  <span className="font-semibold text-charcoal">{property.possessionStatus}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-border">
                  <span className="text-muted">Property Age</span>
                  <span className="font-semibold text-charcoal">{property.propertyAge}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-border">
                  <span className="text-muted">Balconies</span>
                  <span className="font-semibold text-charcoal">{property.balconies}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-border">
                  <span className="text-muted">Built-Up Area</span>
                  <span className="font-semibold text-charcoal">
                    {property.builtUpArea ? `${property.builtUpArea} sq.ft` : 'On Request'}
                  </span>
                </div>
              </div>
            </div>

            {/* Amenities Card */}
            <div className="bg-white rounded-3xl border border-border p-6 sm:p-8 shadow-sm">
              <h2 className="text-lg font-bold text-primary mb-5 font-sans">
                Amenities & Facilities
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {property.amenities && property.amenities.length > 0 ? (
                  property.amenities.map((item: any, i: number) => (
                    <div key={i} className="flex items-center gap-2.5 p-3 rounded-xl bg-[#F9F9F9] border border-border">
                      <Check className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                      <span className="text-xs font-medium text-charcoal line-clamp-1">
                        {item.amenity?.name || item.name}
                      </span>
                    </div>
                  ))
                ) : (
                  [
                    'Infinity Swimming Pool',
                    'High-Speed Private Elevators',
                    '24/7 Concierge & Security',
                    'Covered Parking Bays',
                    'Italian Marble Flooring',
                    '100% Power Backup',
                  ].map((name, i) => (
                    <div key={i} className="flex items-center gap-2.5 p-3 rounded-xl bg-[#F9F9F9] border border-border">
                      <Check className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                      <span className="text-xs font-medium text-charcoal line-clamp-1">{name}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Sticky Contact Card on Desktop */}
          <div className="sticky top-24 space-y-6">
            <div className="bg-white rounded-3xl border border-border p-6 shadow-card space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <div>
                  <span className="text-[10px] font-bold text-muted uppercase tracking-wider block">
                    Direct Concierge
                  </span>
                  <h3 className="text-base font-bold text-primary">Inquire on This Residence</h3>
                </div>
                <div className="flex items-center gap-2">
                  <ShareButton
                    title={`${property.title}${property.priceDisplay ? ` — ${property.priceDisplay}` : ''} | Hevan Property`}
                    text={`${property.bedrooms} BHK ${property.propertyType} in ${property.locality}, ${property.city}`}
                  />
                  <ShieldCheck className="w-5 h-5 text-charcoal" />
                </div>
              </div>

              {/* Agent Box */}
              <div className="flex items-center gap-3 p-3 bg-[#F9F9F9] rounded-2xl border border-border">
                <img
                  src={property.agent?.avatar || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80'}
                  alt={property.agent?.name || 'Advisor'}
                  className="w-11 h-11 rounded-full object-cover"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-charcoal truncate">
                    {property.agent?.name || 'Rohan Deshmukh'}
                  </h4>
                  <p className="text-[11px] text-muted truncate">
                    {property.agent?.specialization || 'Luxury Estate Advisor'}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2.5 pt-1">
                <button
                  onClick={handleScheduleVisitClick}
                  className="w-full py-3 px-4 bg-primary hover:bg-[#303030] text-white font-semibold text-xs rounded-full transition-all flex items-center justify-center gap-2 shadow-sm"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Schedule Private Visit</span>
                </button>

                <button
                  onClick={handleEnquiryClick}
                  className="w-full py-2.5 px-4 bg-white hover:bg-[#F9F9F9] text-charcoal border border-border font-semibold text-xs rounded-full transition-all flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Send Direct Enquiry</span>
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <a
                    href="tel:+919820012345"
                    className="py-2.5 px-3 bg-[#F9F9F9] hover:bg-[#F0F0F0] text-charcoal border border-border font-semibold text-xs rounded-full transition-all flex items-center justify-center gap-1.5"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Call</span>
                  </a>
                  <a
                    href={`https://wa.me/919820012345?text=Hello%2C+I+am+interested+in+${encodeURIComponent(property.title)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="py-2.5 px-3 bg-[#F9F9F9] hover:bg-[#F0F0F0] text-charcoal border border-border font-semibold text-xs rounded-full transition-all flex items-center justify-center gap-1.5"
                  >
                    <span>WhatsApp</span>
                  </a>
                </div>

                {/* Contact Owner Action */}
                <div className="pt-2">
                  <button
                    onClick={handleContactOwnerClick}
                    className="w-full py-2.5 px-4 bg-white hover:bg-[#F9F9F9] text-charcoal border border-border font-semibold text-xs rounded-full transition-all flex items-center justify-center gap-2"
                  >
                    <span>{ownerDetailsRevealed ? 'Owner Contact Unlocked' : 'Contact Owner Directly'}</span>
                  </button>

                  {ownerDetailsRevealed && (
                    <div className="mt-3 p-4 bg-[#F9F9F9] border border-border rounded-2xl animate-fadeIn text-xs space-y-1">
                      <p className="font-bold text-primary">Direct Owner Contact:</p>
                      <p className="text-charcoal"><span className="text-muted">Owner:</span> {property.ownerName || 'Aditya Singhania'}</p>
                      <p className="text-charcoal"><span className="text-muted">Mobile:</span> +91 98201 99887</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Property Buying Assistant Auto-Bot */}
            <PropertyAutoBot propertyId={property.id} propertyTitle={property.title} />
          </div>
        </div>

        {/* Similar Properties */}
        {similar.length > 0 && (
          <div className="mt-16 sm:mt-20">
            <div className="flex items-center justify-between mb-6">
              <div>
                <span className="text-[11px] font-bold text-muted uppercase tracking-widest block mb-0.5">
                  Recommendations
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold font-sans text-primary">
                  Similar Properties You May Like
                </h2>
              </div>
              <Link
                href={`/${property.purpose === 'sale' ? 'buy' : property.purpose === 'rent' ? 'rent' : 'commercial'}`}
                className="text-xs font-semibold text-primary hover:text-muted transition-colors flex items-center gap-1"
              >
                <span>View More</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {similar.map((simProp) => (
                <PropertyCard key={simProp.id} property={simProp} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Mobile Sticky Bottom Bar (Accessible without covering content) */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-border p-3.5 shadow-2xl flex items-center justify-between gap-3 safe-padding">
        <div>
          <span className="text-[10px] text-muted block uppercase font-semibold">Price</span>
          <span className="text-base font-extrabold text-primary font-sans leading-none">
            {property.priceDisplay || `₹${property.price.toLocaleString('en-IN')}`}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleScheduleVisitClick}
            className="px-4 py-2.5 bg-primary text-white text-xs font-semibold rounded-full shadow-sm"
          >
            Schedule Visit
          </button>
          <a
            href="tel:+919820012345"
            className="p-2.5 bg-[#F5F5F5] border border-border text-charcoal rounded-full"
            aria-label="Call concierge"
          >
            <Phone className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* Lightbox Dialog */}
      {lightboxOpen && (
        <div className="fixed inset-0 z-50 bg-black/95 flex flex-col justify-between p-4 sm:p-6 animate-fadeIn">
          <div className="flex items-center justify-between text-white">
            <span className="text-xs sm:text-sm font-semibold">
              {property.title} ({activeImageIndex + 1}/{images.length})
            </span>
            <button
              onClick={() => setLightboxOpen(false)}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="relative flex-1 flex items-center justify-center py-4">
            <img
              src={images[activeImageIndex]?.url}
              alt=""
              className="max-h-[80vh] max-w-full object-contain rounded-xl shadow-2xl"
            />
          </div>

          <div className="flex justify-center gap-2 overflow-x-auto py-2">
            {images.map((img: any, i: number) => (
              <button
                key={i}
                onClick={() => setActiveImageIndex(i)}
                className={`w-16 h-12 rounded-lg overflow-hidden border-2 flex-shrink-0 ${
                  activeImageIndex === i ? 'border-white' : 'border-transparent opacity-40'
                }`}
              >
                <img src={img.url} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Schedule Visit Modal */}
      {showVisitModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-border relative">
            <button
              onClick={() => setShowVisitModal(false)}
              className="absolute top-4 right-4 p-2 text-muted hover:text-charcoal rounded-full"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-4">
              <span className="text-[10px] font-bold text-muted uppercase tracking-wider">
                Private Inspection
              </span>
              <h3 className="text-lg font-bold font-sans text-primary mt-0.5">
                Schedule a Private Visit
              </h3>
              <p className="text-xs text-muted mt-1 line-clamp-1">{property.title}</p>
            </div>

            {visitSuccess ? (
              <div className="py-8 text-center space-y-2">
                <CheckCircle2 className="w-12 h-12 text-primary mx-auto" />
                <h4 className="text-base font-bold text-charcoal">Visit Request Confirmed</h4>
                <p className="text-xs text-muted">
                  Our private advisor will contact you to coordinate access.
                </p>
              </div>
            ) : (
              <form onSubmit={submitAppointment} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold text-charcoal uppercase mb-1">
                    Select Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={visitDate}
                    onChange={(e) => setVisitDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-border rounded-xl text-xs font-semibold text-charcoal focus:outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-charcoal uppercase mb-1">
                    Preferred Time Slot *
                  </label>
                  <select
                    value={visitTime}
                    onChange={(e) => setVisitTime(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-border rounded-xl text-xs font-semibold text-charcoal focus:outline-none focus:border-primary"
                  >
                    <option value="10:00 AM - 11:30 AM">Morning (10:00 AM - 11:30 AM)</option>
                    <option value="11:30 AM - 01:00 PM">Noon (11:30 AM - 01:00 PM)</option>
                    <option value="02:30 PM - 04:00 PM">Afternoon (02:30 PM - 04:00 PM)</option>
                    <option value="04:30 PM - 06:00 PM">Evening Sunset (04:30 PM - 06:00 PM)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-charcoal uppercase mb-1">
                    Special Requests
                  </label>
                  <textarea
                    rows={3}
                    value={visitNote}
                    onChange={(e) => setVisitNote(e.target.value)}
                    placeholder="e.g. Parking requirements or specific unit view discussion"
                    className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-border rounded-xl text-xs text-charcoal focus:outline-none focus:border-primary"
                  />
                </div>

                <button
                  type="submit"
                  disabled={visitSubmitting || !visitDate}
                  className="w-full py-3.5 px-4 bg-primary hover:bg-[#303030] disabled:opacity-50 text-white font-semibold text-xs rounded-full transition-all"
                >
                  {visitSubmitting ? 'Confirming...' : 'Confirm Visit Booking'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Direct Enquiry Modal */}
      {showEnquiryModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-border relative">
            <button
              onClick={() => setShowEnquiryModal(false)}
              className="absolute top-4 right-4 p-2 text-muted hover:text-charcoal rounded-full"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-4">
              <span className="text-[10px] font-bold text-muted uppercase tracking-wider">
                Direct Inquiry
              </span>
              <h3 className="text-lg font-bold font-sans text-primary mt-0.5">
                Inquire on {property.title}
              </h3>
            </div>

            {enquirySuccess ? (
              <div className="py-8 text-center space-y-2">
                <CheckCircle2 className="w-12 h-12 text-primary mx-auto" />
                <h4 className="text-base font-bold text-charcoal">Enquiry Sent</h4>
                <p className="text-xs text-muted">
                  Our relationship manager will contact you shortly.
                </p>
              </div>
            ) : (
              <form onSubmit={submitEnquiry} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold text-charcoal uppercase mb-1">
                    Your Message *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={enquiryMessage}
                    onChange={(e) => setEnquiryMessage(e.target.value)}
                    placeholder="Hello, I am interested in scheduling a discussion regarding floor plans and payment milestones."
                    className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-border rounded-xl text-xs text-charcoal focus:outline-none focus:border-primary"
                  />
                </div>

                <div className="p-3 bg-[#F9F9F9] rounded-xl text-xs text-muted">
                  Sending as: <span className="font-semibold text-charcoal">{user?.fullName || 'Client'} ({user?.phone})</span>
                </div>

                <button
                  type="submit"
                  disabled={enquirySubmitting}
                  className="w-full py-3.5 px-4 bg-primary hover:bg-[#303030] disabled:opacity-50 text-white font-semibold text-xs rounded-full transition-all"
                >
                  {enquirySubmitting ? 'Sending...' : 'Dispatch Enquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
