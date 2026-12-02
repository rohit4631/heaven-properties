import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentAdmin } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  try {
    const admin = await getCurrentAdmin()
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized admin access' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const agentId = searchParams.get('agentId')
    const status = searchParams.get('status')

    const where: any = {}
    if (agentId && agentId !== 'all') where.agentId = agentId
    if (status && status !== 'all') where.status = status

    const tasks = await prisma.agentTask.findMany({
      where,
      orderBy: [
        { status: 'asc' },
        { dueDate: 'asc' }
      ],
      include: {
        agent: { select: { id: true, name: true, agentCode: true, avatar: true } },
        lead: { select: { id: true, customerName: true, leadCode: true } },
        property: { select: { id: true, title: true } }
      }
    })

    return NextResponse.json({ tasks })
  } catch (error: any) {
    console.error('Admin get tasks error:', error)
    return NextResponse.json({ error: 'Failed to retrieve tasks' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const admin = await getCurrentAdmin()
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized admin access' }, { status: 401 })
    }

    const body = await request.json()
    const {
      agentId,
      title,
      description,
      taskType,
      priority,
      dueDate,
      dueTime,
      relatedLeadId,
      relatedPropertyId
    } = body

    if (!agentId || !title) {
      return NextResponse.json({ error: 'Agent assignment and task title are required' }, { status: 400 })
    }

    const count = await prisma.agentTask.count()
    const taskCode = `TSK-${String(count + 1).padStart(4, '0')}`

    const task = await prisma.agentTask.create({
      data: {
        taskCode,
        agentId,
        title,
        description: description || null,
        taskType: taskType || 'Customer Follow-up',
        priority: priority || 'Medium',
        status: 'Pending',
        dueDate: dueDate || null,
        dueTime: dueTime || null,
        relatedLeadId: relatedLeadId || null,
        relatedPropertyId: relatedPropertyId || null,
        assignedBy: admin.name || 'SuperAdmin',
      },
      include: {
        agent: { select: { name: true } }
      }
    })

    // Notify agent
    await prisma.agentNotification.create({
      data: {
        agentId,
        title: 'New Priority Task Assigned',
        message: `Admin assigned you: "${title}" (Due: ${dueDate || 'Asap'}).`,
        type: 'task',
        link: '/agent/tasks'
      }
    })

    return NextResponse.json({ success: true, task })
  } catch (error: any) {
    console.error('Admin create task error:', error)
    return NextResponse.json({ error: 'Failed to create and assign task' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await getCurrentAdmin()
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized admin access' }, { status: 401 })
    }

    const body = await request.json()
    const { id, agentId, priority, dueDate, status } = body

    if (!id) {
      return NextResponse.json({ error: 'Task ID is required' }, { status: 400 })
    }

    const updateData: any = {}
    if (agentId) updateData.agentId = agentId
    if (priority) updateData.priority = priority
    if (dueDate) updateData.dueDate = dueDate
    if (status) updateData.status = status

    const updated = await prisma.agentTask.update({
      where: { id },
      data: updateData
    })

    return NextResponse.json({ success: true, task: updated })
  } catch (error: any) {
    console.error('Admin patch task error:', error)
    return NextResponse.json({ error: 'Failed to update task' }, { status: 500 })
  }
}
