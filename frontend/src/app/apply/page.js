import Client from './ApplyClient';
import { breadcrumbJsonLd, serializeJsonLd } from '@/lib/structuredData';
import { SITE_URL } from '@/lib/siteMetadata';

export default async function Page({ searchParams }) {
  const query = await searchParams;
  return (
    <>
      <script type="application/ld+json">
        {serializeJsonLd([
          {
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            url: `${SITE_URL}/apply`,
            name: 'Apply | Omoikane Innovations',
          },
          breadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Apply', path: '/apply' },
          ]),
        ])}
      </script>
      <Client key={`${query.dept || ''}:${query.role || ''}`} query={query} />
    </>
  );
}
