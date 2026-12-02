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
    const stage = searchParams.get('stage')

    const where: any = {
      agentId: session.id,
    }

    if (stage && stage !== 'all') {
      where.dealStage = stage
    }

    const deals = await prisma.realEstateDeal.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        commission: true,
        property: { select: { id: true, title: true, locality: true, city: true, priceDisplay: true } },
        lead: { select: { id: true, leadCode: true } }
      }
    })

    return NextResponse.json({ deals })
  } catch (error: any) {
    console.error('Fetch agent deals error:', error)
    return NextResponse.json({ error: 'Failed to retrieve deals' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await getCurrentAgent()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized agent session' }, { status: 401 })
    }

    const body = await request.json()
    const {
      propertyTitle,
      propertyId,
      leadId,
      customerName,
      customerPhone,
      customerEmail,
      propertyOwnerName,
      transactionType,
      originalAskingPrice,
      dealAmount,
      dealStage,
      dealDate,
      expectedClosingDate,
      notes,
    } = body

    if (!propertyTitle || !customerName || !customerPhone || !dealAmount) {
      return NextResponse.json({ error: 'Missing mandatory deal fields' }, { status: 400 })
    }

    const numDealAmount = parseFloat(dealAmount)
    const numAskingPrice = originalAskingPrice ? parseFloat(originalAskingPrice) : numDealAmount

    const count = await prisma.realEstateDeal.count()
    const dealCode = `DEAL-${new Date().getFullYear()}-${String(count + 1).padStart(3, '0')}`

    const commissionRate = 1.5 // Standard 1.5% default rate
    const grossCommission = Math.round(numDealAmount * (commissionRate / 100))
    const deductions = Math.round(grossCommission * 0.1) // 10% statutory TDS
    const netPayable = grossCommission - deductions

    const deal = await prisma.realEstateDeal.create({
      data: {
        dealCode,
        agentId: session.id,
        leadId: leadId || null,
        propertyId: propertyId || null,
        propertyTitle,
        customerName,
        customerPhone,
        customerEmail: customerEmail || null,
        propertyOwnerName: propertyOwnerName || null,
        transactionType: transactionType || 'Sale',
        originalAskingPrice: numAskingPrice,
        dealAmount: numDealAmount,
        commissionRate,
        commissionAmount: grossCommission,
        dealStage: dealStage || 'Initial Discussion',
        paymentStatus: 'Pending',
        approvalStatus: 'Pending Review',
        dealDate: dealDate || new Date().toISOString().split('T')[0],
        expectedClosingDate: expectedClosingDate || null,
        notes: notes || null,
      }
    })

    // Create corresponding pending commission record
    await prisma.agentCommission.create({
      data: {
        dealId: deal.id,
        agentId: session.id,
        dealAmount: numDealAmount,
        commissionBasis: 'Percentage of Property Value',
        commissionRate,
        grossCommission,
        deductions,
        netPayable,
        approvalStatus: 'Pending Review',
        paymentStatus: 'Pending',
        notes: `Commission calculated at ${commissionRate}% for deal ${dealCode}. Awaiting Admin verification.`
      }
    })

    // If linked to a lead, update lead status
    if (leadId) {
      await prisma.agentLead.update({
        where: { id: leadId },
        data: { status: 'Negotiation' }
      }).catch(() => {})
    }

    await prisma.agentActivityLog.create({
      data: {
        agentId: session.id,
        action: 'DEAL_CREATED',
        details: `Initiated deal record ${dealCode} for ₹${numDealAmount.toLocaleString('en-IN')} (${propertyTitle})`
      }
    }).catch(() => {})

    return NextResponse.json({ success: true, deal })
  } catch (error: any) {
    console.error('Create deal error:', error)
    return NextResponse.json({ error: 'Failed to record deal' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getCurrentAgent()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized agent session' }, { status: 401 })
    }

    const body = await request.json()
    const { id, dealStage, paymentStatus, actualClosingDate, notes } = body

    if (!id) {
      return NextResponse.json({ error: 'Deal ID is required' }, { status: 400 })
    }

    const deal = await prisma.realEstateDeal.findFirst({
      where: { id, agentId: session.id }
    })

    if (!deal) {
      return NextResponse.json({ error: 'Deal not found or unauthorized' }, { status: 404 })
    }

    const updateData: any = {}
    if (dealStage) updateData.dealStage = dealStage
    if (paymentStatus) updateData.paymentStatus = paymentStatus
    if (actualClosingDate) updateData.actualClosingDate = actualClosingDate
    if (notes !== undefined) updateData.notes = notes

    const updated = await prisma.realEstateDeal.update({
      where: { id },
      data: updateData
    })

    await prisma.agentActivityLog.create({
      data: {
        agentId: session.id,
        action: 'DEAL_STAGE_UPDATED',
        details: `Deal ${deal.dealCode} stage updated to ${dealStage || deal.dealStage}`
      }
    }).catch(() => {})

    return NextResponse.json({ success: true, deal: updated })
  } catch (error: any) {
    console.error('Update deal error:', error)
    return NextResponse.json({ error: 'Failed to update deal progress' }, { status: 500 })
  }
}
