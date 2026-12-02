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

    const agentId = session.id

    // 1. Leads counts by status
    const [
      totalLeads,
      newLeads,
      contactedLeads,
      interestedLeads,
      siteVisitLeads,
      negotiationLeads,
      convertedLeads,
    ] = await Promise.all([
      prisma.agentLead.count({ where: { agentId } }),
      prisma.agentLead.count({ where: { agentId, status: 'New' } }),
      prisma.agentLead.count({ where: { agentId, status: 'Contacted' } }),
      prisma.agentLead.count({ where: { agentId, status: 'Interested' } }),
      prisma.agentLead.count({ where: { agentId, status: 'Site Visit Scheduled' } }),
      prisma.agentLead.count({ where: { agentId, status: 'Negotiation' } }),
      prisma.agentLead.count({ where: { agentId, status: 'Converted' } }),
    ])

    // 2. Properties counts
    const [totalProperties, activeProperties] = await Promise.all([
      prisma.property.count({ where: { agentId } }),
      prisma.property.count({ where: { agentId, status: 'approved' } }),
    ])

    // 3. Appointments count
    const [totalAppointments, scheduledVisits, completedVisits] = await Promise.all([
      prisma.appointment.count({ where: { agentId } }),
      prisma.appointment.count({ where: { agentId, status: { in: ['Pending', 'Confirmed'] } } }),
      prisma.appointment.count({ where: { agentId, status: 'Completed' } }),
    ])

    // 4. Tasks counts
    const [pendingTasks, overdueTasks] = await Promise.all([
      prisma.agentTask.count({ where: { agentId, status: { in: ['Pending', 'In Progress'] } } }),
      prisma.agentTask.count({ where: { agentId, status: 'Overdue' } }),
    ])

    // 5. Deals & Sales Value
    const deals = await prisma.realEstateDeal.findMany({
      where: { agentId }
    })

    const completedDealsList = deals.filter(d => d.dealStage === 'Deal Completed' && d.approvalStatus === 'Approved')
    const completedDealsCount = completedDealsList.length
    const totalSalesValue = completedDealsList.reduce((acc, d) => acc + d.dealAmount, 0)

    // 6. Commissions
    const commissions = await prisma.agentCommission.findMany({
      where: { agentId }
    })

    const totalEarnedCommission = commissions.reduce((acc, c) => acc + c.netPayable, 0)
    const paidCommission = commissions
      .filter(c => c.paymentStatus === 'Paid')
      .reduce((acc, c) => acc + c.netPayable, 0)
    const pendingCommission = commissions
      .filter(c => c.paymentStatus === 'Pending' || c.approvalStatus === 'Pending Review')
      .reduce((acc, c) => acc + c.netPayable, 0)
    const approvedCommission = commissions
      .filter(c => c.approvalStatus === 'Approved' && c.paymentStatus !== 'Paid')
      .reduce((acc, c) => acc + c.netPayable, 0)

    // 7. Conversion Rate & Average Deal Value
    const conversionRate = totalLeads > 0 ? ((convertedLeads / totalLeads) * 100).toFixed(1) : '0.0'
    const averageDealValue = completedDealsCount > 0 ? Math.round(totalSalesValue / completedDealsCount) : 0

    // 8. Recent Activities & Lists
    const [recentLeads, upcomingAppointments, recentTasks, recentDeals, recentActivities] = await Promise.all([
      prisma.agentLead.findMany({
        where: { agentId },
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: { property: { select: { title: true, priceDisplay: true, city: true } } }
      }),
      prisma.appointment.findMany({
        where: { agentId, status: { in: ['Pending', 'Confirmed'] } },
        orderBy: { createdAt: 'desc' },
        take: 4,
        include: { property: { select: { title: true, locality: true } } }
      }),
      prisma.agentTask.findMany({
        where: { agentId, status: { in: ['Pending', 'In Progress'] } },
        orderBy: { createdAt: 'desc' },
        take: 5
      }),
      prisma.realEstateDeal.findMany({
        where: { agentId },
        orderBy: { createdAt: 'desc' },
        take: 4
      }),
      prisma.agentActivityLog.findMany({
        where: { agentId },
        orderBy: { createdAt: 'desc' },
        take: 6
      }),
    ])

    // Format numbers
    const formatINR = (val: number) => {
      if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`
      if (val >= 100000) return `₹${(val / 100000).toFixed(2)} Lakh`
      return `₹${val.toLocaleString('en-IN')}`
    }

    return NextResponse.json({
      metrics: {
        totalLeads,
        newLeads,
        contactedLeads,
        interestedLeads,
        scheduledVisits,
        completedVisits,
        negotiationLeads,
        totalProperties,
        activeProperties,
        completedDeals: completedDealsCount,
        totalSalesValue,
        totalSalesValueDisplay: formatINR(totalSalesValue),
        totalEarnedCommission,
        totalEarnedCommissionDisplay: formatINR(totalEarnedCommission),
        paidCommission,
        paidCommissionDisplay: formatINR(paidCommission),
        pendingCommission,
        pendingCommissionDisplay: formatINR(pendingCommission),
        approvedCommission,
        approvedCommissionDisplay: formatINR(approvedCommission),
        conversionRate,
        averageDealValue,
        averageDealValueDisplay: formatINR(averageDealValue),
        pendingTasks,
        overdueTasks,
      },
      recentLeads,
      upcomingAppointments,
      recentTasks,
      recentDeals,
      recentActivities
    })
  } catch (error: any) {
    console.error('Agent stats error:', error)
    return NextResponse.json({ error: 'Failed to compute agent statistics' }, { status: 500 })
  }
}
