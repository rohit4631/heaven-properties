import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { generateAndStoreOtp } from '@/lib/otp'

export async function POST(request: Request) {
  try {
    const { phone } = await request.json()
    if (!phone) {
      return NextResponse.json({ error: 'Phone number is required' }, { status: 400 })
    }

    // Indian phone number validation
    const digits = phone.replace(/\D/g, '')
    const normalizedDigits = digits.length > 10 ? digits.slice(-10) : digits
    if (normalizedDigits.length !== 10) {
      return NextResponse.json({ error: 'Please enter a valid 10-digit Indian mobile number' }, { status: 400 })
    }

    const formattedPhone = `+91 ${normalizedDigits}`
    const otp = generateAndStoreOtp(formattedPhone)

    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        phone: {
          contains: normalizedDigits,
        },
      },
      include: {
        profile: true,
      },
    })

    console.log(`[SMS AUTH] Generated OTP for ${formattedPhone}: ${otp}`)

    return NextResponse.json({
      success: true,
      phone: formattedPhone,
      isExistingUser: !!existingUser,
      user: existingUser
        ? {
            id: existingUser.id,
            phone: existingUser.phone,
            fullName: existingUser.fullName,
            email: existingUser.email,
            role: existingUser.role,
            city: existingUser.profile?.city,
            preferredLocation: existingUser.profile?.preferredLocation,
          }
        : null,
      message: `OTP sent to ${formattedPhone}`,
      // Dev helper for seamless browser testing:
      devOtp: otp,
    })
  } catch (error: any) {
    console.error('Send OTP error:', error)
    return NextResponse.json({ error: 'Failed to send OTP' }, { status: 500 })
  }
}
