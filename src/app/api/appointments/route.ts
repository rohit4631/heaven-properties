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
      where.userId = user.id
    }
    if (status) {
      where.status = status
    }

    const appointments = await prisma.appointment.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        property: {
          select: { id: true, title: true, slug: true, city: true, fullAddress: true, priceDisplay: true, images: true },
        },
        agent: true,
      },
    })

    return NextResponse.json({ appointments })
  } catch (error: any) {
    console.error('Fetch appointments error:', error)
    return NextResponse.json({ error: 'Failed to fetch appointments' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser()
    const body = await request.json()
    const { propertyId, clientName, clientPhone, clientEmail, date, timeSlot, note } = body

    if (!propertyId || !clientName || !clientPhone || !date || !timeSlot) {
      return NextResponse.json(
        { error: 'Property, name, phone, date, and time slot are required' },
        { status: 400 }
      )
    }

    const prop = await prisma.property.findUnique({
      where: { id: propertyId },
      select: { id: true, title: true, agentId: true },
    })

    if (!prop) {
      return NextResponse.json({ error: 'Property not found' }, { status: 404 })
    }

    const appointment = await prisma.appointment.create({
      data: {
        propertyId,
        userId: user?.id || null,
        agentId: prop.agentId,
        clientName,
        clientPhone,
        clientEmail: clientEmail || user?.email || null,
        date,
        timeSlot,
        note: note || '',
        status: 'Pending',
      },
      include: { property: true },
    })

    if (user) {
      await prisma.notification.create({
        data: {
          userId: user.id,
          title: 'Private Visit Requested',
          message: `Your visit request for ${prop.title} on ${date} at ${timeSlot} has been scheduled.`,
          type: 'appointment',
          link: '/dashboard',
        },
      })
    }

    return NextResponse.json({
      success: true,
      appointment,
      message: 'Private property visit booked! Our advisor will confirm within 2 business hours.',
    })
  } catch (error: any) {
    console.error('Create appointment error:', error)
    return NextResponse.json({ error: 'Failed to book appointment' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await getCurrentAdmin()
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized admin action' }, { status: 401 })
    }

    const { id, status, date, timeSlot } = await request.json()
    if (!id || !status) {
      return NextResponse.json({ error: 'Appointment ID and status are required' }, { status: 400 })
    }

    const updated = await prisma.appointment.update({
      where: { id },
      data: {
        status, // 'Pending', 'Confirmed', 'Completed', 'Cancelled', 'Rescheduled'
        date: date !== undefined ? date : undefined,
        timeSlot: timeSlot !== undefined ? timeSlot : undefined,
      },
      include: { property: true },
    })

    if (updated.userId) {
      await prisma.notification.create({
        data: {
          userId: updated.userId,
          title: `Visit Status: ${status}`,
          message: `Your visit for ${updated.property.title} is now ${status}. Date: ${updated.date} (${updated.timeSlot})`,
          type: 'appointment',
          link: '/dashboard',
        },
      })
    }

    return NextResponse.json({ success: true, appointment: updated })
  } catch (error: any) {
    console.error('Update appointment error:', error)
    return NextResponse.json({ error: 'Failed to update appointment' }, { status: 500 })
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
      return NextResponse.json({ error: 'Appointment ID is required' }, { status: 400 })
    }

    await prisma.appointment.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Delete appointment error:', error)
    return NextResponse.json({ error: 'Failed to delete appointment' }, { status: 500 })
  }
}
