/**
 * Optimizes Unsplash image URLs by requesting WebP format and an appropriate width/quality.
 * Non-Unsplash URLs (e.g. local /uploads/ or custom URLs) are returned unchanged.
 */
export function optimizeImageUrl(
  url: string | null | undefined,
  width = 800,
  quality = 75
): string {
  if (!url) return ''
  if (!url.includes('images.unsplash.com')) return url
  try {
    const parsed = new URL(url)
    parsed.searchParams.set('auto', 'format')
    parsed.searchParams.set('fit', 'crop')
    parsed.searchParams.set('w', String(width))
    parsed.searchParams.set('q', String(quality))
    parsed.searchParams.set('fm', 'webp')
    return parsed.toString()
  } catch {
    return url
  }
}
