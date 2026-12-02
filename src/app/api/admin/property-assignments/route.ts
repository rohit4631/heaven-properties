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

    const [properties, agents] = await Promise.all([
      prisma.property.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
          agent: {
            select: { id: true, name: true, agentCode: true, email: true, phone: true }
          },
          agentAssignments: {
            include: {
              agent: {
                select: { id: true, name: true, agentCode: true }
              }
            }
          }
        }
      }),
      prisma.agent.findMany({
        where: { status: 'active', isActive: true },
        select: { id: true, name: true, agentCode: true, email: true, phone: true, role: true }
      })
    ])

    return NextResponse.json({ properties, agents })
  } catch (error: any) {
    console.error('Get property assignments error:', error)
    return NextResponse.json({ error: 'Failed to retrieve property assignments' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const admin = await getCurrentAdmin()
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized admin access' }, { status: 401 })
    }

    const { propertyId, agentId, role } = await request.json()

    if (!propertyId || !agentId) {
      return NextResponse.json({ error: 'Property and agent IDs are required' }, { status: 400 })
    }

    const [property, agent] = await Promise.all([
      prisma.property.findUnique({ where: { id: propertyId } }),
      prisma.agent.findUnique({ where: { id: agentId } }),
    ])

    if (!property || !agent) {
      return NextResponse.json({ error: 'Property or Agent not found' }, { status: 404 })
    }

    // Update managing agent on property
    await prisma.property.update({
      where: { id: propertyId },
      data: { agentId }
    })

    // Upsert assignment record
    const assignment = await prisma.propertyAgentAssignment.upsert({
      where: {
        propertyId_agentId: {
          propertyId,
          agentId
        }
      },
      update: {
        role: role || 'Managing Agent',
        assignedBy: admin.name || 'Admin',
      },
      create: {
        propertyId,
        agentId,
        role: role || 'Managing Agent',
        assignedBy: admin.name || 'Admin',
      }
    })

    // Notify agent
    await prisma.agentNotification.create({
      data: {
        agentId,
        title: 'Listing Responsibility Assigned',
        message: `Admin assigned you managing responsibility for "${property.title}".`,
        type: 'property',
        link: '/agent/properties'
      }
    })

    return NextResponse.json({ success: true, assignment })
  } catch (error: any) {
    console.error('Assign property error:', error)
    return NextResponse.json({ error: 'Failed to assign property to agent' }, { status: 500 })
  }
}
