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
      totalProperties,
      activeProperties,
      pendingProperties,
      rejectedProperties,
      totalUsers,
      totalAgents,
      totalEnquiries,
      scheduledVisits,
      recentProperties,
      recentEnquiries,
      recentAppointments,
      recentLogs,
    ] = await Promise.all([
      prisma.property.count(),
      prisma.property.count({ where: { status: 'approved' } }),
      prisma.property.count({ where: { status: 'pending' } }),
      prisma.property.count({ where: { status: 'rejected' } }),
      prisma.user.count(),
      prisma.agent.count(),
      prisma.enquiry.count(),
      prisma.appointment.count(),
      prisma.property.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { images: true, category: true },
      }),
      prisma.enquiry.findMany({
        take: 6,
        orderBy: { createdAt: 'desc' },
        include: { property: true },
      }),
      prisma.appointment.findMany({
        take: 6,
        orderBy: { createdAt: 'desc' },
        include: { property: true },
      }),
      prisma.activityLog.findMany({
        take: 8,
        orderBy: { createdAt: 'desc' },
        include: { user: true },
      }),
    ])

    return NextResponse.json({
      metrics: {
        totalProperties,
        activeProperties,
        pendingProperties,
        rejectedProperties,
        totalUsers,
        totalAgents,
        totalEnquiries,
        scheduledVisits,
      },
      recentProperties,
      recentEnquiries,
      recentAppointments,
      recentLogs,
    })
  } catch (error: any) {
    console.error('Admin stats error:', error)
    return NextResponse.json({ error: 'Failed to fetch admin stats' }, { status: 500 })
  }
}
