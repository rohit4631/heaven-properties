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

    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        profile: true,
        _count: {
          select: {
            properties: true,
            enquiries: true,
            appointments: true,
            wishlists: true,
          },
        },
      },
    })

    return NextResponse.json({ users })
  } catch (error: any) {
    console.error('Admin fetch users error:', error)
    return NextResponse.json({ error: 'Failed to fetch registered users' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await getCurrentAdmin()
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized admin access' }, { status: 401 })
    }

    const { id, isBlocked, isVerified, fullName, email } = await request.json()
    if (!id) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 })
    }

    const updated = await prisma.user.update({
      where: { id },
      data: {
        ...(isBlocked !== undefined && { isBlocked: Boolean(isBlocked) }),
        ...(isVerified !== undefined && { isVerified: Boolean(isVerified) }),
        ...(fullName !== undefined && { fullName }),
        ...(email !== undefined && { email }),
      },
      include: {
        profile: true,
        _count: {
          select: {
            properties: true,
            enquiries: true,
            appointments: true,
            wishlists: true,
          },
        },
      },
    })

    return NextResponse.json({ success: true, user: updated })
  } catch (error: any) {
    console.error('Admin update user error:', error)
    return NextResponse.json({ error: 'Failed to update user' }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const admin = await getCurrentAdmin()
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized admin access' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    if (!id) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 })
    }

    await prisma.user.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Admin delete user error:', error)
    return NextResponse.json({ error: 'Failed to delete user' }, { status: 500 })
  }
}
