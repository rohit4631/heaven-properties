import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser, getCurrentAdmin } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  try {
    const admin = await getCurrentAdmin()
    const user = await getCurrentUser()

    if (!admin && !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')

    const where: any = {}
    if (!admin && user) {
      // Regular user sees only their enquiries
      where.userId = user.id
    }
    if (status) {
      where.status = status
    }

    const enquiries = await prisma.enquiry.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        property: {
          select: { id: true, title: true, slug: true, priceDisplay: true, city: true, images: true },
        },
        agent: true,
      },
    })

    return NextResponse.json({ enquiries })
  } catch (error: any) {
    console.error('Fetch enquiries error:', error)
    return NextResponse.json({ error: 'Failed to fetch enquiries' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser()
    const body = await request.json()
    const { propertyId, name, phone, email, subject, message } = body

    if (!name || !phone || !message) {
      return NextResponse.json({ error: 'Name, phone number, and message are required' }, { status: 400 })
    }

    // Find property and assigned agent if any
    let agentId: string | null = null
    if (propertyId) {
      const prop = await prisma.property.findUnique({
        where: { id: propertyId },
        select: { agentId: true },
      })
      agentId = prop?.agentId || null
    }

    const enquiry = await prisma.enquiry.create({
      data: {
        propertyId: propertyId || null,
        userId: user?.id || null,
        agentId,
        name,
        phone,
        email: email || user?.email || null,
        subject: subject || 'General Property Enquiry',
        message,
        status: 'New',
        source: 'website',
      },
      include: { property: true },
    })

    // If user is logged in, create a notification
    if (user) {
      await prisma.notification.create({
        data: {
          userId: user.id,
          title: 'Enquiry Received',
          message: `Your enquiry for ${enquiry.property?.title || 'Hevan Property'} has been received. Our luxury advisor will contact you shortly.`,
          type: 'enquiry',
          link: '/dashboard',
        },
      })
    }

    return NextResponse.json({
      success: true,
      enquiry,
      message: 'Your enquiry has been received! Our relationship manager will reach out shortly.',
    })
  } catch (error: any) {
    console.error('Create enquiry error:', error)
    return NextResponse.json({ error: 'Failed to submit enquiry' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await getCurrentAdmin()
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized admin action' }, { status: 401 })
    }

    const { id, status } = await request.json()
    if (!id || !status) {
      return NextResponse.json({ error: 'Enquiry ID and status are required' }, { status: 400 })
    }

    const updated = await prisma.enquiry.update({
      where: { id },
      data: { status },
    })

    return NextResponse.json({ success: true, enquiry: updated })
  } catch (error: any) {
    console.error('Update enquiry error:', error)
    return NextResponse.json({ error: 'Failed to update enquiry' }, { status: 500 })
  }
}
