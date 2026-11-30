import styles from './page.module.css';
import { ExpertiseSection } from '@/components/features/expertise/ExpertiseSection';
import { TechMarquee } from '@/components/features/expertise/TechMarquee';
import { ExpertiseHero } from '@/components/features/expertise/ExpertiseHero';
import CallToAction from '@/components/shared/CallToAction';
import { expertise } from '@/components/features/expertise/expertiseData';
import { breadcrumbJsonLd, serializeJsonLd, serviceJsonLd } from '@/lib/structuredData';

export default function ExpertisePage() {
  return (
    <div className={styles.container}>
      <script type="application/ld+json">
        {serializeJsonLd([
          ...expertise.map((item) =>
            serviceJsonLd({
              path: `/expertise#${item.id}`,
              name: `${item.title} Systems`,
              serviceType: `${item.title} Engineering`,
              description: item.description,
              capabilities: item.systems,
            }),
          ),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Technology", path: "/expertise" },
          ]),
        ])}
      </script>
      
      {/* Ultra Clean Hero */}
      <ExpertiseHero />

      {/* Scrolling Technologies Marquee */}
      <TechMarquee />

      {/* Main Expertise Presentation */}
      <ExpertiseSection />

      {/* About Us CTA */}
      <CallToAction />

    </div>
  );
}
