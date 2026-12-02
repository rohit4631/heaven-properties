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
    const paymentStatus = searchParams.get('paymentStatus')
    const agentId = searchParams.get('agentId')

    const where: any = {}
    if (paymentStatus && paymentStatus !== 'all') where.paymentStatus = paymentStatus
    if (agentId && agentId !== 'all') where.agentId = agentId

    const commissions = await prisma.agentCommission.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        agent: {
          select: { id: true, name: true, agentCode: true, email: true, phone: true }
        },
        deal: {
          select: {
            id: true,
            dealCode: true,
            propertyTitle: true,
            customerName: true,
            dealAmount: true,
            dealStage: true,
            approvalStatus: true,
          }
        }
      }
    })

    const totalGross = commissions.reduce((sum, c) => sum + c.grossCommission, 0)
    const totalNet = commissions.reduce((sum, c) => sum + c.netPayable, 0)
    const totalPaid = commissions
      .filter(c => c.paymentStatus === 'Paid')
      .reduce((sum, c) => sum + c.netPayable, 0)
    const totalPending = commissions
      .filter(c => c.paymentStatus !== 'Paid')
      .reduce((sum, c) => sum + c.netPayable, 0)

    const policies = await prisma.commissionPolicy.findMany({
      orderBy: { createdAt: 'asc' }
    })

    return NextResponse.json({
      summary: {
        totalGross,
        totalNet,
        totalPaid,
        totalPending,
      },
      commissions,
      policies,
    })
  } catch (error: any) {
    console.error('Admin get commissions error:', error)
    return NextResponse.json({ error: 'Failed to retrieve commission records' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await getCurrentAdmin()
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized admin access' }, { status: 401 })
    }

    const body = await request.json()
    const { id, approvalStatus, paymentStatus, paymentReference, paymentDate, deductions, notes } = body

    if (!id) {
      return NextResponse.json({ error: 'Commission record ID is required' }, { status: 400 })
    }

    const commission = await prisma.agentCommission.findUnique({
      where: { id },
      include: { agent: true, deal: true }
    })

    if (!commission) {
      return NextResponse.json({ error: 'Commission record not found' }, { status: 404 })
    }

    if (commission.paymentStatus === 'Paid' && paymentStatus === 'Paid') {
      return NextResponse.json({ error: 'This commission has already been paid and recorded. Duplicate payment prevented.' }, { status: 409 })
    }

    const updateData: any = {}
    if (approvalStatus) updateData.approvalStatus = approvalStatus
    if (paymentStatus) updateData.paymentStatus = paymentStatus
    if (paymentReference) updateData.paymentReference = paymentReference
    if (paymentDate) updateData.paymentDate = paymentDate
    if (notes !== undefined) updateData.notes = notes

    if (deductions !== undefined) {
      const numDeductions = parseFloat(deductions) || 0
      updateData.deductions = numDeductions
      updateData.netPayable = commission.grossCommission - numDeductions
    }

    if (paymentStatus === 'Paid') {
      updateData.paymentDate = paymentDate || new Date().toISOString().split('T')[0]
      updateData.paymentReference = paymentReference || `NEFT-${Date.now().toString().slice(-8)}`
      updateData.approvalStatus = 'Approved'
    }

    const updated = await prisma.agentCommission.update({
      where: { id },
      data: updateData
    })

    // Notify agent when payment is disbursed
    if (paymentStatus === 'Paid') {
      await prisma.agentNotification.create({
        data: {
          agentId: commission.agentId,
          title: 'Commission Payment Disbursed',
          message: `Your commission of ₹${updated.netPayable.toLocaleString('en-IN')} for deal ${commission.deal.dealCode} has been paid. Ref: ${updated.paymentReference}.`,
          type: 'commission',
          link: '/agent/commissions'
        }
      })
    }

    await prisma.activityLog.create({
      data: {
        action: 'COMMISSION_PAYMENT_RECORDED',
        details: `Recorded commission payment of ₹${updated.netPayable.toLocaleString('en-IN')} for agent ${commission.agent.name}. Ref: ${updated.paymentReference || 'N/A'}`
      }
    }).catch(() => {})

    return NextResponse.json({ success: true, commission: updated })
  } catch (error: any) {
    console.error('Admin patch commission error:', error)
    return NextResponse.json({ error: 'Failed to update commission' }, { status: 500 })
  }
}
