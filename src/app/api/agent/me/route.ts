import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentAgent } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const session = await getCurrentAgent()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized agent session' }, { status: 401 })
    }

    const agent = await prisma.agent.findUnique({
      where: { id: session.id },
      include: {
        team: true,
        _count: {
          select: {
            leads: true,
            properties: true,
            tasks: true,
            appointments: true,
            deals: true,
            commissions: true,
          }
        }
      }
    })

    if (!agent) {
      return NextResponse.json({ error: 'Agent profile not found' }, { status: 404 })
    }

    const unreadNotifications = await prisma.agentNotification.count({
      where: { agentId: agent.id, isRead: false }
    })

    return NextResponse.json({
      agent: {
        ...agent,
        passwordHash: undefined,
        unreadNotifications
      }
    })
  } catch (error: any) {
    console.error('Agent me error:', error)
    return NextResponse.json({ error: 'Failed to retrieve agent profile' }, { status: 500 })
  }
}
