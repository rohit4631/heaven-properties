'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import {
  Building,
  Upload,
  PlusCircle,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  MapPin,
  ShieldCheck,
  Image as ImageIcon,
  DollarSign,
  Info,
  Check,
} from 'lucide-react'

const availableAmenities = [
  'Infinity Swimming Pool',
  'State-of-the-Art Fitness Center',
  'Private Balcony with Sea View',
  'Italian Marble Flooring',
  'Home Automation & Smart Access',
  '24/7 Multi-Tier Concierge & Security',
  'EV Fast Charging Stations',
  'High-Speed Private Elevators',
  'Designer Landscaped Gardens',
  'Clubhouse & Banquet Hall',
  'Covered Podium Parking',
  '100% DG Power Backup',
]

export default function ListPropertyPage() {
  const router = useRouter()
  const { user, openAuthModal } = useAuth()

  const [purpose, setPurpose] = useState<'sale' | 'rent' | 'lease'>('sale')
  const [propertyType, setPropertyType] = useState('Apartment')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [city, setCity] = useState('Mumbai')
  const [locality, setLocality] = useState('')
  const [fullAddress, setFullAddress] = useState('')
  const [bedrooms, setBedrooms] = useState('3')
  const [bathrooms, setBathrooms] = useState('3')
  const [balconies, setBalconies] = useState('2')
  const [carpetArea, setCarpetArea] = useState('1800')
  const [builtUpArea, setBuiltUpArea] = useState('')
  const [furnishing, setFurnishing] = useState('Semi-Furnished')
  const [propertyAge, setPropertyAge] = useState('0-1 years')
  const [floorNumber, setFloorNumber] = useState('12')
  const [totalFloors, setTotalFloors] = useState('25')
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([
    '24/7 Multi-Tier Concierge & Security',
    'Covered Podium Parking',
    '100% DG Power Backup',
  ])
  const [imageUrls, setImageUrls] = useState<string[]>([
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
  ])
  const [customImageUrl, setCustomImageUrl] = useState('')
  const [uploadingImage, setUploadingImage] = useState(false)
  const [isLuxury, setIsLuxury] = useState(false)
  const [isCommercial, setIsCommercial] = useState(false)

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submittedProperty, setSubmittedProperty] = useState<any>(null)

  const toggleAmenity = (name: string) => {
    if (selectedAmenities.includes(name)) {
      setSelectedAmenities(selectedAmenities.filter((a) => a !== name))
    } else {
      setSelectedAmenities([...selectedAmenities, name])
    }
  }

  const addImageUrl = () => {
    if (customImageUrl.trim() && !imageUrls.includes(customImageUrl.trim())) {
      setImageUrls([...imageUrls, customImageUrl.trim()])
      setCustomImageUrl('')
    }
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingImage(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })
      const data = await res.json()
      if (res.ok && data.url) {
        setImageUrls([...imageUrls, data.url])
      }
    } catch (e) {
      console.error(e)
    } finally {
      setUploadingImage(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    // Check authentication requirement first
    if (!user) {
      openAuthModal('Please log in with mobile OTP to submit your property listing', () => {
        // Will continue after login
      })
      return
    }

    setSubmitting(true)

    try {
      if (!title || !price || !city || !locality) {
        throw new Error('Please fill in all mandatory fields.')
      }

      const numPrice = parseFloat(price)
      let priceDisplay = `₹${numPrice.toLocaleString('en-IN')}`
      if (numPrice >= 10000000) {
        priceDisplay = `₹${(numPrice / 10000000).toFixed(2)} Cr`
      } else if (numPrice >= 100000) {
        priceDisplay = `₹${(numPrice / 100000).toFixed(2)} Lac`
      }

      const payload = {
        title,
        description,
        purpose,
        price: numPrice,
        priceDisplay,
        propertyType,
        city,
        locality,
        fullAddress: fullAddress || `${locality}, ${city}`,
        bedrooms: isCommercial ? 0 : parseInt(bedrooms),
        bathrooms: parseInt(bathrooms),
        balconies: isCommercial ? 0 : parseInt(balconies),
        carpetArea: parseFloat(carpetArea),
        builtUpArea: builtUpArea ? parseFloat(builtUpArea) : null,
        furnishing,
        propertyAge,
        floorNumber: parseInt(floorNumber),
        totalFloors: parseInt(totalFloors),
        imageUrls,
        isLuxury,
        isCommercial,
        ownerName: user.fullName || 'Property Owner',
        ownerPhone: user.phone,
      }

      const res = await fetch('/api/properties', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit property')
      }

      setSubmittedProperty(data.property)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (submittedProperty) {
    return (
      <div className="bg-[#F7F7F7] min-h-screen py-16">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <div className="bg-white rounded-3xl border border-[#EAEAEA] p-8 sm:p-12 shadow-sm space-y-5 animate-fadeIn">
            <div className="w-16 h-16 rounded-full bg-[#111111] text-white mx-auto flex items-center justify-center">
              <Check className="w-8 h-8" strokeWidth={2.5} />
            </div>

            <span className="px-3.5 py-1 bg-[#F7F7F7] border border-[#EAEAEA] text-[#111111] text-[11px] font-semibold uppercase tracking-wider rounded-full inline-block">
              Listing Status: Pending Approval
            </span>

            <h2 className="text-2xl sm:text-3xl font-extrabold font-sans text-[#111111] tracking-tight">
              Property Submitted Successfully!
            </h2>

            <p className="text-sm text-[#777777] leading-relaxed max-w-lg mx-auto">
              Your property <strong>"{submittedProperty.title}"</strong> has been queued for review. Our team will verify ownership documents and specifications within 24 hours before publishing.
            </p>

            <div className="p-5 bg-[#F7F7F7] rounded-2xl border border-[#EAEAEA] text-xs text-[#777777] text-left space-y-2 my-6">
              <p><strong className="text-[#111111]">Listing Reference:</strong> {submittedProperty.id}</p>
              <p><strong className="text-[#111111]">Location:</strong> {submittedProperty.locality}, {submittedProperty.city}</p>
              <p><strong className="text-[#111111]">Offered Price:</strong> {submittedProperty.priceDisplay}</p>
            </div>

            <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
              <Link
                href="/dashboard"
                className="px-6 py-3 bg-[#111111] hover:bg-[#303030] text-white text-xs font-semibold uppercase tracking-wider rounded-full transition-all shadow-sm"
              >
                Go to My Dashboard
              </Link>
              <button
                onClick={() => {
                  setSubmittedProperty(null)
                  setTitle('')
                  setLocality('')
                  setPrice('')
                }}
                className="px-6 py-3 bg-white hover:bg-[#F7F7F7] text-[#111111] border border-[#EAEAEA] text-xs font-semibold uppercase rounded-full transition-all"
              >
                Submit Another Property
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-[#F7F7F7] min-h-screen py-10 sm:py-14">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Breadcrumb & Title */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="flex items-center justify-center gap-2 text-xs text-[#777777] mb-3">
            <Link href="/" className="hover:text-[#111111] transition-colors">Home</Link>
            <span>/</span>
            <span className="text-[#111111] font-semibold">List Property</span>
          </div>
          <span className="text-[11px] font-bold text-[#777777] uppercase tracking-widest block mb-2">
            Direct Owner & Agent Portal
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold font-sans text-[#111111] tracking-tight">
            List Your Property on Hevan
          </h1>
          <p className="text-sm text-[#777777] mt-3 leading-relaxed">
            Reach qualified high-net-worth buyers and corporate tenants with verified listings and dedicated relationship managers.
          </p>
        </div>

        {/* Notice for Guest */}
        {!user && (
          <div className="mb-8 p-4 sm:p-5 bg-[#111111] text-white rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-white flex-shrink-0" />
              <p className="text-xs text-white/80">
                You will be asked to authenticate via Mobile OTP upon submitting to prevent unverified duplicate listings.
              </p>
            </div>
            <button
              onClick={() => openAuthModal('Log in to list your property')}
              className="px-4 py-2 bg-white hover:bg-neutral-200 text-[#111111] text-xs font-semibold uppercase rounded-full flex-shrink-0 transition-colors"
            >
              Sign In First
            </button>
          </div>
        )}

        {/* Form Container */}
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-[#EAEAEA] p-6 sm:p-10 shadow-sm space-y-8">
          {error && (
            <div className="p-4 bg-[#F7F7F7] border border-red-200 rounded-xl text-xs text-red-600 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Section 1: Listing Intent & Type */}
          <div>
            <h3 className="text-sm font-bold text-[#111111] uppercase tracking-wider mb-4 flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-[#111111] text-white text-xs flex items-center justify-center font-bold">1</span>
              Listing Purpose & Classification
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
              {[
                { id: 'sale', label: 'For Sale / Outright' },
                { id: 'rent', label: 'For Rent / Lease' },
                { id: 'lease', label: 'Commercial Lease' },
              ].map((p) => (
                <button
                  type="button"
                  key={p.id}
                  onClick={() => {
                    setPurpose(p.id as any)
                    if (p.id === 'lease') setIsCommercial(true)
                  }}
                  className={`p-3.5 rounded-xl border text-xs font-semibold uppercase tracking-wider transition-all ${
                    purpose === p.id
                      ? 'bg-[#111111] text-white border-[#111111] shadow-sm'
                      : 'bg-[#F7F7F7] text-[#171717] border-[#EAEAEA] hover:border-[#111111]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#111111] uppercase mb-1.5">
                  Property Type *
                </label>
                <select
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs font-medium text-[#111111] focus:outline-none focus:border-[#111111] focus:bg-white transition-all"
                >
                  <option value="Apartment">Apartment</option>
                  <option value="Villa">Villa / Bungalow</option>
                  <option value="Penthouse">Sky Penthouse</option>
                  <option value="Office">Commercial Grade-A Office</option>
                  <option value="Shop">Retail High-Street Showroom</option>
                  <option value="Plot">Commercial Land / Plot</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#111111] uppercase mb-1.5">
                  Portfolio Category
                </label>
                <div className="flex items-center gap-4 pt-2">
                  <label className="flex items-center gap-2 text-xs font-medium text-[#111111] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isLuxury}
                      onChange={(e) => setIsLuxury(e.target.checked)}
                      className="rounded accent-[#111111]"
                    />
                    <span>Mark as Luxury Residence</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs font-medium text-[#111111] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isCommercial}
                      onChange={(e) => setIsCommercial(e.target.checked)}
                      className="rounded accent-[#111111]"
                    />
                    <span>Commercial Asset</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Property Identity & Location */}
          <div className="pt-6 border-t border-[#EAEAEA]">
            <h3 className="text-sm font-bold text-[#111111] uppercase tracking-wider mb-4 flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-[#111111] text-white text-xs flex items-center justify-center font-bold">2</span>
              Property Title & Location
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#111111] uppercase mb-1.5">
                  Property Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Sea-Facing Sky Villa with Private Deck"
                  className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs font-medium text-[#111111] focus:outline-none focus:border-[#111111] focus:bg-white transition-all"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#111111] uppercase mb-1.5">
                    City *
                  </label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs font-medium text-[#111111] focus:outline-none focus:border-[#111111] focus:bg-white transition-all"
                  >
                    <option value="Mumbai">Mumbai</option>
                    <option value="Bengaluru">Bengaluru</option>
                    <option value="Hyderabad">Hyderabad</option>
                    <option value="Gurgaon">Gurgaon</option>
                    <option value="Pune">Pune</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#111111] uppercase mb-1.5">
                    Locality / Micro-Market *
                  </label>
                  <input
                    type="text"
                    required
                    value={locality}
                    onChange={(e) => setLocality(e.target.value)}
                    placeholder="e.g. Worli Sea Face / Bandra West"
                    className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs font-medium text-[#111111] focus:outline-none focus:border-[#111111] focus:bg-white transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#111111] uppercase mb-1.5">
                  Full Building / Street Address
                </label>
                <input
                  type="text"
                  value={fullAddress}
                  onChange={(e) => setFullAddress(e.target.value)}
                  placeholder="e.g. Flat 3201, Tower B, Horizon Heights, Worli, Mumbai"
                  className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs text-[#111111] focus:outline-none focus:border-[#111111] focus:bg-white transition-all"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Pricing & Floor Metrics */}
          <div className="pt-6 border-t border-[#EAEAEA]">
            <h3 className="text-sm font-bold text-[#111111] uppercase tracking-wider mb-4 flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-[#111111] text-white text-xs flex items-center justify-center font-bold">3</span>
              Pricing & Architectural Specifications
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#111111] uppercase mb-1.5">
                  Expected Price (₹ in INR) *
                </label>
                <input
                  type="number"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="e.g. 185000000"
                  className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs font-bold text-[#111111] focus:outline-none focus:border-[#111111] focus:bg-white transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#111111] uppercase mb-1.5">
                  Carpet Area (sq. ft) *
                </label>
                <input
                  type="number"
                  required
                  value={carpetArea}
                  onChange={(e) => setCarpetArea(e.target.value)}
                  placeholder="1800"
                  className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs font-medium text-[#111111] focus:outline-none focus:border-[#111111] focus:bg-white transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#111111] uppercase mb-1.5">
                  Built-Up Area (sq. ft)
                </label>
                <input
                  type="number"
                  value={builtUpArea}
                  onChange={(e) => setBuiltUpArea(e.target.value)}
                  placeholder="2400"
                  className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs font-medium text-[#111111] focus:outline-none focus:border-[#111111] focus:bg-white transition-all"
                />
              </div>
            </div>

            {!isCommercial && (
              <div className="grid grid-cols-3 gap-4 mt-4">
                <div>
                  <label className="block text-xs font-semibold text-[#111111] uppercase mb-1.5">
                    Bedrooms
                  </label>
                  <select
                    value={bedrooms}
                    onChange={(e) => setBedrooms(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs font-medium text-[#111111]"
                  >
                    <option value="1">1 BHK</option>
                    <option value="2">2 BHK</option>
                    <option value="3">3 BHK</option>
                    <option value="4">4 BHK</option>
                    <option value="5">5+ BHK</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#111111] uppercase mb-1.5">
                    Bathrooms
                  </label>
                  <select
                    value={bathrooms}
                    onChange={(e) => setBathrooms(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs font-medium text-[#111111]"
                  >
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                    <option value="5">5+</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#111111] uppercase mb-1.5">
                    Balconies
                  </label>
                  <select
                    value={balconies}
                    onChange={(e) => setBalconies(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs font-medium text-[#111111]"
                  >
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4+</option>
                  </select>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
              <div>
                <label className="block text-xs font-semibold text-[#111111] uppercase mb-1.5">
                  Furnishing
                </label>
                <select
                  value={furnishing}
                  onChange={(e) => setFurnishing(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs font-medium text-[#111111]"
                >
                  <option value="Semi-Furnished">Semi-Furnished</option>
                  <option value="Fully-Furnished">Fully-Furnished</option>
                  <option value="Unfurnished">Unfurnished</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#111111] uppercase mb-1.5">
                  Floor Number
                </label>
                <input
                  type="number"
                  value={floorNumber}
                  onChange={(e) => setFloorNumber(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs font-medium text-[#111111]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#111111] uppercase mb-1.5">
                  Total Floors in Tower
                </label>
                <input
                  type="number"
                  value={totalFloors}
                  onChange={(e) => setTotalFloors(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs font-medium text-[#111111]"
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-xs font-semibold text-[#111111] uppercase mb-1.5">
                Property Description
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe key interior finishes, natural light, panoramic views, balconies, and building amenities..."
                className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs text-[#111111] focus:outline-none focus:border-[#111111] focus:bg-white transition-all"
              />
            </div>
          </div>

          {/* Section 4: Amenities Checklist */}
          <div className="pt-6 border-t border-[#EAEAEA]">
            <h3 className="text-sm font-bold text-[#111111] uppercase tracking-wider mb-4 flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-[#111111] text-white text-xs flex items-center justify-center font-bold">4</span>
              Amenities & Facilities
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
              {availableAmenities.map((amenity) => {
                const selected = selectedAmenities.includes(amenity)
                return (
                  <button
                    type="button"
                    key={amenity}
                    onClick={() => toggleAmenity(amenity)}
                    className={`p-3 rounded-xl border text-left text-xs transition-all flex items-center gap-2.5 ${
                      selected
                        ? 'bg-[#111111] text-white border-[#111111] font-semibold'
                        : 'bg-[#F7F7F7] text-[#171717] border-[#EAEAEA] hover:border-[#111111]'
                    }`}
                  >
                    <Check className={`w-3.5 h-3.5 flex-shrink-0 ${selected ? 'text-white' : 'text-[#777777]'}`} />
                    <span className="line-clamp-1">{amenity}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Section 5: Property Images */}
          <div className="pt-6 border-t border-[#EAEAEA]">
            <h3 className="text-sm font-bold text-[#111111] uppercase tracking-wider mb-4 flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-[#111111] text-white text-xs flex items-center justify-center font-bold">5</span>
              High-Resolution Photographs
            </h3>

            {/* Upload or Add Image URL */}
            <div className="flex flex-col sm:flex-row gap-2 mb-4">
              <input
                type="text"
                value={customImageUrl}
                onChange={(e) => setCustomImageUrl(e.target.value)}
                placeholder="Paste Image URL (Unsplash or hosted CDN)..."
                className="flex-1 px-3.5 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs text-[#111111] focus:outline-none focus:border-[#111111] focus:bg-white transition-all"
              />
              <button
                type="button"
                onClick={addImageUrl}
                className="px-4 py-2 bg-[#111111] hover:bg-[#303030] text-white text-xs font-semibold uppercase rounded-xl transition-colors"
              >
                Add URL
              </button>
              <label className="px-4 py-2 bg-[#111111] hover:bg-[#303030] text-white text-xs font-semibold uppercase rounded-xl cursor-pointer flex items-center justify-center gap-1.5 transition-colors">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingImage ? 'Uploading...' : 'Upload File'}</span>
                <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
              </label>
            </div>

            {/* Thumbnail Preview */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {imageUrls.map((url, i) => (
                <div key={i} className="relative aspect-[16/10] rounded-xl overflow-hidden border border-[#EAEAEA] group bg-[#F7F7F7]">
                  <img src={url} alt="" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setImageUrls(imageUrls.filter((_, idx) => idx !== i))}
                    className="absolute top-1.5 right-1.5 px-2 py-0.5 bg-black/80 hover:bg-black text-white rounded text-[10px] font-medium"
                  >
                    Remove
                  </button>
                  {i === 0 && (
                    <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 bg-[#111111] text-white text-[9px] font-bold uppercase rounded tracking-wider">
                      Cover
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Submit Action */}
          <div className="pt-6 border-t border-[#EAEAEA] flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-[#777777]">
              <Info className="w-4 h-4 text-[#111111] flex-shrink-0" />
              <span>Submissions hold 'Pending Approval' status until verification.</span>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto px-8 py-3.5 bg-[#111111] hover:bg-[#303030] disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider rounded-full transition-all shadow-sm flex items-center justify-center gap-2"
            >
              {submitting ? 'Submitting Property...' : 'Submit Property for Verification'}
              <PlusCircle className="w-4 h-4 text-white" />
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
