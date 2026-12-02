import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { getCurrentAdmin } from '@/lib/auth'

export async function POST(request: Request) {
  try {
    const admin = await getCurrentAdmin()
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized admin action' }, { status: 401 })
    }

    const { propertyId, status } = await request.json()
    if (!propertyId || !status) {
      return NextResponse.json({ error: 'propertyId and status are required' }, { status: 400 })
    }

    const updated = await prisma.property.update({
      where: { id: propertyId },
      data: {
        status, // 'approved', 'rejected', 'pending', 'sold', 'rented'
        isVerified: status === 'approved' ? true : undefined,
      },
      include: { owner: true },
    })

    // If property has an owner, notify them
    if (updated.ownerId) {
      await prisma.notification.create({
        data: {
          userId: updated.ownerId,
          title: `Property ${status === 'approved' ? 'Approved' : 'Status Updated'}`,
          message: `Your property listing "${updated.title}" has been marked as ${status}.`,
          type: 'approval',
          link: `/property/${updated.slug}`,
        },
      })
    }

    // Log admin activity
    await prisma.activityLog.create({
      data: {
        action: 'PROPERTY_STATUS_CHANGED',
        details: `Property "${updated.title}" marked as ${status} by admin ${admin.name}`,
      },
    })

    revalidatePath('/')

    return NextResponse.json({ success: true, property: updated })
  } catch (error: any) {
    console.error('Approve property error:', error)
    return NextResponse.json({ error: 'Failed to update property status' }, { status: 500 })
  }
}
