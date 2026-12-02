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

    const notifications = await prisma.agentNotification.findMany({
      where: { agentId: session.id },
      orderBy: { createdAt: 'desc' },
      take: 30
    })

    const unreadCount = notifications.filter(n => !n.isRead).length

    return NextResponse.json({ notifications, unreadCount })
  } catch (error: any) {
    console.error('Fetch agent notifications error:', error)
    return NextResponse.json({ error: 'Failed to retrieve notifications' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getCurrentAgent()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized agent session' }, { status: 401 })
    }

    const { id, markAll } = await request.json()

    if (markAll) {
      await prisma.agentNotification.updateMany({
        where: { agentId: session.id, isRead: false },
        data: { isRead: true }
      })
      return NextResponse.json({ success: true, message: 'All notifications marked as read' })
    }

    if (id) {
      await prisma.agentNotification.update({
        where: { id },
        data: { isRead: true }
      })
      return NextResponse.json({ success: true })
    }

    return NextResponse.json({ error: 'Missing parameters' }, { status: 400 })
  } catch (error: any) {
    console.error('Update notification error:', error)
    return NextResponse.json({ error: 'Failed to update notification' }, { status: 500 })
  }
}
