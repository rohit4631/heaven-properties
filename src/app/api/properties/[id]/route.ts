import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { getCurrentAdmin, getCurrentUser } from '@/lib/auth'

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params
    const property = await prisma.property.findFirst({
      where: {
        OR: [{ id }, { slug: id }],
      },
      include: {
        images: { orderBy: { order: 'asc' } },
        category: true,
        agent: true,
        amenities: {
          include: { amenity: true },
        },
        reviews: {
          include: { user: true },
          orderBy: { createdAt: 'desc' },
        },
      },
    })

    if (!property) {
      return NextResponse.json({ error: 'Property not found' }, { status: 404 })
    }

    // Increment views count asynchronously
    prisma.property
      .update({
        where: { id: property.id },
        data: { viewsCount: { increment: 1 } },
      })
      .catch(() => {})

    // Find similar properties in same city or purpose
    const similar = await prisma.property.findMany({
      where: {
        id: { not: property.id },
        status: 'approved',
        OR: [
          { city: property.city },
          { propertyType: property.propertyType },
          { purpose: property.purpose },
        ],
      },
      take: 3,
      include: {
        images: true,
        agent: true,
      },
    })

    return NextResponse.json({ property, similar })
  } catch (error: any) {
    console.error('Fetch property error:', error)
    return NextResponse.json({ error: 'Failed to fetch property' }, { status: 500 })
  }
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const admin = await getCurrentAdmin()
    const user = await getCurrentUser()

    if (!admin && !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = params
    const existing = await prisma.property.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'Property not found' }, { status: 404 })
    }

    // If regular user, check if they own it
    if (!admin && existing.ownerId !== user?.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const updated = await prisma.property.update({
      where: { id },
      data: {
        title: body.title !== undefined ? body.title : existing.title,
        price: body.price !== undefined ? parseFloat(body.price) : existing.price,
        priceDisplay: body.priceDisplay !== undefined ? body.priceDisplay : existing.priceDisplay,
        description: body.description !== undefined ? body.description : existing.description,
        status: admin && body.status !== undefined ? body.status : existing.status,
        isFeatured: admin && body.isFeatured !== undefined ? body.isFeatured : existing.isFeatured,
        isVerified: admin && body.isVerified !== undefined ? body.isVerified : existing.isVerified,
        isLuxury: admin && body.isLuxury !== undefined ? body.isLuxury : existing.isLuxury,
        bedrooms: body.bedrooms !== undefined ? parseInt(body.bedrooms) : existing.bedrooms,
        bathrooms: body.bathrooms !== undefined ? parseInt(body.bathrooms) : existing.bathrooms,
        carpetArea: body.carpetArea !== undefined ? parseFloat(body.carpetArea) : existing.carpetArea,
        furnishing: body.furnishing !== undefined ? body.furnishing : existing.furnishing,
      },
    })

    revalidatePath('/')
    return NextResponse.json({ success: true, property: updated })
  } catch (error: any) {
    console.error('Update property error:', error)
    return NextResponse.json({ error: 'Failed to update property' }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const admin = await getCurrentAdmin()
    const user = await getCurrentUser()

    if (!admin && !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = params
    const existing = await prisma.property.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'Property not found' }, { status: 404 })
    }

    if (!admin && existing.ownerId !== user?.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    await prisma.property.delete({ where: { id } })

    return NextResponse.json({ success: true, message: 'Property deleted' })
  } catch (error: any) {
    console.error('Delete property error:', error)
    return NextResponse.json({ error: 'Failed to delete property' }, { status: 500 })
  }
}
