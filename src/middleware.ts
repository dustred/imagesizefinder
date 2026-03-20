import createMiddleware from 'next-intl/middleware'
import { NextRequest, NextResponse } from 'next/server'
import { pathnames, locales, localePrefix } from './config'

const intlMiddleware = createMiddleware({
  defaultLocale: 'en',
  locales,
  pathnames,
  localePrefix,
  localeDetection: false,
})

export default async function middleware(
  req: NextRequest
): Promise<ReturnType<typeof intlMiddleware>> {
  try {
    return intlMiddleware(req)
  } catch (error) {
    console.error('Middleware error:', error);
    return NextResponse.redirect(new URL('/', req.url), 301);
  }
}

export const config = {
  matcher: [
    // Enable a redirect to a matching locale at the root
    '/',

    // Set a cookie to remember the previous locale for
    // all requests that have a locale prefix
    '/(en|zh)/:path*',

    // Enable redirects that add missing locales
    // (e.g. `/pathnames` -> `/en/pathnames`)
    '/((?!api|_next/static|_next/image|_vercel|sitemap.xml|ads.txt|robots.txt|favicon.ico|apple-touch-icon.png|fonts/|images/|icons|manifest|.*\\.(?:jpg|jpeg|png|gif|xml|svg|webp|html|ico)$).*)',
  ],
}
