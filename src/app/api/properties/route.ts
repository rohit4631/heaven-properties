import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser, getCurrentAdmin } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const purpose = searchParams.get('purpose')
    const type = searchParams.get('type')
    const city = searchParams.get('city')
    const query = searchParams.get('q')
    const minPrice = searchParams.get('minPrice')
    const maxPrice = searchParams.get('maxPrice')
    const bedrooms = searchParams.get('bedrooms')
    const isLuxury = searchParams.get('isLuxury')
    const isCommercial = searchParams.get('isCommercial')
    const isFeatured = searchParams.get('isFeatured')
    const status = searchParams.get('status')
    const mine = searchParams.get('mine')
    const sort = searchParams.get('sort') || 'new'
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '12')

    const where: any = {}

    if (mine === 'true') {
      const user = await getCurrentUser()
      if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
      }
      where.ownerId = user.id
    } else if (status === 'all' || (searchParams.has('status') && status === '')) {
      const admin = await getCurrentAdmin()
      if (!admin) {
        where.status = 'approved'
      }
    } else if (status) {
      where.status = status
    } else {
      where.status = 'approved'
    }

    if (purpose) {
      where.purpose = purpose
    }

    if (type && type !== 'All') {
      where.propertyType = { contains: type }
    }

    if (city && city !== 'All') {
      where.city = { contains: city }
    }

    if (isLuxury === 'true') {
      where.isLuxury = true
    }

    if (isCommercial === 'true') {
      where.isCommercial = true
    }

    if (isFeatured === 'true') {
      where.isFeatured = true
    }

    if (bedrooms && bedrooms !== 'All') {
      const bCount = parseInt(bedrooms)
      if (!isNaN(bCount)) {
        where.bedrooms = bCount >= 4 ? { gte: 4 } : bCount
      }
    }

    if (minPrice || maxPrice) {
      where.price = {}
      if (minPrice) where.price.gte = parseFloat(minPrice)
      if (maxPrice) where.price.lte = parseFloat(maxPrice)
    }

    if (query) {
      where.OR = [
        { title: { contains: query } },
        { locality: { contains: query } },
        { city: { contains: query } },
        { fullAddress: { contains: query } },
        { description: { contains: query } },
      ]
    }

    let orderBy: any = { createdAt: 'desc' }
    if (sort === 'price-asc') orderBy = { price: 'asc' }
    if (sort === 'price-desc') orderBy = { price: 'desc' }
    if (sort === 'views') orderBy = { viewsCount: 'desc' }

    const [total, properties] = await Promise.all([
      prisma.property.count({ where }),
      prisma.property.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          images: { orderBy: { order: 'asc' } },
          category: true,
          agent: true,
          amenities: {
            include: { amenity: true },
          },
        },
      }),
    ])

    return NextResponse.json({
      properties,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error: any) {
    console.error('Fetch properties error:', error)
    return NextResponse.json({ error: 'Failed to fetch properties' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser()
    const admin = await getCurrentAdmin()

    if (!user && !admin) {
      return NextResponse.json({ error: 'Please log in to submit a property' }, { status: 401 })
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
      amenityIds,
      imageUrls,
      ownerName,
      ownerPhone,
      isCommercial,
      isLuxury,
    } = body

    if (!title || !purpose || !price || !city || !locality) {
      return NextResponse.json({ error: 'Missing required property information' }, { status: 400 })
    }

    // Generate unique slug
    const baseSlug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
    const uniqueSlug = `${baseSlug}-${Date.now().toString().slice(-6)}`

    // By default, admin submissions are approved; user submissions are pending approval
    const status = admin ? 'approved' : 'pending'

    const property = await prisma.property.create({
      data: {
        title,
        slug: uniqueSlug,
        description: description || 'Premium property listed on Hevan Property.',
        purpose,
        price: parseFloat(price),
        priceDisplay: priceDisplay || `₹${parseFloat(price).toLocaleString('en-IN')}`,
        propertyType: propertyType || 'Apartment',
        city,
        locality,
        fullAddress: fullAddress || `${locality}, ${city}`,
        bedrooms: parseInt(bedrooms) || 2,
        bathrooms: parseInt(bathrooms) || 2,
        balconies: parseInt(balconies) || 1,
        carpetArea: parseFloat(carpetArea) || 1200,
        builtUpArea: builtUpArea ? parseFloat(builtUpArea) : null,
        furnishing: furnishing || 'Semi-Furnished',
        propertyAge: propertyAge || '0-1 years',
        floorNumber: parseInt(floorNumber) || 1,
        totalFloors: parseInt(totalFloors) || 10,
        status,
        isCommercial: !!isCommercial,
        isLuxury: !!isLuxury,
        isVerified: !!admin,
        ownerId: user?.id || null,
        ownerName: ownerName || user?.fullName || 'Property Owner',
        ownerPhone: ownerPhone || user?.phone || '',
      },
    })

    // Add images
    if (imageUrls && Array.isArray(imageUrls) && imageUrls.length > 0) {
      for (let i = 0; i < imageUrls.length; i++) {
        await prisma.propertyImage.create({
          data: {
            propertyId: property.id,
            url: imageUrls[i],
            isFeatured: i === 0,
            order: i,
          },
        })
      }
    } else {
      // Default high quality placeholder
      await prisma.propertyImage.create({
        data: {
          propertyId: property.id,
          url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
          isFeatured: true,
          order: 0,
        },
      })
    }

    // Add amenities
    if (amenityIds && Array.isArray(amenityIds)) {
      for (const amenityId of amenityIds) {
        await prisma.propertyAmenity.create({
          data: {
            propertyId: property.id,
            amenityId,
          },
        })
      }
    }

    // Log activity
    await prisma.activityLog.create({
      data: {
        userId: user?.id,
        action: 'PROPERTY_SUBMITTED',
        details: `Property "${title}" submitted. Status: ${status}`,
      },
    })

    return NextResponse.json({
      success: true,
      property,
      message:
        status === 'approved'
          ? 'Property published successfully!'
          : 'Property submitted successfully! It is pending admin approval before appearing publicly.',
    })
  } catch (error: any) {
    console.error('Create property error:', error)
    return NextResponse.json({ error: error.message || 'Failed to create property' }, { status: 500 })
  }
}
