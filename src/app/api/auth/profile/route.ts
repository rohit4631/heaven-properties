import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function PUT(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { fullName, email, city, preferredLocation } = await request.json()

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        ...(fullName !== undefined && { fullName }),
        ...(email !== undefined && { email: email || null }),
        profile: {
          upsert: {
            create: {
              city: city || null,
              preferredLocation: preferredLocation || null,
            },
            update: {
              ...(city !== undefined && { city }),
              ...(preferredLocation !== undefined && { preferredLocation }),
            },
          },
        },
      },
      include: { profile: true },
    })

    return NextResponse.json({
      success: true,
      user: {
        id: updated.id,
        phone: updated.phone,
        fullName: updated.fullName,
        email: updated.email,
        role: updated.role,
        city: updated.profile?.city || null,
        preferredLocation: updated.profile?.preferredLocation || null,
        avatar: updated.profile?.avatar || null,
      },
    })
  } catch (error: any) {
    console.error('Update customer profile error:', error)
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 })
  }
}
