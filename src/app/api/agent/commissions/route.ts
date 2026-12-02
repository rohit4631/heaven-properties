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

    const commissions = await prisma.agentCommission.findMany({
      where: { agentId: session.id },
      orderBy: { createdAt: 'desc' },
      include: {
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

    const totalEarned = commissions.reduce((sum, c) => sum + c.netPayable, 0)
    const paid = commissions
      .filter((c) => c.paymentStatus === 'Paid')
      .reduce((sum, c) => sum + c.netPayable, 0)
    const approved = commissions
      .filter((c) => c.approvalStatus === 'Approved' && c.paymentStatus !== 'Paid')
      .reduce((sum, c) => sum + c.netPayable, 0)
    const pending = commissions
      .filter((c) => c.paymentStatus === 'Pending' || c.approvalStatus === 'Pending Review')
      .reduce((sum, c) => sum + c.netPayable, 0)

    const formatINR = (val: number) => {
      if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`
      if (val >= 100000) return `₹${(val / 100000).toFixed(2)} Lakh`
      return `₹${val.toLocaleString('en-IN')}`
    }

    return NextResponse.json({
      summary: {
        totalEarned,
        totalEarnedDisplay: formatINR(totalEarned),
        paid,
        paidDisplay: formatINR(paid),
        approved,
        approvedDisplay: formatINR(approved),
        pending,
        pendingDisplay: formatINR(pending),
      },
      commissions,
    })
  } catch (error: any) {
    console.error('Fetch commissions error:', error)
    return NextResponse.json({ error: 'Failed to retrieve commission records' }, { status: 500 })
  }
}
