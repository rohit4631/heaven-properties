import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentAgent } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  try {
    const session = await getCurrentAgent()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized agent session' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')

    const where: any = {
      agentId: session.id,
    }

    if (status && status !== 'all') {
      where.status = status
    }

    const properties = await prisma.property.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        images: { take: 3 },
        _count: {
          select: {
            enquiries: true,
            appointments: true,
            deals: true,
          }
        }
      }
    })

    return NextResponse.json({ properties })
  } catch (error: any) {
    console.error('Fetch agent properties error:', error)
    return NextResponse.json({ error: 'Failed to retrieve agent properties' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await getCurrentAgent()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized agent session' }, { status: 401 })
    }

    const body = await request.json()
    const {
      title,
      description,
      purpose,
      price,
      priceDisplay,
      propertyType,
      city,
      locality,
      fullAddress,
      bedrooms,
      bathrooms,
      balconies,
      carpetArea,
      builtUpArea,
      furnishing,
      propertyAge,
      floorNumber,
      totalFloors,
      imageUrls,
      isLuxury,
      isCommercial,
      ownerName,
      ownerPhone,
      ownerEmail,
    } = body

    if (!title || !price || !city || !locality) {
      return NextResponse.json({ error: 'Please fill in all mandatory fields.' }, { status: 400 })
    }

    const baseSlug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '')
    const slug = `${baseSlug}-${Date.now().toString().slice(-4)}`

    const numPrice = parseFloat(price)
    let displayPrice = priceDisplay
    if (!displayPrice) {
      if (numPrice >= 10000000) {
        displayPrice = `₹${(numPrice / 10000000).toFixed(2)} Cr`
      } else if (numPrice >= 100000) {
        displayPrice = `₹${(numPrice / 100000).toFixed(2)} Lac`
      } else {
        displayPrice = `₹${numPrice.toLocaleString('en-IN')}`
      }
    }

    // Property submitted by agent starts with "pending" approval status
    const property = await prisma.property.create({
      data: {
        title,
        slug,
        description: description || 'Prime luxury property listing submitted by agent.',
        purpose: purpose || 'sale',
        price: numPrice,
        priceDisplay: displayPrice,
        propertyType: propertyType || 'Apartment',
        city,
        locality,
        fullAddress: fullAddress || `${locality}, ${city}`,
        bedrooms: isCommercial ? 0 : (parseInt(bedrooms) || 2),
        bathrooms: parseInt(bathrooms) || 2,
        balconies: isCommercial ? 0 : (parseInt(balconies) || 1),
        carpetArea: parseFloat(carpetArea) || 1500,
        builtUpArea: builtUpArea ? parseFloat(builtUpArea) : null,
        furnishing: furnishing || 'Semi-Furnished',
        propertyAge: propertyAge || '0-1 years',
        floorNumber: parseInt(floorNumber) || 1,
        totalFloors: parseInt(totalFloors) || 10,
        isLuxury: !!isLuxury,
        isCommercial: !!isCommercial,
        status: 'pending', // Awaiting Admin Approval
        isVerified: false,
        agentId: session.id,
        ownerName: ownerName || session.name,
        ownerPhone: ownerPhone || session.phone,
        ownerEmail: ownerEmail || session.email,
        images: {
          create: (imageUrls && imageUrls.length > 0 ? imageUrls : [
            'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80'
          ]).map((url: string, index: number) => ({
            url,
            isFeatured: index === 0,
            order: index
          }))
        }
      }
    })

    // Assign property listing to agent
    await prisma.propertyAgentAssignment.create({
      data: {
        propertyId: property.id,
        agentId: session.id,
        assignedBy: 'Agent Self-Submission',
        role: 'Managing Agent'
      }
    }).catch(() => {})

    // Agent notification
    await prisma.agentNotification.create({
      data: {
        agentId: session.id,
        title: 'Listing Submitted for Approval',
        message: `"${title}" has been submitted and queued for Admin compliance review.`,
        type: 'property',
        link: '/agent/properties'
      }
    }).catch(() => {})

    // Activity log
    await prisma.agentActivityLog.create({
      data: {
        agentId: session.id,
        action: 'PROPERTY_SUBMITTED',
        details: `Submitted property listing "${title}" (${displayPrice}) for verification.`
      }
    }).catch(() => {})

    return NextResponse.json({ success: true, property })
  } catch (error: any) {
    console.error('Agent create property error:', error)
    return NextResponse.json({ error: 'Failed to submit property listing' }, { status: 500 })
  }
}
