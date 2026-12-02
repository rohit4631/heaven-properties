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

    const teams = await prisma.agentTeam.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        members: {
          select: {
            id: true,
            agentCode: true,
            name: true,
            email: true,
            phone: true,
            role: true,
            status: true,
            avatar: true,
          }
        }
      }
    })

    return NextResponse.json({ teams })
  } catch (error: any) {
    console.error('Admin get teams error:', error)
    return NextResponse.json({ error: 'Failed to retrieve teams' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const admin = await getCurrentAdmin()
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized admin access' }, { status: 401 })
    }

    const body = await request.json()
    const { name, department, city, description, teamLeaderId } = body

    if (!name) {
      return NextResponse.json({ error: 'Team name is required' }, { status: 400 })
    }

    const existing = await prisma.agentTeam.findUnique({
      where: { name: name.trim() }
    })

    if (existing) {
      return NextResponse.json({ error: 'A team with this name already exists' }, { status: 409 })
    }

    const team = await prisma.agentTeam.create({
      data: {
        name: name.trim(),
        department: department || 'Residential',
        city: city || 'Mumbai',
        description: description || null,
        teamLeaderId: teamLeaderId || null,
      }
    })

    return NextResponse.json({ success: true, team })
  } catch (error: any) {
    console.error('Admin create team error:', error)
    return NextResponse.json({ error: 'Failed to create team' }, { status: 500 })
  }
}
