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
    const priority = searchParams.get('priority')
    const search = searchParams.get('search')
    const location = searchParams.get('location')

    const where: any = {
      agentId: session.id,
    }

    if (status && status !== 'all') {
      where.status = status
    }

    if (priority && priority !== 'all') {
      where.priority = priority
    }

    if (location) {
      where.preferredLocation = { contains: location }
    }

    if (search) {
      where.OR = [
        { customerName: { contains: search } },
        { customerPhone: { contains: search } },
        { customerEmail: { contains: search } },
        { propertyTitle: { contains: search } },
        { leadCode: { contains: search } },
      ]
    }

    const leads = await prisma.agentLead.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
      include: {
        property: {
          select: { id: true, title: true, priceDisplay: true, city: true, locality: true }
        },
        activities: {
          take: 3,
          orderBy: { createdAt: 'desc' }
        }
      }
    })

    return NextResponse.json({ leads })
  } catch (error: any) {
    console.error('Fetch agent leads error:', error)
    return NextResponse.json({ error: 'Failed to retrieve agent leads' }, { status: 500 })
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
      customerName,
      customerPhone,
      customerEmail,
      propertyTitle,
      propertyId,
      preferredLocation,
      propertyType,
      budgetRange,
      requirement,
      source,
      priority,
      customerNotes,
      nextFollowUpDate,
    } = body

    if (!customerName || !customerPhone) {
      return NextResponse.json({ error: 'Customer name and phone number are required' }, { status: 400 })
    }

    const count = await prisma.agentLead.count()
    const leadCode = `LD-${new Date().getFullYear()}-${String(count + 1).padStart(3, '0')}`

    const lead = await prisma.agentLead.create({
      data: {
        leadCode,
        agentId: session.id,
        customerName,
        customerPhone,
        customerEmail: customerEmail || null,
        propertyTitle: propertyTitle || 'General Requirement',
        propertyId: propertyId || null,
        preferredLocation: preferredLocation || null,
        propertyType: propertyType || 'Apartment',
        budgetRange: budgetRange || 'Flexible',
        requirement: requirement || 'Buy',
        source: source || 'Direct Agent Entry',
        priority: priority || 'Medium',
        status: 'New',
        customerNotes: customerNotes || null,
        nextFollowUpDate: nextFollowUpDate || null,
        assignedBy: 'Agent Self-Generated',
        activities: {
          create: [
            {
              actionType: 'Note',
              description: `Lead created manually by agent ${session.name}.`
            }
          ]
        }
      }
    })

    // Log Activity
    await prisma.agentActivityLog.create({
      data: {
        agentId: session.id,
        action: 'LEAD_CREATED',
        details: `Created new client lead ${leadCode} (${customerName})`
      }
    }).catch(() => {})

    return NextResponse.json({ success: true, lead })
  } catch (error: any) {
    console.error('Create agent lead error:', error)
    return NextResponse.json({ error: 'Failed to create lead record' }, { status: 500 })
  }
}
