import { MetadataRoute } from 'next'
import { prisma } from '@/lib/prisma'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://hevanproperty.com'

  const properties = await prisma.property.findMany({
    where: { status: 'approved' },
    select: { slug: true, updatedAt: true },
  })

  const blogs = await prisma.blog.findMany({
    select: { slug: true, updatedAt: true },
  })

  const staticRoutes = [
    '',
    '/buy',
    '/rent',
    '/commercial',
    '/projects',
    '/agents',
    '/about',
    '/contact',
    '/blog',
    '/wishlist',
    '/list-property',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: route === '' ? 1 : 0.8,
  }))

  const propertyRoutes = properties.map((p) => ({
    url: `${baseUrl}/property/${p.slug}`,
    lastModified: p.updatedAt,
    changeFrequency: 'weekly' as const,
    priority: 0.9,
  }))

  const blogRoutes = blogs.map((b) => ({
    url: `${baseUrl}/blog/${b.slug}`,
    lastModified: b.updatedAt,
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }))

  return [...staticRoutes, ...propertyRoutes, ...blogRoutes]
}
