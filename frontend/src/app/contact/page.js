import Client from './ContactClient';
import { breadcrumbJsonLd, serializeJsonLd } from '@/lib/structuredData';
import { SITE_URL } from '@/lib/siteMetadata';

export default function Page() {
  return (
    <>
      <script type="application/ld+json">
        {serializeJsonLd([
          {
            '@context': 'https://schema.org',
            '@type': 'ContactPage',
            url: `${SITE_URL}/contact`,
            name: 'Contact Omoikane Innovations',
          },
          breadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Contact', path: '/contact' },
          ]),
        ])}
      </script>
      <Client />
    </>
  );
}
