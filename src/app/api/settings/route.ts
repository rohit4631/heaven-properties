import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentAdmin } from '@/lib/auth'

export const dynamic = 'force-dynamic'

const DEFAULT_TERMS = `1. Acceptance of Terms
By accessing and using this platform, you agree to comply with these Terms and Conditions and all applicable real estate regulations.

2. Property Information & Verification
All property listings, floor plans, pricing, and specifications are provided for informational purposes. Buyers and tenants are advised to verify legal titles, RERA registration, and carpet area measurements prior to executing any agreement.

3. Brokerage & Advisory Services
Advisory services, site visits, and transaction facilitation are subject to formal mandate or standard brokerage terms agreed upon between the client and the company.

4. Privacy & Data Protection
Client contact information submitted through enquiries, site visit bookings, or auto-bot consultations is used solely to provide property advisory services and will not be sold to third parties.`

const DEFAULT_PRIVACY = `We respect your privacy. Information collected (name, phone number, email, and property preferences) is used strictly to respond to your property enquiries, schedule site visits, and provide personalized real estate advisory.`

export async function GET() {
  try {
    let settings = await prisma.websiteSetting.findUnique({
      where: { id: 'default' },
    })

    if (!settings) {
      settings = await prisma.websiteSetting.create({
        data: {
          id: 'default',
          termsAndConditions: DEFAULT_TERMS,
          privacyPolicy: DEFAULT_PRIVACY,
        },
      })
    } else if (!settings.termsAndConditions || !settings.privacyPolicy) {
      settings = await prisma.websiteSetting.update({
        where: { id: 'default' },
        data: {
          termsAndConditions: settings.termsAndConditions || DEFAULT_TERMS,
          privacyPolicy: settings.privacyPolicy || DEFAULT_PRIVACY,
        },
      })
    }

    return NextResponse.json({ settings })
  } catch (error: any) {
    console.error('Fetch settings error:', error)
    return NextResponse.json({ error: 'Failed to load website settings' }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const admin = await getCurrentAdmin()
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized admin access' }, { status: 401 })
    }

    const body = await request.json()
    const {
      companyName,
      tagline,
      logoUrl,
      phone,
      whatsappNumber,
      email,
      address,
      officeHours,
      currency,
      currencySymbol,
      facebookUrl,
      instagramUrl,
      linkedinUrl,
      twitterUrl,
      metaTitle,
      metaDesc,
      termsAndConditions,
      privacyPolicy,
    } = body

    const settings = await prisma.websiteSetting.upsert({
      where: { id: 'default' },
      update: {
        ...(companyName !== undefined && { companyName }),
        ...(tagline !== undefined && { tagline }),
        ...(logoUrl !== undefined && { logoUrl }),
        ...(phone !== undefined && { phone }),
        ...(whatsappNumber !== undefined && { whatsappNumber }),
        ...(email !== undefined && { email }),
        ...(address !== undefined && { address }),
        ...(officeHours !== undefined && { officeHours }),
        ...(currency !== undefined && { currency }),
        ...(currencySymbol !== undefined && { currencySymbol }),
        ...(facebookUrl !== undefined && { facebookUrl }),
        ...(instagramUrl !== undefined && { instagramUrl }),
        ...(linkedinUrl !== undefined && { linkedinUrl }),
        ...(twitterUrl !== undefined && { twitterUrl }),
        ...(metaTitle !== undefined && { metaTitle }),
        ...(metaDesc !== undefined && { metaDesc }),
        ...(termsAndConditions !== undefined && { termsAndConditions }),
        ...(privacyPolicy !== undefined && { privacyPolicy }),
      },
      create: {
        id: 'default',
        companyName: companyName || 'Hevan Property',
        tagline: tagline || "Find a Place You'll Love to Call Home",
        logoUrl: logoUrl || '/logo.svg',
        phone: phone || '+91 98200 12345',
        whatsappNumber: whatsappNumber || '+91 98200 12345',
        email: email || 'concierge@hevanproperty.com',
        address: address || 'Tower 4, Level 18, One World Center, Lower Parel, Mumbai, Maharashtra 400013',
        officeHours: officeHours || 'Mon - Sun: 10:00 AM - 7:30 PM IST',
        currency: currency || 'INR',
        currencySymbol: currencySymbol || '₹',
        facebookUrl: facebookUrl || '',
        instagramUrl: instagramUrl || '',
        linkedinUrl: linkedinUrl || '',
        twitterUrl: twitterUrl || '',
        metaTitle: metaTitle || 'Hevan Property | Luxury Real Estate & Management Platform',
        metaDesc: metaDesc || 'Discover premier residential, luxury, and commercial properties across top cities.',
        termsAndConditions: termsAndConditions || DEFAULT_TERMS,
        privacyPolicy: privacyPolicy || DEFAULT_PRIVACY,
      },
    })

    return NextResponse.json({
      success: true,
      settings,
      message: 'Company settings updated successfully.',
    })
  } catch (error: any) {
    console.error('Update settings error:', error)
    return NextResponse.json({ error: 'Failed to update website settings' }, { status: 500 })
  }
}
