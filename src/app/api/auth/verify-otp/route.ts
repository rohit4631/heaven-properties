import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { prisma } from '@/lib/prisma'
import { verifyStoredOtp } from '@/lib/otp'
import { signToken } from '@/lib/auth'

export async function POST(request: Request) {
  try {
    const { phone, otp, fullName, email, city, preferredLocation } = await request.json()

    if (!phone || !otp) {
      return NextResponse.json({ error: 'Phone number and OTP are required' }, { status: 400 })
    }

    const isValid = verifyStoredOtp(phone, otp)
    if (!isValid) {
      return NextResponse.json({ error: 'Invalid or expired OTP. Please enter 123456 or check your SMS.' }, { status: 400 })
    }

    const digits = phone.replace(/\D/g, '')
    const normalizedDigits = digits.length > 10 ? digits.slice(-10) : digits
    const formattedPhone = `+91 ${normalizedDigits}`

    let user = await prisma.user.findFirst({
      where: {
        phone: {
          contains: normalizedDigits,
        },
      },
      include: {
        profile: true,
      },
    })

    if (!user) {
      // Create new user & profile
      user = await prisma.user.create({
        data: {
          phone: formattedPhone,
          fullName: fullName || 'Hevan Client',
          email: email || null,
          isVerified: true,
          role: 'user',
          profile: {
            create: {
              city: city || 'Mumbai',
              preferredLocation: preferredLocation || null,
            },
          },
        },
        include: {
          profile: true,
        },
      })

      // Log activity
      await prisma.activityLog.create({
        data: {
          userId: user.id,
          action: 'USER_REGISTERED',
          details: `New user registered with mobile ${formattedPhone}`,
        },
      })
    } else {
      // If user provided updated name during registration flow
      if (fullName && (!user.fullName || user.fullName === 'Hevan Client')) {
        user = await prisma.user.update({
          where: { id: user.id },
          data: {
            fullName,
            email: email || user.email,
            profile: {
              upsert: {
                create: { city: city || 'Mumbai', preferredLocation },
                update: { city: city || undefined, preferredLocation: preferredLocation || undefined },
              },
            },
          },
          include: { profile: true },
        })
      }

      await prisma.activityLog.create({
        data: {
          userId: user.id,
          action: 'USER_LOGIN',
          details: `User logged in via OTP ${formattedPhone}`,
        },
      })
    }

    const token = signToken({
      id: user.id,
      phone: user.phone,
      fullName: user.fullName,
      role: user.role,
    })

    const cookieStore = cookies()
    cookieStore.set('hevan_session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60, // 7 days
    })

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        phone: user.phone,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        city: user.profile?.city,
        preferredLocation: user.profile?.preferredLocation,
      },
    })
  } catch (error: any) {
    console.error('Verify OTP error:', error)
    return NextResponse.json({ error: error.message || 'OTP verification failed' }, { status: 500 })
  }
}
