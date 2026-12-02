import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { getCurrentAdmin } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  try {
    const admin = await getCurrentAdmin()
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized admin access' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const teamId = searchParams.get('teamId')
    const role = searchParams.get('role')
    const search = searchParams.get('search')

    const where: any = {}

    if (status && status !== 'all') {
      where.status = status
    }
    if (teamId && teamId !== 'all') {
      where.teamId = teamId
    }
    if (role && role !== 'all') {
      where.role = role
    }
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { email: { contains: search } },
        { phone: { contains: search } },
        { agentCode: { contains: search } },
      ]
    }

    const agents = await prisma.agent.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        team: true,
        _count: {
          select: {
            leads: true,
            properties: true,
            appointments: true,
            tasks: true,
            deals: true,
            commissions: true,
          }
        },
        deals: {
          where: { dealStage: 'Deal Completed', approvalStatus: 'Approved' },
          select: { dealAmount: true }
        }
      }
    })

    // Compute sales values
    const enrichedAgents = agents.map((agent) => {
      const salesValue = agent.deals.reduce((sum, d) => sum + d.dealAmount, 0)
      return {
        id: agent.id,
        agentCode: agent.agentCode || `AGT-${agent.id.slice(0, 4)}`,
        name: agent.name,
        email: agent.email,
        phone: agent.phone,
        avatar: agent.avatar,
        role: agent.role,
        status: agent.status,
        specialization: agent.specialization,
        location: agent.location,
        teamName: agent.team?.name || 'Unassigned',
        teamId: agent.teamId,
        experience: agent.experience,
        rating: agent.rating,
        leadsCount: agent._count.leads,
        propertiesCount: agent._count.properties,
        dealsCount: agent._count.deals,
        salesValue,
        joinedDate: agent.createdAt.toISOString().split('T')[0],
      }
    })

    return NextResponse.json({ agents: enrichedAgents })
  } catch (error: any) {
    console.error('Fetch admin agents error:', error)
    return NextResponse.json({ error: 'Failed to retrieve agents list' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const admin = await getCurrentAdmin()
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized admin access' }, { status: 401 })
    }

    const body = await request.json()
    const {
      name,
      email,
      phone,
      role,
      specialization,
      location,
      city,
      state,
      address,
      experience,
      teamId,
      languages,
      reraNumber,
      password,
      status,
      bio,
    } = body

    if (!name || !email || !phone) {
      return NextResponse.json({ error: 'Name, email, and mobile number are mandatory' }, { status: 400 })
    }

    // Check duplicate email or phone
    const existing = await prisma.agent.findFirst({
      where: {
        OR: [
          { email: email.trim().toLowerCase() },
          { phone: phone.trim() }
        ]
      }
    })

    if (existing) {
      return NextResponse.json({ error: 'An agent with this email or mobile number already exists' }, { status: 409 })
    }

    // Generate unique Agent ID
    const count = await prisma.agent.count()
    const agentCode = `AGT-${String(1001 + count)}`

    // Hash initial password (default: agent123 if not provided)
    const initialPassword = password || 'agent123'
    const passwordHash = await bcrypt.hash(initialPassword, 10)

    const agent = await prisma.agent.create({
      data: {
        agentCode,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        passwordHash,
        role: role || 'Junior Agent',
        status: status || 'active',
        specialization: specialization || 'Residential Luxury',
        location: location || city || 'Mumbai',
        city: city || 'Mumbai',
        state: state || 'Maharashtra',
        address: address || null,
        experience: parseInt(experience) || 2,
        teamId: teamId || null,
        languages: languages || 'English, Hindi',
        reraNumber: reraNumber || null,
        bio: bio || `${name} is an authorized luxury real estate advisor with Hevan Property.`,
        isVerified: true,
        isActive: status !== 'inactive' && status !== 'suspended',
      },
      include: {
        team: true
      }
    })

    // Log admin activity
    await prisma.activityLog.create({
      data: {
        action: 'AGENT_CREATED',
        details: `Created new agent ${agent.name} (${agentCode}) by admin ${admin.name || admin.email}.`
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
        status: agent.status,
      }
    })
  } catch (error: any) {
    console.error('Create agent error:', error)
    return NextResponse.json({ error: 'Failed to create agent record' }, { status: 500 })
  }
}
