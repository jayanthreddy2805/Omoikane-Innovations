import { NextRequest, NextResponse } from 'next/server';
import { SITE_URL, isIndexable } from '@/lib/siteMetadata';

const CANONICAL_URL = new URL(SITE_URL);

export function proxy(request: NextRequest) {
  const host = request.nextUrl.hostname;
  if (host === 'omoikaneinnovations.com') {
    const target = new URL(request.nextUrl.pathname + request.nextUrl.search, CANONICAL_URL);
    return NextResponse.redirect(target, 308);
  }
  const response = NextResponse.next();
  if (host !== CANONICAL_URL.hostname || !isIndexable) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  }
  return response;
}
export const config = {
  matcher: [
    '/((?!_next/static|_next/image|_vercel/|images/|videos/|flags/|favicon\\.ico|omoikane-logo\\.png|icon\\.png|apple-icon\\.png|opengraph-image\\.png|robots\\.txt|sitemap\\.xml).*)',
  ],
};
