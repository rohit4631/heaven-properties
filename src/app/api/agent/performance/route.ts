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

    const agentId = session.id
    const { searchParams } = new URL(request.url)
    const timeRange = searchParams.get('range') || 'this_year'

    // Real database calculations
    const [leads, deals, appointments, properties, commissions] = await Promise.all([
      prisma.agentLead.findMany({ where: { agentId } }),
      prisma.realEstateDeal.findMany({ where: { agentId } }),
      prisma.appointment.findMany({ where: { agentId } }),
      prisma.property.findMany({ where: { agentId } }),
      prisma.agentCommission.findMany({ where: { agentId } }),
    ])

    const totalLeads = leads.length
    const contactedLeads = leads.filter(l => l.status !== 'New').length
    const convertedLeads = leads.filter(l => l.status === 'Converted').length
    const conversionRate = totalLeads > 0 ? ((convertedLeads / totalLeads) * 100).toFixed(1) : '0.0'

    const totalProperties = properties.length
    const approvedProperties = properties.filter(p => p.status === 'approved').length

    const totalSiteVisits = appointments.length
    const completedSiteVisits = appointments.filter(a => a.status === 'Completed').length

    const completedDeals = deals.filter(d => d.dealStage === 'Deal Completed' && d.approvalStatus === 'Approved')
    const totalSalesVolume = completedDeals.reduce((sum, d) => sum + d.dealAmount, 0)
    const avgDealValue = completedDeals.length > 0 ? Math.round(totalSalesVolume / completedDeals.length) : 0

    const totalCommissionEarned = commissions.reduce((sum, c) => sum + c.netPayable, 0)

    const formatINR = (val: number) => {
      if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`
      if (val >= 100000) return `₹${(val / 100000).toFixed(2)} Lakh`
      return `₹${val.toLocaleString('en-IN')}`
    }

    return NextResponse.json({
      kpis: {
        totalLeads,
        contactedLeads,
        convertedLeads,
        conversionRate,
        totalProperties,
        approvedProperties,
        totalSiteVisits,
        completedSiteVisits,
        dealsClosed: completedDeals.length,
        totalSalesVolume,
        totalSalesVolumeDisplay: formatINR(totalSalesVolume),
        avgDealValue,
        avgDealValueDisplay: formatINR(avgDealValue),
        totalCommissionEarned,
        totalCommissionEarnedDisplay: formatINR(totalCommissionEarned),
      },
      dealsSummary: completedDeals.map(d => ({
        dealCode: d.dealCode,
        propertyTitle: d.propertyTitle,
        customerName: d.customerName,
        dealAmount: d.dealAmount,
        dealAmountDisplay: formatINR(d.dealAmount),
        dealDate: d.dealDate,
        commissionAmount: d.commissionAmount,
      }))
    })
  } catch (error: any) {
    console.error('Fetch agent performance error:', error)
    return NextResponse.json({ error: 'Failed to compute performance metrics' }, { status: 500 })
  }
}
