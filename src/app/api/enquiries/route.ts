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
      // Match by userId or phone so enquiries made before OTP login also appear
      where.OR = [{ userId: user.id }, { phone: user.phone }]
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
        agent: {
          select: { id: true, name: true, phone: true, email: true, avatar: true },
        },
        messages: {
          orderBy: { createdAt: 'asc' },
        },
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
    const { propertyId, name, phone, email, subject, message, botTranscript, source } = body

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

    const serializedBot =
      botTranscript && typeof botTranscript !== 'string'
        ? JSON.stringify(botTranscript)
        : botTranscript || null

    const messagesToCreate: Array<{ sender: string; message: string }> = []
    if (serializedBot) {
      try {
        const parsed = JSON.parse(serializedBot)
        if (Array.isArray(parsed) && parsed.length > 0) {
          const summaryText = parsed
            .map((item: { question?: string; answer?: string }) => `• ${item.question}: ${item.answer}`)
            .join('\n')
          messagesToCreate.push({
            sender: 'bot',
            message: `Auto-Bot Buying Preferences:\n${summaryText}`,
          })
        }
      } catch {
        // Ignore malformed transcript JSON
      }
    }
    messagesToCreate.push({
      sender: 'customer',
      message,
    })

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
        botTranscript: serializedBot,
        status: 'New',
        source: source || 'website',
        messages: {
          create: messagesToCreate,
        },
      },
      include: {
        property: {
          select: { id: true, title: true, slug: true, priceDisplay: true, city: true, images: true },
        },
        messages: {
          orderBy: { createdAt: 'asc' },
        },
      },
    })

    // If user is logged in, create a notification
    if (user) {
      await prisma.notification.create({
        data: {
          userId: user.id,
          title: 'Enquiry Received',
          message: `Your enquiry for ${enquiry.property?.title || 'Hevan Property'} has been received. Our luxury advisor will contact you shortly.`,
          type: 'enquiry',
          link: '/dashboard?tab=enquiries',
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
    const user = await getCurrentUser()

    if (!admin && !user) {
      return NextResponse.json({ error: 'Unauthorized action' }, { status: 401 })
    }

    const { id, status, reply, customerReply } = await request.json()
    if (!id) {
      return NextResponse.json({ error: 'Enquiry ID is required' }, { status: 400 })
    }

    const existing = await prisma.enquiry.findUnique({
      where: { id },
      include: { property: { select: { title: true } } },
    })

    if (!existing) {
      return NextResponse.json({ error: 'Enquiry not found' }, { status: 404 })
    }

    // Customer follow-up reply
    if (!admin && user) {
      const ownsEnquiry = existing.userId === user.id || existing.phone === user.phone
      if (!ownsEnquiry) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
      }
      if (!customerReply || !customerReply.trim()) {
        return NextResponse.json({ error: 'Reply message is required' }, { status: 400 })
      }

      await prisma.enquiryMessage.create({
        data: {
          enquiryId: id,
          sender: 'customer',
          message: customerReply.trim(),
        },
      })

      const updated = await prisma.enquiry.findUnique({
        where: { id },
        include: {
          property: { select: { id: true, title: true, slug: true, priceDisplay: true, city: true, images: true } },
          messages: { orderBy: { createdAt: 'asc' } },
        },
      })

      return NextResponse.json({ success: true, enquiry: updated })
    }

    // Admin update status and/or reply
    const updateData: any = {}
    if (status) {
      updateData.status = status
    }
    if (reply && reply.trim()) {
      updateData.adminReply = reply.trim()
      updateData.repliedAt = new Date()
      if (!status && existing.status === 'New') {
        updateData.status = 'Contacted'
      }
      await prisma.enquiryMessage.create({
        data: {
          enquiryId: id,
          sender: 'admin',
          message: reply.trim(),
        },
      })

      if (existing.userId) {
        await prisma.notification.create({
          data: {
            userId: existing.userId,
            title: 'Admin Replied to Your Enquiry',
            message: `Regarding ${existing.property?.title || existing.subject || 'your enquiry'}: "${reply.trim().slice(0, 100)}"`,
            type: 'enquiry',
            link: '/dashboard?tab=enquiries',
          },
        })
      }
    }

    const updated = await prisma.enquiry.update({
      where: { id },
      data: updateData,
      include: {
        property: { select: { id: true, title: true, slug: true, priceDisplay: true, city: true, images: true } },
        messages: { orderBy: { createdAt: 'asc' } },
      },
    })

    return NextResponse.json({ success: true, enquiry: updated })
  } catch (error: any) {
    console.error('Update enquiry error:', error)
    return NextResponse.json({ error: 'Failed to update enquiry' }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const admin = await getCurrentAdmin()
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized admin action' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    if (!id) {
      return NextResponse.json({ error: 'Enquiry ID is required' }, { status: 400 })
    }

    await prisma.enquiry.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Delete enquiry error:', error)
    return NextResponse.json({ error: 'Failed to delete enquiry' }, { status: 500 })
  }
}
