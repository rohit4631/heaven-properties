'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { AgentLayout } from '@/components/agent/AgentLayout'
import {
  Building,
  Upload,
  PlusCircle,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Check,
} from 'lucide-react'

export default function AgentAddPropertyPage() {
  const router = useRouter()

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
  const [carpetArea, setCarpetArea] = useState('2000')
  const [builtUpArea, setBuiltUpArea] = useState('')
  const [furnishing, setFurnishing] = useState('Semi-Furnished')
  const [propertyAge, setPropertyAge] = useState('0-1 years')
  const [floorNumber, setFloorNumber] = useState('14')
  const [totalFloors, setTotalFloors] = useState('28')
  const [isLuxury, setIsLuxury] = useState(true)
  const [isCommercial, setIsCommercial] = useState(false)
  const [imageUrls, setImageUrls] = useState<string[]>([
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80'
  ])
  const [customImageUrl, setCustomImageUrl] = useState('')

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submittedProperty, setSubmittedProperty] = useState<any>(null)

  const addImageUrl = () => {
    if (customImageUrl.trim() && !imageUrls.includes(customImageUrl.trim())) {
      setImageUrls([...imageUrls, customImageUrl.trim()])
      setCustomImageUrl('')
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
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
      }

      const res = await fetch('/api/agent/properties', {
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
      <AgentLayout>
        <div className="max-w-2xl mx-auto py-12 text-center animate-fadeIn">
          <div className="bg-white rounded-3xl border border-[#EAEAEA] p-8 sm:p-12 shadow-sm space-y-4">
            <div className="w-16 h-16 rounded-full bg-[#111111] text-white mx-auto flex items-center justify-center">
              <Check className="w-8 h-8" strokeWidth={2.5} />
            </div>

            <span className="px-3.5 py-1 bg-[#F7F7F7] border border-[#EAEAEA] text-[#111111] text-[11px] font-semibold uppercase tracking-wider rounded-full inline-block">
              Status: Pending Admin Approval
            </span>

            <h2 className="text-2xl font-extrabold text-[#111111]">
              Property Submitted Successfully!
            </h2>

            <p className="text-sm text-[#777777] leading-relaxed">
              <strong>"{submittedProperty.title}"</strong> has been recorded in the database and queued for Admin verification. Once reviewed, it will go live on the public portal.
            </p>

            <div className="p-4 bg-[#F7F7F7] rounded-xl border border-[#EAEAEA] text-xs text-left text-[#777777] space-y-1">
              <p><strong className="text-[#111111]">Location:</strong> {submittedProperty.locality}, {submittedProperty.city}</p>
              <p><strong className="text-[#111111]">Price:</strong> {submittedProperty.priceDisplay}</p>
              <p><strong className="text-[#111111]">Assigned Agent:</strong> You (Author)</p>
            </div>

            <div className="flex items-center justify-center gap-3 pt-3">
              <Link
                href="/agent/properties"
                className="px-6 py-2.5 bg-[#111111] hover:bg-[#303030] text-white text-xs font-semibold uppercase rounded-full shadow-sm"
              >
                Go to My Listings
              </Link>
              <button
                onClick={() => {
                  setSubmittedProperty(null)
                  setTitle('')
                  setLocality('')
                  setPrice('')
                }}
                className="px-6 py-2.5 bg-white border border-[#EAEAEA] text-[#111111] text-xs font-semibold uppercase rounded-full"
              >
                Submit Another Listing
              </button>
            </div>
          </div>
        </div>
      </AgentLayout>
    )
  }

  return (
    <AgentLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/agent/properties"
            className="inline-flex items-center gap-1.5 text-xs text-[#777777] hover:text-[#111111] font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to My Listings</span>
          </Link>
          <span className="text-[11px] font-bold text-[#777777] uppercase tracking-wider">
            Agent Authoring Console
          </span>
        </div>

        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111111] tracking-tight">
            Add New Property Listing
          </h1>
          <p className="text-xs text-[#777777] mt-1">
            Fill in architectural specifications, location, pricing, and high-resolution imagery. Submissions enter Pending Approval status for Admin verification.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-[#EAEAEA] p-6 sm:p-8 shadow-sm space-y-8">
          {error && (
            <div className="p-3.5 bg-[#F7F7F7] border border-red-200 text-red-600 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Section 1: Intent & Type */}
          <div>
            <h3 className="text-xs font-bold text-[#111111] uppercase tracking-wider mb-3">
              1. Classification & Purpose
            </h3>

            <div className="grid grid-cols-3 gap-2.5 mb-4">
              {[
                { id: 'sale', label: 'For Sale' },
                { id: 'rent', label: 'For Rent' },
                { id: 'lease', label: 'Commercial Lease' },
              ].map((p) => (
                <button
                  type="button"
                  key={p.id}
                  onClick={() => {
                    setPurpose(p.id as any)
                    if (p.id === 'lease') setIsCommercial(true)
                  }}
                  className={`p-3 rounded-xl border text-xs font-semibold uppercase tracking-wider transition-all ${
                    purpose === p.id
                      ? 'bg-[#111111] text-white border-[#111111]'
                      : 'bg-[#F7F7F7] text-[#171717] border-[#EAEAEA] hover:border-[#111111]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#111111] uppercase mb-1.5">Property Type *</label>
                <select
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs font-medium text-[#111111]"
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
                <label className="block text-xs font-semibold text-[#111111] uppercase mb-1.5">Collection Category</label>
                <div className="flex items-center gap-4 pt-2">
                  <label className="flex items-center gap-2 text-xs font-medium text-[#111111] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isLuxury}
                      onChange={(e) => setIsLuxury(e.target.checked)}
                      className="rounded accent-[#111111]"
                    />
                    <span>Mark as Trophy Luxury</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs font-medium text-[#111111] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isCommercial}
                      onChange={(e) => setIsCommercial(e.target.checked)}
                      className="rounded accent-[#111111]"
                    />
                    <span>Commercial Property</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Details & Location */}
          <div className="pt-6 border-t border-[#EAEAEA] space-y-4">
            <h3 className="text-xs font-bold text-[#111111] uppercase tracking-wider">
              2. Title & Prime Location
            </h3>

            <div>
              <label className="block text-xs font-semibold text-[#111111] uppercase mb-1.5">Property Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Signature Sea-Facing Penthouse, Worli"
                className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs font-medium text-[#111111]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#111111] uppercase mb-1.5">City *</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs font-medium text-[#111111]"
                >
                  <option value="Mumbai">Mumbai</option>
                  <option value="Bengaluru">Bengaluru</option>
                  <option value="Hyderabad">Hyderabad</option>
                  <option value="Gurgaon">Gurgaon</option>
                  <option value="Pune">Pune</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#111111] uppercase mb-1.5">Locality / Micro-Market *</label>
                <input
                  type="text"
                  required
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                  placeholder="e.g. Worli Sea Face / Bandra West"
                  className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs font-medium text-[#111111]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111] uppercase mb-1.5">Full Building Address</label>
              <input
                type="text"
                value={fullAddress}
                onChange={(e) => setFullAddress(e.target.value)}
                placeholder="e.g. Tower B, High-Life Towers, Worli, Mumbai"
                className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs text-[#111111]"
              />
            </div>
          </div>

          {/* Section 3: Pricing & Architectural Specs */}
          <div className="pt-6 border-t border-[#EAEAEA] space-y-4">
            <h3 className="text-xs font-bold text-[#111111] uppercase tracking-wider">
              3. Pricing & Architectural Specifications
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#111111] uppercase mb-1.5">Expected Price (₹ INR) *</label>
                <input
                  type="number"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="185000000"
                  className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs font-bold text-[#111111]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#111111] uppercase mb-1.5">Carpet Area (sq. ft) *</label>
                <input
                  type="number"
                  required
                  value={carpetArea}
                  onChange={(e) => setCarpetArea(e.target.value)}
                  placeholder="2000"
                  className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs font-medium text-[#111111]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#111111] uppercase mb-1.5">Built-Up Area (sq. ft)</label>
                <input
                  type="number"
                  value={builtUpArea}
                  onChange={(e) => setBuiltUpArea(e.target.value)}
                  placeholder="2600"
                  className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs font-medium text-[#111111]"
                />
              </div>
            </div>

            {!isCommercial && (
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#111111] uppercase mb-1.5">Bedrooms</label>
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
                  <label className="block text-xs font-semibold text-[#111111] uppercase mb-1.5">Bathrooms</label>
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
                  <label className="block text-xs font-semibold text-[#111111] uppercase mb-1.5">Balconies</label>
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

            <div>
              <label className="block text-xs font-semibold text-[#111111] uppercase mb-1.5">Property Description</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Key finishes, sea view orientation, terrace details, concierge privileges..."
                className="w-full px-3.5 py-2.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs text-[#111111]"
              />
            </div>
          </div>

          {/* Section 4: Imagery */}
          <div className="pt-6 border-t border-[#EAEAEA] space-y-4">
            <h3 className="text-xs font-bold text-[#111111] uppercase tracking-wider">
              4. Photographs
            </h3>

            <div className="flex gap-2">
              <input
                type="text"
                value={customImageUrl}
                onChange={(e) => setCustomImageUrl(e.target.value)}
                placeholder="Paste high-res image URL (Unsplash or CDN)..."
                className="flex-1 px-3.5 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl text-xs font-medium text-[#111111]"
              />
              <button
                type="button"
                onClick={addImageUrl}
                className="px-4 py-2 bg-[#111111] text-white text-xs font-semibold uppercase rounded-xl"
              >
                Add URL
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {imageUrls.map((url, i) => (
                <div key={i} className="relative aspect-[16/10] rounded-xl overflow-hidden border border-[#EAEAEA] bg-[#F7F7F7]">
                  <img src={url} alt="" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setImageUrls(imageUrls.filter((_, idx) => idx !== i))}
                    className="absolute top-1 right-1 px-2 py-0.5 bg-black/80 hover:bg-black text-white rounded text-[10px]"
                  >
                    Remove
                  </button>
                  {i === 0 && (
                    <span className="absolute bottom-1 left-1 px-2 py-0.5 bg-[#111111] text-white text-[9px] font-bold uppercase rounded">
                      Cover
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Action Footer */}
          <div className="pt-6 border-t border-[#EAEAEA] flex items-center justify-end gap-3">
            <Link
              href="/agent/properties"
              className="px-5 py-2.5 bg-white border border-[#EAEAEA] text-[#111111] text-xs font-semibold uppercase rounded-full"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="px-8 py-2.5 bg-[#111111] hover:bg-[#303030] text-white text-xs font-bold uppercase tracking-wider rounded-full shadow-sm"
            >
              {submitting ? 'Submitting Property...' : 'Submit for Admin Review'}
            </button>
          </div>
        </form>
      </div>
    </AgentLayout>
  )
}
