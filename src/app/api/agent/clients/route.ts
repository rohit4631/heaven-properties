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
    const search = searchParams.get('search')

    const where: any = {
      agentId: session.id,
    }

    if (search) {
      where.OR = [
        { customerName: { contains: search } },
        { customerPhone: { contains: search } },
        { customerEmail: { contains: search } },
      ]
    }

    const leads = await prisma.agentLead.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
      include: {
        property: { select: { title: true, priceDisplay: true } },
        activities: { take: 5, orderBy: { createdAt: 'desc' } },
        deals: { take: 2, orderBy: { createdAt: 'desc' } }
      }
    })

    return NextResponse.json({ clients: leads })
  } catch (error: any) {
    console.error('Fetch clients error:', error)
    return NextResponse.json({ error: 'Failed to retrieve clients' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await getCurrentAgent()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized agent session' }, { status: 401 })
    }

    const body = await request.json()
    const { name, phone, email, preferredLocation, budgetRange, requirement, notes } = body

    if (!name || !phone) {
      return NextResponse.json({ error: 'Client name and phone number are required' }, { status: 400 })
    }

    // Duplicate check
    const existing = await prisma.agentLead.findFirst({
      where: {
        agentId: session.id,
        customerPhone: phone.trim()
      }
    })

    if (existing) {
      return NextResponse.json({
        error: `A client profile with mobile number ${phone} already exists in your directory (${existing.customerName}).`
      }, { status: 409 })
    }

    const count = await prisma.agentLead.count()
    const leadCode = `LD-${new Date().getFullYear()}-${String(count + 1).padStart(3, '0')}`

    const client = await prisma.agentLead.create({
      data: {
        leadCode,
        agentId: session.id,
        customerName: name,
        customerPhone: phone.trim(),
        customerEmail: email ? email.trim() : null,
        preferredLocation: preferredLocation || null,
        budgetRange: budgetRange || 'Flexible',
        requirement: requirement || 'Buy',
        source: 'Agent Direct Registration',
        status: 'Contacted',
        priority: 'Medium',
        customerNotes: notes || null,
        assignedBy: 'Self',
        activities: {
          create: [
            {
              actionType: 'Note',
              description: `Client registered directly in Agent Directory by ${session.name}.`
            }
          ]
        }
      }
    })

    return NextResponse.json({ success: true, client })
  } catch (error: any) {
    console.error('Register client error:', error)
    return NextResponse.json({ error: 'Failed to register client' }, { status: 500 })
  }
}
