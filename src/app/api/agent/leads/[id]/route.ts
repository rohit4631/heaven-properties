import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentAgent } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getCurrentAgent()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized agent session' }, { status: 401 })
    }

    const lead = await prisma.agentLead.findFirst({
      where: {
        id: params.id,
        agentId: session.id, // Only authorized agent
      },
      include: {
        property: true,
        activities: {
          orderBy: { createdAt: 'desc' },
        },
        deals: {
          orderBy: { createdAt: 'desc' },
        },
        tasks: {
          orderBy: { createdAt: 'desc' },
        },
      },
    })

    if (!lead) {
      return NextResponse.json({ error: 'Lead not found or access denied' }, { status: 404 })
    }

    return NextResponse.json({ lead })
  } catch (error: any) {
    console.error('Get lead detail error:', error)
    return NextResponse.json({ error: 'Failed to retrieve lead details' }, { status: 500 })
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getCurrentAgent()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized agent session' }, { status: 401 })
    }

    const lead = await prisma.agentLead.findFirst({
      where: {
        id: params.id,
        agentId: session.id,
      },
    })

    if (!lead) {
      return NextResponse.json({ error: 'Lead not found or unauthorized' }, { status: 404 })
    }

    const body = await request.json()
    const {
      status,
      priority,
      customerNotes,
      nextFollowUpDate,
      lostReason,
      lastContactDate,
    } = body

    const updateData: any = {}
    let activityNote = ''

    if (status && status !== lead.status) {
      updateData.status = status
      activityNote = `Lead status updated from "${lead.status}" to "${status}".`
      if (status === 'Lost' && lostReason) {
        updateData.lostReason = lostReason
        activityNote += ` Reason: ${lostReason}`
      }
    }

    if (priority) updateData.priority = priority
    if (customerNotes !== undefined) updateData.customerNotes = customerNotes
    if (nextFollowUpDate !== undefined) updateData.nextFollowUpDate = nextFollowUpDate
    if (lastContactDate) updateData.lastContactDate = lastContactDate

    const updatedLead = await prisma.agentLead.update({
      where: { id: params.id },
      data: updateData,
    })

    // If status changed or note was provided, log an activity
    if (activityNote) {
      await prisma.leadActivity.create({
        data: {
          leadId: params.id,
          actionType: 'Status Change',
          description: activityNote,
        },
      })
    }

    // Agent activity log
    await prisma.agentActivityLog.create({
      data: {
        agentId: session.id,
        action: 'LEAD_UPDATED',
        details: `Updated lead ${lead.leadCode}: ${activityNote || 'Updated details'}`,
      },
    }).catch(() => {})

    return NextResponse.json({ success: true, lead: updatedLead })
  } catch (error: any) {
    console.error('Update lead error:', error)
    return NextResponse.json({ error: 'Failed to update lead' }, { status: 500 })
  }
}

// Record an activity (Call, WhatsApp, Email, Custom Note)
export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getCurrentAgent()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized agent session' }, { status: 401 })
    }

    const lead = await prisma.agentLead.findFirst({
      where: {
        id: params.id,
        agentId: session.id,
      },
    })

    if (!lead) {
      return NextResponse.json({ error: 'Lead not found or unauthorized' }, { status: 404 })
    }

    const { actionType, description } = await request.json()
    if (!actionType || !description) {
      return NextResponse.json({ error: 'Action type and description are required' }, { status: 400 })
    }

    const activity = await prisma.leadActivity.create({
      data: {
        leadId: params.id,
        actionType,
        description,
      },
    })

    // Update lastContactDate on the lead
    await prisma.agentLead.update({
      where: { id: params.id },
      data: {
        lastContactDate: new Date().toISOString().split('T')[0],
      },
    })

    return NextResponse.json({ success: true, activity })
  } catch (error: any) {
    console.error('Create lead activity error:', error)
    return NextResponse.json({ error: 'Failed to record lead interaction' }, { status: 500 })
  }
}
