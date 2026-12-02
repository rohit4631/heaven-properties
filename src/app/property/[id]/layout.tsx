import type { Metadata } from 'next'
import { prisma } from '@/lib/prisma'

export async function generateMetadata({
  params,
}: {
  params: { id: string }
}): Promise<Metadata> {
  try {
    const property = await prisma.property.findFirst({
      where: {
        OR: [{ id: params.id }, { slug: params.id }],
      },
      include: {
        images: { orderBy: { order: 'asc' }, take: 1 },
      },
    })

    if (!property) {
      return {
        title: 'Property Details | Hevan Property',
      }
    }

    const title = `${property.title}${property.priceDisplay ? ` — ${property.priceDisplay}` : ''} | Hevan Property`
    const description = `${property.bedrooms} BHK ${property.propertyType} in ${property.locality}, ${property.city}. ${property.description?.slice(0, 140) || ''}`
    const imageUrl =
      property.images?.[0]?.url ||
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=85'

    return {
      title,
      description,
      openGraph: {
        title,
        description,
        type: 'website',
        images: [
          {
            url: imageUrl,
            width: 1200,
            height: 630,
            alt: property.title,
          },
        ],
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        images: [imageUrl],
      },
    }
  } catch {
    return {
      title: 'Property Details | Hevan Property',
    }
  }
}

export default function PropertyDetailLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}
