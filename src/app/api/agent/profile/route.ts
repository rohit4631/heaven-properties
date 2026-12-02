import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { getCurrentAgent } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const session = await getCurrentAgent()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized agent session' }, { status: 401 })
    }

    const agent = await prisma.agent.findUnique({
      where: { id: session.id },
      include: {
        team: true
      }
    })

    if (!agent) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 })
    }

    return NextResponse.json({
      agent: {
        ...agent,
        passwordHash: undefined
      }
    })
  } catch (error: any) {
    console.error('Fetch profile error:', error)
    return NextResponse.json({ error: 'Failed to retrieve profile' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getCurrentAgent()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized agent session' }, { status: 401 })
    }

    const body = await request.json()
    const { bio, languages, phone, address, specialization, currentPassword, newPassword } = body

    const updateData: any = {}
    if (bio !== undefined) updateData.bio = bio
    if (languages !== undefined) updateData.languages = languages
    if (phone) updateData.phone = phone
    if (address !== undefined) updateData.address = address
    if (specialization) updateData.specialization = specialization

    // Handle password change
    if (newPassword) {
      if (!currentPassword) {
        return NextResponse.json({ error: 'Current password is required to set a new password' }, { status: 400 })
      }

      const agent = await prisma.agent.findUnique({ where: { id: session.id } })
      if (!agent || !agent.passwordHash) {
        return NextResponse.json({ error: 'Agent verification failed' }, { status: 400 })
      }

      const match = await bcrypt.compare(currentPassword, agent.passwordHash)
      if (!match) {
        return NextResponse.json({ error: 'Current password does not match' }, { status: 400 })
      }

      if (newPassword.length < 6) {
        return NextResponse.json({ error: 'New password must be at least 6 characters' }, { status: 400 })
      }

      updateData.passwordHash = await bcrypt.hash(newPassword, 10)
    }

    const updatedAgent = await prisma.agent.update({
      where: { id: session.id },
      data: updateData,
      include: { team: true }
    })

    await prisma.agentActivityLog.create({
      data: {
        agentId: session.id,
        action: 'PROFILE_UPDATED',
        details: newPassword ? 'Updated profile details and changed security password' : 'Updated profile information'
      }
    }).catch(() => {})

    return NextResponse.json({
      success: true,
      agent: {
        ...updatedAgent,
        passwordHash: undefined
      }
    })
  } catch (error: any) {
    console.error('Update profile error:', error)
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 })
  }
}
