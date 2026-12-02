import React from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { Clock, ArrowLeft, Share2, Tag, ArrowRight } from 'lucide-react'

export const revalidate = 0

export default async function BlogDetailPage({ params }: { params: { slug: string } }) {
  const blog = await prisma.blog.findUnique({
    where: { slug: params.slug },
    include: { category: true },
  })

  if (!blog) {
    notFound()
  }

  // Related articles
  const related = await prisma.blog.findMany({
    where: {
      id: { not: blog.id },
    },
    take: 2,
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div className="bg-background-alt min-h-screen py-8 sm:py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Link */}
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted hover:text-primary transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Articles</span>
        </Link>

        {/* Article Container */}
        <article className="bg-white rounded-3xl border border-border p-6 sm:p-12 shadow-sm space-y-8">
          {/* Header */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="px-2.5 py-1 bg-[#F5F5F5] text-charcoal text-[11px] font-bold uppercase rounded-md">
                {blog.category?.name || 'Intelligence'}
              </span>
              <span className="text-xs text-muted flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {blog.readTime}
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold font-sans text-primary leading-tight">
              {blog.title}
            </h1>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-border text-xs text-muted">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-primary text-white flex items-center justify-center font-bold text-xs uppercase">
                  {blog.author.charAt(0)}
                </div>
                <div>
                  <p className="font-bold text-charcoal">{blog.author}</p>
                  <p className="text-[11px] text-muted">Hevan Property Advisory</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <span>{new Date(blog.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                <button
                  onClick={() => {}}
                  className="p-2 rounded-full border border-border hover:bg-[#F5F5F5] text-charcoal flex items-center gap-1.5"
                  title="Share article"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Share</span>
                </button>
              </div>
            </div>
          </div>

          {/* Cover Image */}
          <div className="aspect-[16/9] rounded-2xl overflow-hidden bg-black">
            <img src={blog.coverImage} alt={blog.title} className="w-full h-full object-cover" />
          </div>

          {/* Excerpt Lead */}
          <p className="text-sm sm:text-base font-medium text-charcoal leading-relaxed border-l-2 border-primary pl-4 py-1 italic bg-[#F9F9F9] rounded-r-xl">
            {blog.excerpt}
          </p>

          {/* Content Body */}
          <div className="text-xs sm:text-sm text-charcoal leading-relaxed space-y-6 whitespace-pre-line font-light">
            {blog.content}
          </div>

          {/* Tags */}
          {blog.tags && (
            <div className="pt-6 border-t border-border flex flex-wrap items-center gap-2">
              <Tag className="w-3.5 h-3.5 text-muted" />
              {blog.tags.split(',').map((tag, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 bg-[#F5F5F5] text-muted text-xs rounded-md"
                >
                  #{tag.trim()}
                </span>
              ))}
            </div>
          )}
        </article>

        {/* Related Articles */}
        {related.length > 0 && (
          <div className="mt-12">
            <h3 className="text-lg sm:text-xl font-bold font-sans text-primary mb-5">
              Recommended Reading
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {related.map((r) => (
                <Link
                  key={r.id}
                  href={`/blog/${r.slug}`}
                  className="bg-white rounded-2xl border border-border p-5 hover-lift shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <h4 className="text-sm font-bold text-charcoal line-clamp-2 hover:text-black transition-colors">
                      {r.title}
                    </h4>
                    <p className="text-xs text-muted mt-2 line-clamp-2 font-light">{r.excerpt}</p>
                  </div>
                  <span className="text-xs font-semibold text-primary mt-4 flex items-center gap-1">
                    Read Story <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
