import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { getCurrentAdmin } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const admin = await getCurrentAdmin()
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized admin access' }, { status: 401 })
    }

    const agent = await prisma.agent.findUnique({
      where: { id: params.id },
      include: {
        team: true,
        leads: {
          orderBy: { updatedAt: 'desc' },
          include: { property: { select: { title: true, priceDisplay: true } } }
        },
        properties: {
          orderBy: { createdAt: 'desc' }
        },
        tasks: {
          orderBy: { dueDate: 'asc' }
        },
        appointments: {
          orderBy: { date: 'desc' },
          include: { property: { select: { title: true } } }
        },
        deals: {
          orderBy: { createdAt: 'desc' },
          include: { commission: true }
        },
        commissions: {
          orderBy: { createdAt: 'desc' }
        },
        activities: {
          take: 15,
          orderBy: { createdAt: 'desc' }
        }
      }
    })

    if (!agent) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 })
    }

    return NextResponse.json({
      agent: {
        ...agent,
        passwordHash: undefined
      }
    })
  } catch (error: any) {
    console.error('Get agent detail error:', error)
    return NextResponse.json({ error: 'Failed to retrieve agent details' }, { status: 500 })
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const admin = await getCurrentAdmin()
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized admin access' }, { status: 401 })
    }

    const body = await request.json()
    const {
      status,
      role,
      teamId,
      specialization,
      phone,
      experience,
      newPassword,
      rating,
    } = body

    const updateData: any = {}
    if (status) {
      updateData.status = status
      updateData.isActive = status === 'active'
    }
    if (role) updateData.role = role
    if (teamId !== undefined) updateData.teamId = teamId || null
    if (specialization) updateData.specialization = specialization
    if (phone) updateData.phone = phone
    if (experience !== undefined) updateData.experience = parseInt(experience)
    if (rating !== undefined) updateData.rating = parseFloat(rating)

    if (newPassword) {
      updateData.passwordHash = await bcrypt.hash(newPassword, 10)
    }

    const updatedAgent = await prisma.agent.update({
      where: { id: params.id },
      data: updateData,
      include: { team: true }
    })

    // Log admin activity
    await prisma.activityLog.create({
      data: {
        action: 'AGENT_UPDATED',
        details: `Updated agent ${updatedAgent.name} (${updatedAgent.agentCode}). Status: ${updatedAgent.status}, Role: ${updatedAgent.role}`
      }
    }).catch(() => {})

    return NextResponse.json({
      success: true,
      agent: {
        ...updatedAgent,
        passwordHash: undefined
      }
    })
  } catch (error: any) {
    console.error('Update agent error:', error)
    return NextResponse.json({ error: 'Failed to update agent' }, { status: 500 })
  }
}

// Safe offboarding / deactivation
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const admin = await getCurrentAdmin()
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized admin access' }, { status: 401 })
    }

    // Set to suspended / archived per Section 25 requirements to maintain financial and deal audit history
    const agent = await prisma.agent.update({
      where: { id: params.id },
      data: {
        status: 'archived',
        isActive: false
      }
    })

    await prisma.activityLog.create({
      data: {
        action: 'AGENT_ARCHIVED',
        details: `Archived agent ${agent.name} (${agent.agentCode}). Historical deals and commissions preserved.`
      }
    }).catch(() => {})

    return NextResponse.json({ success: true, message: `Agent ${agent.name} safely archived.` })
  } catch (error: any) {
    console.error('Archive agent error:', error)
    return NextResponse.json({ error: 'Failed to archive agent' }, { status: 500 })
  }
}
