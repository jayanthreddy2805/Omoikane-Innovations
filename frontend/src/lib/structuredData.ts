import { SITE_URL } from "./siteMetadata";
import { socialLinks } from "./socialLinks";

export const ORGANIZATION_ID = "https://www.omoikaneinnovations.com/#organization";

const POSTAL_ADDRESS = {
  "@type": "PostalAddress",
  addressLocality: "Bengaluru",
  addressRegion: "Karnataka",
  addressCountry: "IN",
};

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: "Omoikane Innovations",
    url: "https://www.omoikaneinnovations.com",
    logo: "https://www.omoikaneinnovations.com/omoikane-logo.png",
    description:
      "Omoikane Innovations designs and builds autonomous UAV systems, flight controllers, high-current electronic speed controllers, GNSS positioning modules, and RF communication systems for aerospace, defense, and industrial applications.",
    knowsAbout: [
      "Autonomous UAV Systems",
      "Flight Controllers",
      "Electronic Speed Controllers",
      "GNSS Positioning Modules",
      "RF Telemetry Systems",
      "Aerospace and Defense Embedded Engineering",
    ],
    address: POSTAL_ADDRESS,
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "technical enquiries",
        email: "info@omoikaneinnovations.com",
        telephone: "+91-8861035848",
        areaServed: "IN",
        availableLanguage: ["English"],
      },
      {
        "@type": "ContactPoint",
        contactType: "business development",
        email: "bd@omoikaneinnovations.com",
        telephone: "+91-9353627825",
        areaServed: "IN",
        availableLanguage: ["English"],
      },
    ],
    sameAs: [socialLinks.linkedin],
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: "Omoikane Innovations",
    description:
      "Designing and developing mission-critical products, autonomous systems, and embedded solutions for aerospace, defense, and industrial applications.",
    publisher: { "@id": ORGANIZATION_ID },
  };
}

export function breadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}

export function productCollectionJsonLd(
  products: Array<{ id: string; title: string; description: string; engineering: string; images: { main: string } }>,
) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${SITE_URL}/work#collection`,
    url: `${SITE_URL}/work`,
    name: "Products & Systems | Omoikane Innovations",
    description:
      "Flight controllers, 4-in-1 electronic speed controllers, GNSS positioning modules, and RF communication systems designed by Omoikane Innovations.",
    mainEntity: {
      "@type": "ItemList",
      itemListElement: products.map((product, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "Product",
          "@id": `${SITE_URL}/work#${product.id}`,
          url: `${SITE_URL}/work#${product.id}`,
          name: product.title,
          description: `${product.description} ${product.engineering}`,
          image: `${SITE_URL}${product.images.main}`,
          brand: { "@id": ORGANIZATION_ID },
          manufacturer: { "@id": ORGANIZATION_ID },
        },
      })),
    },
  };
}

export function serviceJsonLd(params: {
  path: string;
  name: string;
  serviceType: string;
  description: string;
  capabilities?: string[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${SITE_URL}${params.path}#service`,
    url: `${SITE_URL}${params.path}`,
    name: params.name,
    serviceType: params.serviceType,
    description: params.description,
    provider: { "@id": ORGANIZATION_ID },
    areaServed: {
      "@type": "Country",
      name: "India",
    },
    ...(params.capabilities?.length
      ? {
          hasOfferCatalog: {
            "@type": "OfferCatalog",
            name: `${params.name} Capabilities`,
            itemListElement: params.capabilities.map((cap) => ({
              "@type": "Offer",
              itemOffered: {
                "@type": "Service",
                name: cap,
              },
            })),
          },
        }
      : {}),
  };
}

export function careerDepartmentJsonLd(params: {
  path: string;
  departmentName: string;
  roles: Array<{ id: string; title: string; subtitle: string; description: string; tech: string[] }>;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${params.departmentName} Roles at Omoikane Innovations`,
    itemListElement: params.roles.map((role, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "JobPosting",
        title: role.title,
        description: `${role.description}. Key skills: ${role.tech.join(", ")}.`,
        occupationalCategory: role.subtitle,
        skills: role.tech.join(", "),
        url: `${SITE_URL}${params.path}#${role.id}`,
        hiringOrganization: {
          "@id": ORGANIZATION_ID,
          name: "Omoikane Innovations",
          sameAs: "https://www.omoikaneinnovations.com",
        },
        jobLocation: {
          "@type": "Place",
          address: POSTAL_ADDRESS,
        },
      },
    })),
  };
}

