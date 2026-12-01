const BACKEND = process.env.NEXT_PUBLIC_API_URL || 'https://skillsacademy.onrender.com'

export async function GET(_request, context) {
  // Next.js 15 exposes dynamic route params asynchronously.
  const { slug: rawSlug } = await context.params
  const slug = encodeURIComponent(rawSlug || '')
  if (!slug) return new Response('Not found', { status: 404 })
  try {
    const upstream = await fetch(`${BACKEND}/chat/${slug}`, { cache: 'no-store' })
    const html = await upstream.text()
    return new Response(html, {
      status: upstream.status,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    })
  } catch {
    return new Response('The business chat is temporarily unavailable. Please try again later.', { status: 502 })
  }
}
