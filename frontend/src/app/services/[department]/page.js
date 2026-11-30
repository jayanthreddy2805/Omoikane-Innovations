import { pageMetadata } from "@/lib/siteMetadata";
import { SERVICES } from "@/data/services";
import { breadcrumbJsonLd, serializeJsonLd, serviceJsonLd } from "@/lib/structuredData";
import Link from "@/components/shared/IntentLink";
import { notFound } from "next/navigation";
import styles from "./page.module.css";

const SERVICE_DEPARTMENTS = ['software', 'electrical', 'mechanical'];

export const dynamicParams = false;

export function generateStaticParams() {
  return SERVICE_DEPARTMENTS.map((department) => ({ department }));
}

export async function generateMetadata({ params }) {
  const { department } = await params;
  const service = SERVICES[department];
  if (!service) return {};
  return pageMetadata(`/services/${department}`, `${service.title} Services | Omoikane Innovations`, service.summary);
}

export default async function DepartmentService({ params }) {
  const { department } = await params;
  const service = SERVICES[department];
  if (!service) notFound();

  return (
    <div className={styles.container}>
      <script type="application/ld+json">
        {serializeJsonLd([
          serviceJsonLd({
            path: `/services/${department}`,
            name: `${service.title} Services`,
            serviceType: service.title,
            description: service.summary,
            capabilities: service.capabilities,
          }),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: `${service.title} Services`, path: `/services/${department}` },
          ]),
        ])}
      </script>
      <header className={styles.pageHeader}>
        <p className={styles.eyebrow} data-type-role="eyebrow">CAPABILITY AREA</p>
        <h1 className={styles.title}>{service.title} <span className={styles.accent}>SERVICES</span></h1>
        <div className={styles.divider} />
        <p className={styles.subtitle}>{service.summary}</p>
      </header>

      <section className={styles.capabilitySection} aria-labelledby="capability-heading">
        <h2 id="capability-heading" className={styles.sectionTitle} data-type-role="sectionTitle">Core capability</h2>
        <ul className={styles.capabilityList}>
          {service.capabilities.map((capability) => <li key={capability}>{capability}</li>)}
        </ul>
      </section>

      <div className={styles.contactSection}>
        <div className={styles.formContainer}>
          <h2 className={styles.sectionTitle} data-type-role="sectionTitle">Discuss your requirement</h2>
          <p className={styles.formDesc}>Share the platform, interfaces and operating conditions with our {service.title.toLowerCase()} team.</p>
          <Link href={`/contact?subject=${encodeURIComponent(`${service.title} services`)}#contact-form`} className={styles.submitBtn}>
            Contact the {service.title} team <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
