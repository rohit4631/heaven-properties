import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ wishlistIds: [], properties: [] })
    }

    const items = await prisma.wishlist.findMany({
      where: { userId: user.id },
      include: {
        property: {
          include: {
            images: true,
            category: true,
            agent: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({
      wishlistIds: items.map((i) => i.propertyId),
      properties: items.map((i) => i.property),
    })
  } catch (error: any) {
    console.error('Fetch wishlist error:', error)
    return NextResponse.json({ error: 'Failed to fetch wishlist' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Please log in to save wishlist' }, { status: 401 })
    }

    const body = await request.json()
    const { propertyId, syncGuestIds } = body

    // If syncing guest array
    if (syncGuestIds && Array.isArray(syncGuestIds)) {
      for (const id of syncGuestIds) {
        try {
          await prisma.wishlist.upsert({
            where: {
              userId_propertyId: {
                userId: user.id,
                propertyId: id,
              },
            },
            update: {},
            create: {
              userId: user.id,
              propertyId: id,
            },
          })
        } catch (e) {}
      }
    } else if (propertyId) {
      await prisma.wishlist.upsert({
        where: {
          userId_propertyId: {
            userId: user.id,
            propertyId,
          },
        },
        update: {},
        create: {
          userId: user.id,
          propertyId,
        },
      })
    }

    // Return updated list
    const items = await prisma.wishlist.findMany({
      where: { userId: user.id },
      select: { propertyId: true },
    })

    return NextResponse.json({
      success: true,
      wishlistIds: items.map((i) => i.propertyId),
    })
  } catch (error: any) {
    console.error('Save wishlist error:', error)
    return NextResponse.json({ error: 'Failed to save wishlist' }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { propertyId } = await request.json()
    if (!propertyId) {
      return NextResponse.json({ error: 'propertyId is required' }, { status: 400 })
    }

    await prisma.wishlist.deleteMany({
      where: {
        userId: user.id,
        propertyId,
      },
    })

    const items = await prisma.wishlist.findMany({
      where: { userId: user.id },
      select: { propertyId: true },
    })

    return NextResponse.json({
      success: true,
      wishlistIds: items.map((i) => i.propertyId),
    })
  } catch (error: any) {
    console.error('Delete wishlist error:', error)
    return NextResponse.json({ error: 'Failed to remove from wishlist' }, { status: 500 })
  }
}
