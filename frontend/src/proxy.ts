import { NextRequest, NextResponse } from 'next/server';
import { SITE_URL, isIndexable } from '@/lib/siteMetadata';
import { resolveMarkdownForPath, wantsMarkdownResponse } from '@/lib/markdownPages';

const CANONICAL_URL = new URL(SITE_URL);

export function proxy(request: NextRequest) {
  const host = request.nextUrl.hostname;
  if (host === 'omoikaneinnovations.com') {
    const target = new URL(request.nextUrl.pathname + request.nextUrl.search, CANONICAL_URL);
    return NextResponse.redirect(target, 308);
  }

  const pathname = request.nextUrl.pathname;
  const shouldNoindex = host !== CANONICAL_URL.hostname || !isIndexable;
  const isRscOrPrefetch =
    Boolean(request.headers.get('rsc')) ||
    Boolean(request.headers.get('next-router-prefetch')) ||
    Boolean(request.headers.get('next-router-state-tree'));

  if (
    !isRscOrPrefetch &&
    !pathname.startsWith('/leadership') &&
    !pathname.startsWith('/admin') &&
    !pathname.startsWith('/api') &&
    wantsMarkdownResponse(request.headers.get('accept'))
  ) {
    const { status, markdown } = resolveMarkdownForPath(pathname);
    const headers: Record<string, string> = {
      'Content-Type': 'text/markdown; charset=utf-8',
      Vary: 'Accept',
    };
    if (shouldNoindex || status === 404) {
      headers['X-Robots-Tag'] = 'noindex, nofollow';
    }
    return new NextResponse(markdown, { status, headers });
  }

  const response = NextResponse.next();
  const existingVary = response.headers.get('Vary');
  if (!existingVary) {
    response.headers.set('Vary', 'Accept');
  } else if (!existingVary.toLowerCase().includes('accept')) {
    response.headers.set('Vary', `${existingVary}, Accept`);
  }
  if (shouldNoindex) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  }
  return response;
}
export const config = {
  matcher: [
    '/((?!_next/static|_next/image|_vercel/|images/|videos/|flags/|favicon\\.ico|omoikane-logo\\.png|icon\\.png|apple-icon\\.png|opengraph-image\\.png|robots\\.txt|sitemap\\.xml|llms\\.txt).*)',
  ],
};
