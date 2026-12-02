import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentAdmin } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const admin = await getCurrentAdmin()
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized admin access' }, { status: 401 })
    }

    const [
      totalAgents,
      activeAgents,
      inactiveAgents,
      totalLeads,
      convertedLeads,
      appointments,
      deals,
      commissions,
      agentsWithRelations,
      teams
    ] = await Promise.all([
      prisma.agent.count(),
      prisma.agent.count({ where: { status: 'active', isActive: true } }),
      prisma.agent.count({ where: { status: { in: ['inactive', 'suspended', 'archived'] } } }),
      prisma.agentLead.count(),
      prisma.agentLead.count({ where: { status: 'Converted' } }),
      prisma.appointment.findMany({ select: { status: true, agentId: true } }),
      prisma.realEstateDeal.findMany({
        where: { dealStage: 'Deal Completed', approvalStatus: 'Approved' },
        include: { agent: { select: { id: true, name: true, agentCode: true } } }
      }),
      prisma.agentCommission.findMany({ select: { paymentStatus: true, netPayable: true, grossCommission: true } }),
      prisma.agent.findMany({
        include: {
          team: true,
          leads: { select: { status: true } },
          appointments: { select: { status: true } },
          deals: {
            where: { dealStage: 'Deal Completed', approvalStatus: 'Approved' },
            select: { dealAmount: true }
          }
        }
      }),
      prisma.agentTeam.findMany({
        include: {
          members: {
            include: {
              deals: {
                where: { dealStage: 'Deal Completed', approvalStatus: 'Approved' },
                select: { dealAmount: true }
              }
            }
          }
        }
      })
    ])

    const totalSalesValue = deals.reduce((sum, d) => sum + d.dealAmount, 0)
    const totalBrokerage = Math.round(totalSalesValue * 0.02) // 2% brokerage estimate
    const totalSiteVisits = appointments.length
    const completedSiteVisits = appointments.filter(a => a.status === 'Completed').length

    const paidCommissions = commissions
      .filter(c => c.paymentStatus === 'Paid')
      .reduce((sum, c) => sum + c.netPayable, 0)
    const pendingCommissions = commissions
      .filter(c => c.paymentStatus !== 'Paid')
      .reduce((sum, c) => sum + c.netPayable, 0)

    // Compute Agent Leaderboards
    const leaderboardSales = agentsWithRelations.map(a => {
      const sales = a.deals.reduce((sum, d) => sum + d.dealAmount, 0)
      const converted = a.leads.filter(l => l.status === 'Converted').length
      const conversionRate = a.leads.length > 0 ? ((converted / a.leads.length) * 100).toFixed(1) : '0.0'
      const visits = a.appointments.filter(app => app.status === 'Completed').length
      return {
        id: a.id,
        agentCode: a.agentCode,
        name: a.name,
        role: a.role,
        teamName: a.team?.name || 'Unassigned',
        salesValue: sales,
        dealsCount: a.deals.length,
        conversionRate,
        completedVisits: visits,
      }
    })

    const topBySales = [...leaderboardSales].sort((a, b) => b.salesValue - a.salesValue).slice(0, 5)
    const topByDeals = [...leaderboardSales].sort((a, b) => b.dealsCount - a.dealsCount).slice(0, 5)
    const topByVisits = [...leaderboardSales].sort((a, b) => b.completedVisits - a.completedVisits).slice(0, 5)

    // Team Performance
    const teamPerformance = teams.map(t => {
      let teamSales = 0
      let teamDeals = 0
      t.members.forEach(m => {
        teamDeals += m.deals.length
        teamSales += m.deals.reduce((sum, d) => sum + d.dealAmount, 0)
      })
      return {
        id: t.id,
        name: t.name,
        department: t.department,
        city: t.city,
        membersCount: t.members.length,
        teamDeals,
        teamSales,
      }
    })

    return NextResponse.json({
      overview: {
        totalAgents,
        activeAgents,
        inactiveAgents,
        totalLeads,
        convertedLeads,
        conversionPercentage: totalLeads > 0 ? ((convertedLeads / totalLeads) * 100).toFixed(1) : '0.0',
        totalSiteVisits,
        completedSiteVisits,
        totalCompletedDeals: deals.length,
        totalSalesValue,
        totalBrokerage,
        paidCommissions,
        pendingCommissions,
      },
      leaderboards: {
        topBySales,
        topByDeals,
        topByVisits,
      },
      teamPerformance,
    })
  } catch (error: any) {
    console.error('Admin agent reports error:', error)
    return NextResponse.json({ error: 'Failed to compute agent reports' }, { status: 500 })
  }
}
