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

    const where: any = {
      agentId: session.id,
    }

    if (status && status !== 'all') {
      where.status = status
    }

    if (priority && priority !== 'all') {
      where.priority = priority
    }

    const tasks = await prisma.agentTask.findMany({
      where,
      orderBy: [
        { status: 'asc' },
        { dueDate: 'asc' },
        { createdAt: 'desc' }
      ],
      include: {
        lead: { select: { id: true, customerName: true, leadCode: true } },
        property: { select: { id: true, title: true } }
      }
    })

    return NextResponse.json({ tasks })
  } catch (error: any) {
    console.error('Fetch agent tasks error:', error)
    return NextResponse.json({ error: 'Failed to retrieve tasks' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await getCurrentAgent()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized agent session' }, { status: 401 })
    }

    const body = await request.json()
    const { title, description, taskType, priority, dueDate, dueTime, relatedLeadId, relatedPropertyId } = body

    if (!title) {
      return NextResponse.json({ error: 'Task title is required' }, { status: 400 })
    }

    const count = await prisma.agentTask.count()
    const taskCode = `TSK-${String(count + 1).padStart(4, '0')}`

    const task = await prisma.agentTask.create({
      data: {
        taskCode,
        agentId: session.id,
        title,
        description: description || null,
        taskType: taskType || 'Customer Follow-up',
        priority: priority || 'Medium',
        status: 'Pending',
        dueDate: dueDate || null,
        dueTime: dueTime || null,
        relatedLeadId: relatedLeadId || null,
        relatedPropertyId: relatedPropertyId || null,
        assignedBy: 'Self Reminder',
      }
    })

    return NextResponse.json({ success: true, task })
  } catch (error: any) {
    console.error('Create task error:', error)
    return NextResponse.json({ error: 'Failed to create task' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getCurrentAgent()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized agent session' }, { status: 401 })
    }

    const body = await request.json()
    const { id, status, completionNotes, priority, dueDate } = body

    if (!id) {
      return NextResponse.json({ error: 'Task ID is required' }, { status: 400 })
    }

    const task = await prisma.agentTask.findFirst({
      where: { id, agentId: session.id }
    })

    if (!task) {
      return NextResponse.json({ error: 'Task not found or unauthorized' }, { status: 404 })
    }

    const updateData: any = {}
    if (status) {
      updateData.status = status
      if (status === 'Completed') {
        updateData.completedAt = new Date()
      }
    }
    if (completionNotes !== undefined) updateData.completionNotes = completionNotes
    if (priority) updateData.priority = priority
    if (dueDate) updateData.dueDate = dueDate

    const updated = await prisma.agentTask.update({
      where: { id },
      data: updateData
    })

    await prisma.agentActivityLog.create({
      data: {
        agentId: session.id,
        action: 'TASK_UPDATED',
        details: `Task ${task.taskCode} status updated to ${status || task.status}`
      }
    }).catch(() => {})

    return NextResponse.json({ success: true, task: updated })
  } catch (error: any) {
    console.error('Update task error:', error)
    return NextResponse.json({ error: 'Failed to update task' }, { status: 500 })
  }
}
