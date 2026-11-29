import { NextRequest, NextResponse } from 'next/server';
import { SITE_URL, isIndexable } from '@/lib/siteMetadata';
export function proxy(request: NextRequest) {
  const host = request.nextUrl.hostname;
  const canonical = new URL(SITE_URL);
  if (host === 'omoikaneinnovations.com') {
    const target = new URL(request.nextUrl.pathname + request.nextUrl.search, canonical);
    return NextResponse.redirect(target, 308);
  }
  const response = NextResponse.next();
  if (host !== canonical.hostname || !isIndexable) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  }
  return response;
}
export const config = {
  matcher: [
    '/((?!_next/static|_next/image|images/|videos/|flags/|favicon\\.ico|omoikane-logo\\.png|icon\\.png|opengraph-image\\.png|robots\\.txt|sitemap\\.xml).*)',
  ],
};
