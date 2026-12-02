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
    const stage = searchParams.get('stage')
    const approvalStatus = searchParams.get('approvalStatus')
    const agentId = searchParams.get('agentId')

    const where: any = {}
    if (stage && stage !== 'all') where.dealStage = stage
    if (approvalStatus && approvalStatus !== 'all') where.approvalStatus = approvalStatus
    if (agentId && agentId !== 'all') where.agentId = agentId

    const deals = await prisma.realEstateDeal.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        agent: {
          select: { id: true, name: true, agentCode: true, email: true, phone: true }
        },
        commission: true,
        property: {
          select: { id: true, title: true, locality: true, city: true, priceDisplay: true }
        }
      }
    })

    return NextResponse.json({ deals })
  } catch (error: any) {
    console.error('Admin get deals error:', error)
    return NextResponse.json({ error: 'Failed to retrieve deals' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await getCurrentAdmin()
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized admin access' }, { status: 401 })
    }

    const body = await request.json()
    const { id, approvalStatus, dealStage, paymentStatus, approvalNotes } = body

    if (!id) {
      return NextResponse.json({ error: 'Deal ID is required' }, { status: 400 })
    }

    const deal = await prisma.realEstateDeal.findUnique({
      where: { id },
      include: { commission: true, agent: true }
    })

    if (!deal) {
      return NextResponse.json({ error: 'Deal not found' }, { status: 404 })
    }

    const updateData: any = {}
    if (approvalStatus) updateData.approvalStatus = approvalStatus
    if (dealStage) updateData.dealStage = dealStage
    if (paymentStatus) updateData.paymentStatus = paymentStatus
    if (approvalNotes !== undefined) updateData.approvalNotes = approvalNotes

    const updatedDeal = await prisma.realEstateDeal.update({
      where: { id },
      data: updateData
    })

    // If deal is approved by Admin, also update its commission status to Approved
    if (approvalStatus === 'Approved') {
      await prisma.agentCommission.updateMany({
        where: { dealId: id },
        data: {
          approvalStatus: 'Approved',
          approvedBy: admin.name || 'SuperAdmin',
          approvedAt: new Date()
        }
      })

      // Notify agent
      await prisma.agentNotification.create({
        data: {
          agentId: deal.agentId,
          title: 'Deal Verified & Approved!',
          message: `Congratulations! Deal ${deal.dealCode} for ₹${deal.dealAmount.toLocaleString('en-IN')} has been approved by management.`,
          type: 'deal',
          link: '/agent/deals'
        }
      })
    } else if (approvalStatus === 'Rejected') {
      await prisma.agentCommission.updateMany({
        where: { dealId: id },
        data: {
          approvalStatus: 'Rejected',
          notes: approvalNotes || 'Deal rejected during executive review.'
        }
      })

      await prisma.agentNotification.create({
        data: {
          agentId: deal.agentId,
          title: 'Deal Rejected During Review',
          message: `Deal ${deal.dealCode} was rejected. Note: ${approvalNotes || 'Contact management for details.'}`,
          type: 'deal',
          link: '/agent/deals'
        }
      })
    }

    await prisma.activityLog.create({
      data: {
        action: 'DEAL_STATUS_CHANGE',
        details: `Deal ${deal.dealCode} updated to ${approvalStatus || dealStage} by ${admin.name || 'Admin'}`
      }
    }).catch(() => {})

    return NextResponse.json({ success: true, deal: updatedDeal })
  } catch (error: any) {
    console.error('Admin patch deal error:', error)
    return NextResponse.json({ error: 'Failed to update deal' }, { status: 500 })
  }
}
