import React from 'react'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { Clock, ArrowRight } from 'lucide-react'

export const revalidate = 0

export default async function BlogPage() {
  const [blogs, categories] = await Promise.all([
    prisma.blog.findMany({
      orderBy: { createdAt: 'desc' },
      include: { category: true },
    }),
    prisma.blogCategory.findMany({
      include: { _count: { select: { blogs: true } } },
    }),
  ])

  const featured = blogs.find((b) => b.isFeatured) || blogs[0]
  const restBlogs = blogs.filter((b) => b.id !== featured?.id)

  return (
    <div className="bg-background-alt min-h-screen py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Breadcrumbs & Title */}
        <div className="mb-10 text-center max-w-3xl mx-auto">
          <div className="flex items-center justify-center gap-2 text-xs text-muted mb-2 font-medium">
            <Link href="/" className="hover:text-primary">Home</Link>
            <span>/</span>
            <span className="text-primary font-semibold">Real Estate Insights</span>
          </div>
          <span className="text-[11px] font-bold text-muted uppercase tracking-widest block mb-1">
            Hevan Journal
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold font-sans text-primary">
            Real Estate Insights & Wealth Intelligence
          </h1>
          <p className="text-xs sm:text-sm text-muted mt-2 font-light leading-relaxed">
            Executive perspectives on prime residential appreciation, Grade-A commercial yields, architectural mastery, and RERA regulatory trends.
          </p>
        </div>

        {/* Featured Story */}
        {featured && (
          <div className="bg-white rounded-3xl border border-border overflow-hidden hover-lift shadow-sm mb-12 grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-7 aspect-[16/10] lg:aspect-auto overflow-hidden bg-black">
              <img
                src={featured.coverImage}
                alt={featured.title}
                className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
              />
            </div>
            <div className="lg:col-span-5 p-6 sm:p-10 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="px-2.5 py-1 bg-[#F5F5F5] text-charcoal text-[11px] font-bold uppercase rounded-md">
                    {featured.category?.name || 'Feature Article'}
                  </span>
                  <span className="text-xs text-muted flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {featured.readTime}
                  </span>
                </div>
                <Link href={`/blog/${featured.slug}`}>
                  <h2 className="text-xl sm:text-2xl font-bold font-sans text-primary hover:text-black transition-colors">
                    {featured.title}
                  </h2>
                </Link>
                <p className="text-xs sm:text-sm text-charcoal mt-3 leading-relaxed line-clamp-4 font-light">
                  {featured.excerpt}
                </p>
              </div>

              <div className="mt-8 pt-5 border-t border-border flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold text-xs uppercase">
                    {featured.author.charAt(0)}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-charcoal">{featured.author}</p>
                    <p className="text-[10px] text-muted">{new Date(featured.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                  </div>
                </div>

                <Link
                  href={`/blog/${featured.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-muted transition-colors"
                >
                  <span>Read Article</span>
                  <ArrowRight className="w-4 h-4 stroke-[2]" />
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Other Stories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {restBlogs.map((blog) => (
            <Link
              key={blog.id}
              href={`/blog/${blog.slug}`}
              className="group bg-white rounded-2xl border border-border overflow-hidden hover-lift shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[16/10] overflow-hidden bg-[#F7F7F7]">
                  <img
                    src={blog.coverImage}
                    alt={blog.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-5">
                  <div className="flex items-center gap-2 text-xs text-muted mb-2">
                    <span className="text-charcoal font-semibold">{blog.category?.name}</span>
                    <span>•</span>
                    <span>{blog.readTime}</span>
                  </div>
                  <h3 className="text-base font-bold text-charcoal group-hover:text-black transition-colors line-clamp-2">
                    {blog.title}
                  </h3>
                  <p className="text-xs text-muted mt-2 line-clamp-3 leading-relaxed font-light">
                    {blog.excerpt}
                  </p>
                </div>
              </div>

              <div className="p-5 pt-0 border-t border-border mt-3 flex items-center justify-between text-xs text-muted">
                <span>{blog.author}</span>
                <span className="font-semibold text-primary flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  Read Full <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
