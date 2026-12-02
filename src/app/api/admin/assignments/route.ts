import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentAdmin } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const admin = await getCurrentAdmin()
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized admin access' }, { status: 401 })
    }

    // Workload distribution
    const agents = await prisma.agent.findMany({
      where: { status: 'active', isActive: true },
      include: {
        team: true,
        _count: {
          select: {
            leads: true,
            tasks: true,
            deals: true,
            properties: true,
          }
        }
      }
    })

    const unassignedEnquiries = await prisma.enquiry.findMany({
      where: { agentId: null },
      orderBy: { createdAt: 'desc' },
      take: 20
    })

    return NextResponse.json({
      workloads: agents.map(a => ({
        id: a.id,
        name: a.name,
        agentCode: a.agentCode,
        role: a.role,
        teamName: a.team?.name || 'Unassigned',
        activeLeadsCount: a._count.leads,
        pendingTasksCount: a._count.tasks,
        activeDealsCount: a._count.deals,
        propertiesCount: a._count.properties,
      })),
      unassignedEnquiries
    })
  } catch (error: any) {
    console.error('Fetch workload error:', error)
    return NextResponse.json({ error: 'Failed to retrieve assignment data' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const admin = await getCurrentAdmin()
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized admin access' }, { status: 401 })
    }

    const body = await request.json()
    const { method, agentId, leadId, leadIds, priority, notes, enquiryId } = body

    // 1. Single lead or enquiry assignment
    if (method === 'single' || (!method && leadId)) {
      if (!agentId || (!leadId && !enquiryId)) {
        return NextResponse.json({ error: 'Agent and lead/enquiry are required' }, { status: 400 })
      }

      const agent = await prisma.agent.findUnique({ where: { id: agentId } })
      if (!agent) {
        return NextResponse.json({ error: 'Agent not found' }, { status: 404 })
      }

      if (enquiryId) {
        const enquiry = await prisma.enquiry.findUnique({
          where: { id: enquiryId },
          include: { property: true }
        })

        if (!enquiry) {
          return NextResponse.json({ error: 'Enquiry not found' }, { status: 404 })
        }

        // Link enquiry to agent
        await prisma.enquiry.update({
          where: { id: enquiryId },
          data: { agentId, status: 'Assigned' }
        })

        // Create or update corresponding AgentLead
        const count = await prisma.agentLead.count()
        const leadCode = `LD-${new Date().getFullYear()}-${String(count + 1).padStart(3, '0')}`

        const lead = await prisma.agentLead.create({
          data: {
            leadCode,
            agentId,
            enquiryId,
            propertyId: enquiry.propertyId,
            customerName: enquiry.name,
            customerPhone: enquiry.phone,
            customerEmail: enquiry.email,
            propertyTitle: enquiry.property?.title || enquiry.subject || 'Website Inquiry',
            propertyType: enquiry.property?.propertyType || 'Apartment',
            budgetRange: enquiry.property?.priceDisplay || 'Flexible',
            requirement: enquiry.property?.purpose === 'rent' ? 'Rent' : 'Buy',
            source: 'Website Enquiry',
            status: 'Assigned',
            priority: priority || 'High',
            customerNotes: notes || enquiry.message,
            assignedBy: admin.name || 'Admin',
            activities: {
              create: [
                {
                  actionType: 'Status Change',
                  description: `Lead assigned to ${agent.name} by Admin.`
                }
              ]
            }
          }
        })

        // Notify agent
        await prisma.agentNotification.create({
          data: {
            agentId,
            title: 'New Lead Assigned',
            message: `Admin assigned lead for ${enquiry.name} (${enquiry.property?.title || 'Luxury Inquiry'}).`,
            type: 'lead',
            link: '/agent/leads'
          }
        })

        return NextResponse.json({ success: true, lead })
      }

      if (leadId) {
        const lead = await prisma.agentLead.update({
          where: { id: leadId },
          data: {
            agentId,
            priority: priority || undefined,
            customerNotes: notes ? notes : undefined,
            assignedBy: admin.name || 'Admin',
            status: 'Assigned',
          }
        })

        await prisma.leadActivity.create({
          data: {
            leadId,
            actionType: 'Status Change',
            description: `Lead reassigned to ${agent.name} by Admin.`
          }
        })

        await prisma.agentNotification.create({
          data: {
            agentId,
            title: 'Lead Reassigned to You',
            message: `Admin assigned lead ${lead.leadCode} (${lead.customerName}) to your pipeline.`,
            type: 'lead',
            link: '/agent/leads'
          }
        })

        return NextResponse.json({ success: true, lead })
      }
    }

    // 2. Round-Robin Lead Assignment
    if (method === 'round_robin') {
      const activeAgents = await prisma.agent.findMany({
        where: { status: 'active', isActive: true },
        orderBy: { createdAt: 'asc' }
      })

      if (activeAgents.length === 0) {
        return NextResponse.json({ error: 'No active agents available for round-robin distribution' }, { status: 400 })
      }

      const unassigned = await prisma.enquiry.findMany({
        where: { agentId: null },
        take: 10,
        include: { property: true }
      })

      let assignedCount = 0
      for (let i = 0; i < unassigned.length; i++) {
        const enq = unassigned[i]
        const targetAgent = activeAgents[i % activeAgents.length]

        await prisma.enquiry.update({
          where: { id: enq.id },
          data: { agentId: targetAgent.id, status: 'Assigned' }
        })

        const count = await prisma.agentLead.count()
        const leadCode = `LD-${new Date().getFullYear()}-${String(count + 1).padStart(3, '0')}`

        await prisma.agentLead.create({
          data: {
            leadCode,
            agentId: targetAgent.id,
            enquiryId: enq.id,
            propertyId: enq.propertyId,
            customerName: enq.name,
            customerPhone: enq.phone,
            customerEmail: enq.email,
            propertyTitle: enq.property?.title || 'Website Enquiry',
            status: 'Assigned',
            priority: 'Medium',
            assignedBy: 'Round-Robin Engine',
            activities: {
              create: [
                {
                  actionType: 'Status Change',
                  description: `Automatically assigned to ${targetAgent.name} via round-robin distribution.`
                }
              ]
            }
          }
        })

        await prisma.agentNotification.create({
          data: {
            agentId: targetAgent.id,
            title: 'Round-Robin Lead Assigned',
            message: `You were assigned lead for ${enq.name}.`,
            type: 'lead',
            link: '/agent/leads'
          }
        })

        assignedCount++
      }

      return NextResponse.json({
        success: true,
        message: `Successfully distributed ${assignedCount} enquiries across ${activeAgents.length} agents via round-robin.`
      })
    }

    return NextResponse.json({ error: 'Invalid assignment method' }, { status: 400 })
  } catch (error: any) {
    console.error('Assignment error:', error)
    return NextResponse.json({ error: 'Failed to process assignment' }, { status: 500 })
  }
}
