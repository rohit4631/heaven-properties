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

    const appointments = await prisma.appointment.findMany({
      where,
      orderBy: { date: 'asc' },
      include: {
        property: {
          select: { id: true, title: true, locality: true, city: true, priceDisplay: true }
        }
      }
    })

    return NextResponse.json({ appointments })
  } catch (error: any) {
    console.error('Fetch agent appointments error:', error)
    return NextResponse.json({ error: 'Failed to retrieve appointments' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await getCurrentAgent()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized agent session' }, { status: 401 })
    }

    const body = await request.json()
    const { propertyId, clientName, clientPhone, clientEmail, date, timeSlot, note } = body

    if (!propertyId || !clientName || !clientPhone || !date || !timeSlot) {
      return NextResponse.json({ error: 'Missing mandatory appointment fields' }, { status: 400 })
    }

    // Check for overlapping appointments
    const existing = await prisma.appointment.findFirst({
      where: {
        agentId: session.id,
        date,
        timeSlot,
        status: { in: ['Confirmed', 'Pending'] }
      }
    })

    if (existing) {
      return NextResponse.json({
        warning: 'You already have another inspection scheduled at this timeslot. Double-booking flagged.'
      }, { status: 409 })
    }

    const appointment = await prisma.appointment.create({
      data: {
        propertyId,
        agentId: session.id,
        clientName,
        clientPhone,
        clientEmail: clientEmail || null,
        date,
        timeSlot,
        note: note || 'Scheduled via Agent Portal',
        status: 'Confirmed'
      },
      include: {
        property: { select: { title: true } }
      }
    })

    await prisma.agentActivityLog.create({
      data: {
        agentId: session.id,
        action: 'APPOINTMENT_SCHEDULED',
        details: `Scheduled visit with ${clientName} on ${date} (${timeSlot}) for ${appointment.property?.title}`
      }
    }).catch(() => {})

    return NextResponse.json({ success: true, appointment })
  } catch (error: any) {
    console.error('Create appointment error:', error)
    return NextResponse.json({ error: 'Failed to schedule appointment' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getCurrentAgent()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized agent session' }, { status: 401 })
    }

    const body = await request.json()
    const { id, status, feedback, interestLevel, date, timeSlot, note } = body

    if (!id) {
      return NextResponse.json({ error: 'Appointment ID is required' }, { status: 400 })
    }

    const app = await prisma.appointment.findFirst({
      where: { id, agentId: session.id }
    })

    if (!app) {
      return NextResponse.json({ error: 'Appointment not found or unauthorized' }, { status: 404 })
    }

    const updateData: any = {}
    if (status) updateData.status = status
    if (feedback !== undefined) updateData.feedback = feedback
    if (interestLevel !== undefined) updateData.interestLevel = interestLevel
    if (date) updateData.date = date
    if (timeSlot) updateData.timeSlot = timeSlot
    if (note !== undefined) updateData.note = note

    const updated = await prisma.appointment.update({
      where: { id },
      data: updateData
    })

    await prisma.agentActivityLog.create({
      data: {
        agentId: session.id,
        action: 'APPOINTMENT_UPDATED',
        details: `Updated visit status to ${status || app.status}. Client: ${app.clientName}`
      }
    }).catch(() => {})

    return NextResponse.json({ success: true, appointment: updated })
  } catch (error: any) {
    console.error('Update appointment error:', error)
    return NextResponse.json({ error: 'Failed to update appointment' }, { status: 500 })
  }
}
