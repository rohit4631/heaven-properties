import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { signToken } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  try {
    const { identifier, password } = await request.json()

    if (!identifier || !password) {
      return NextResponse.json({ error: 'Email or mobile number and password are required' }, { status: 400 })
    }

    const cleanIdentifier = identifier.trim().toLowerCase()

    // Find agent by email or phone or agentCode
    const agent = await prisma.agent.findFirst({
      where: {
        OR: [
          { email: cleanIdentifier },
          { phone: identifier.trim() },
          { agentCode: identifier.trim().toUpperCase() }
        ]
      },
      include: {
        team: true
      }
    })

    if (!agent) {
      return NextResponse.json({ error: 'No agent account found with these credentials' }, { status: 401 })
    }

    if (agent.status === 'suspended' || agent.status === 'inactive' || !agent.isActive) {
      return NextResponse.json({ error: 'This agent account has been suspended or deactivated. Please contact management.' }, { status: 403 })
    }

    if (!agent.passwordHash) {
      return NextResponse.json({ error: 'Account credentials not initialized. Contact admin.' }, { status: 401 })
    }

    const match = await bcrypt.compare(password, agent.passwordHash)
    if (!match) {
      return NextResponse.json({ error: 'Invalid password. Please check your credentials.' }, { status: 401 })
    }

    const token = signToken({
      id: agent.id,
      agentCode: agent.agentCode,
      name: agent.name,
      email: agent.email,
      phone: agent.phone,
      role: agent.role,
      teamId: agent.teamId,
      teamName: agent.team?.name || 'General Advisory',
      isAgent: true,
    })

    const cookieStore = cookies()
    cookieStore.set('hevan_agent_session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60,
    })

    // Log activity
    await prisma.agentActivityLog.create({
      data: {
        agentId: agent.id,
        action: 'AGENT_LOGIN',
        details: `Logged in successfully from web portal. Role: ${agent.role}`
      }
    }).catch(() => {})

    return NextResponse.json({
      success: true,
      agent: {
        id: agent.id,
        agentCode: agent.agentCode,
        name: agent.name,
        email: agent.email,
        phone: agent.phone,
        role: agent.role,
        avatar: agent.avatar,
        specialization: agent.specialization,
        team: agent.team?.name || 'General Advisory',
        status: agent.status
      }
    })
  } catch (error: any) {
    console.error('Agent login error:', error)
    return NextResponse.json({ error: 'Internal server error during agent authentication' }, { status: 500 })
  }
}
