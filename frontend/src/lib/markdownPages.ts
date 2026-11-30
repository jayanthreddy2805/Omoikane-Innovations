import { products } from "@/data/products";
import { SERVICES } from "@/data/services";
import { CAREER_DEPARTMENTS } from "@/data/careers";
import { expertise } from "@/components/features/expertise/expertiseData";
import { SITE_URL } from "./siteMetadata";

type MarkdownEntry = {
  title: string;
  path: string;
  body: string;
};

function stripHtmlBreaks(value: string): string {
  return value.replace(/<br\s*\/?>/gi, " ").replace(/\s+/g, " ").trim();
}

function buildPageMap(): Record<string, MarkdownEntry> {
  const productLinks = products
    .map((p) => `- **${p.title}**: ${p.description} (${SITE_URL}/work#${p.id})`)
    .join("\n");

  const homeBody = `# Omoikane Innovations

> Autonomous Systems, Embedded Avionics & Mission-Critical Engineering — Bengaluru, India

Omoikane Innovations designs and builds precision autonomous platforms, avionics, propulsion electronics, GNSS modules, and RF communication systems for aerospace, defense, and industrial applications.

## Focused Domains

- **Aerospace**: Flight controllers, propulsion electronics, GNSS navigation, and UAV systems.
- **Defense**: Secure datalinks, ruggedized embedded electronics, and autonomous surveillance platforms.
- **Automotive**: Precision control electronics and vehicle systems integration.
- **Railways**: Industrial-grade embedded hardware and reliable positioning architectures.

## Products & Systems

${productLinks}

## Navigation

- [Technology & Capabilities](${SITE_URL}/expertise)
- [Products & Systems](${SITE_URL}/work)
- [About Omoikane Innovations](${SITE_URL}/about)
- [Software Engineering Services](${SITE_URL}/services/software)
- [Electrical Engineering Services](${SITE_URL}/services/electrical)
- [Mechanical Engineering Services](${SITE_URL}/services/mechanical)
- [Careers](${SITE_URL}/careers/software)
- [Contact](${SITE_URL}/contact)
- [Machine-Readable Site Index (/llms.txt)](${SITE_URL}/llms.txt)
`;

  const workBody = `# Products & Systems — Omoikane Innovations

Engineered hardware architectures spanning UAV flight control, high-current motor drives, precision GNSS positioning, and mission communications.

${products
  .map(
    (p) => `## ${p.number}. ${p.title}

${p.description}

${p.engineering}

**Technical Considerations:**
${[...p.considerationsCol1, ...p.considerationsCol2].map((c) => `- ${c}`).join("\n")}

[Enquire about ${p.inquireSubject}](${SITE_URL}/contact?subject=${encodeURIComponent(p.inquireSubject)}#contact-form)
`,
  )
  .join("\n")}
`;

  const expertiseBody = `# Technology & Capabilities — Omoikane Innovations

Built for real-world systems. Engineering across aerospace and defense platforms where performance, precision, and reliability are mission-critical.

${expertise
  .map(
    (item) => `## ${item.title}

${item.description}

${item.systems.map((sys) => `- ${sys}`).join("\n")}
`,
  )
  .join("\n")}
## Engineering Services

${(Object.entries(SERVICES) as Array<[string, (typeof SERVICES)["software"]]>)
  .map(([slug, svc]) => `- [${svc.title}](${SITE_URL}/services/${slug}): ${svc.summary}`)
  .join("\n")}
`;

  const aboutBody = `# About Omoikane Innovations

> Autonomous Systems, Embedded Electronics & Precision Robotics — Bengaluru, India

Omoikane Innovations engineers mission-critical autonomous systems, avionics hardware, and reliable software architectures built for demanding real-world environments.

## Credentials & Compliance Focus

- **ISO 9001:2015**: Quality management system standards and process discipline.
- **MSME**: Registration within the Micro, Small & Medium Enterprises sector.
- **Startup India**: Recognized participant supporting indigenous deep-tech engineering.
- **Startup Karnataka**: Government of Karnataka innovation ecosystem participant.

## Contact

- Location: Bengaluru, Karnataka, India
- General & Technical Enquiries: info@omoikaneinnovations.com | +91-8861035848
- Business Development: bd@omoikaneinnovations.com | +91-9353627825
- [Contact Form](${SITE_URL}/contact)
`;

  const contactBody = `# Contact Omoikane Innovations

Connect with our engineering and business development teams regarding flight controllers, propulsion hardware, GNSS, RF communications, or custom platform requirements.

- **Office Hours**: Monday-Friday, 9:00 am - 6:00 pm IST
- **Location**: Bengaluru, Karnataka, India
- **Email**: info@omoikaneinnovations.com (general/technical), bd@omoikaneinnovations.com (business development)
- **Phone**: +91-8861035848, +91-9353627825
- **Online Enquiry Form**: ${SITE_URL}/contact#contact-form
`;

  const applyBody = `# Careers Application — Omoikane Innovations

Apply for Software Development, Mechanical Engineering, or Electrical Engineering roles at Omoikane Innovations in Bengaluru, India.

- [Software Roles](${SITE_URL}/careers/software)
- [Mechanical Roles](${SITE_URL}/careers/mechanical)
- [Electrical Roles](${SITE_URL}/careers/electrical)
- [Application Portal](${SITE_URL}/apply)
`;

  const privacyBody = `# Privacy Notice — Omoikane Innovations

Explains what information Omoikane Innovations collects through contact enquiries, job applications, optional newsletter sign-ups, and optional cookie consent preferences.

For data requests or questions, email info@omoikaneinnovations.com or see ${SITE_URL}/terms.
`;

  const termsBody = `# Website Terms — Omoikane Innovations

Terms governing public use of omoikaneinnovations.com. Website technical profiles describe general capabilities and are subject to project-specific written specifications and validation.

Contact: info@omoikaneinnovations.com | ${SITE_URL}/privacy
`;

  const map: Record<string, MarkdownEntry> = {
    "/": { title: "Omoikane Innovations", path: "/", body: homeBody },
    "/work": { title: "Products & Systems | Omoikane Innovations", path: "/work", body: workBody },
    "/expertise": { title: "Technology | Omoikane Innovations", path: "/expertise", body: expertiseBody },
    "/about": { title: "About | Omoikane Innovations", path: "/about", body: aboutBody },
    "/contact": { title: "Contact | Omoikane Innovations", path: "/contact", body: contactBody },
    "/apply": { title: "Apply | Omoikane Innovations", path: "/apply", body: applyBody },
    "/privacy": { title: "Privacy Notice | Omoikane Innovations", path: "/privacy", body: privacyBody },
    "/terms": { title: "Website Terms | Omoikane Innovations", path: "/terms", body: termsBody },
  };

  (Object.entries(SERVICES) as Array<[keyof typeof SERVICES, (typeof SERVICES)["software"]]>).forEach(
    ([slug, svc]) => {
      map[`/services/${slug}`] = {
        title: `${svc.title} Services | Omoikane Innovations`,
        path: `/services/${slug}`,
        body: `# ${svc.title} Services — Omoikane Innovations

${svc.summary}

## Core Capabilities

${svc.capabilities.map((cap) => `- ${cap}`).join("\n")}

[Contact the ${svc.title} team](${SITE_URL}/contact?subject=${encodeURIComponent(`${svc.title} services`)}#contact-form)
`,
      };
    },
  );

  (Object.entries(CAREER_DEPARTMENTS) as Array<[keyof typeof CAREER_DEPARTMENTS, (typeof CAREER_DEPARTMENTS)["software"]]>).forEach(
    ([dept, data]) => {
      map[`/careers/${dept}`] = {
        title: `${data.eyebrow} Careers | Omoikane Innovations`,
        path: `/careers/${dept}`,
        body: `# ${data.eyebrow} Careers — Omoikane Innovations

${stripHtmlBreaks(data.headline)} — ${stripHtmlBreaks(data.heroSub)}

## Open Engineering Profiles (Bengaluru, India)

${data.roles
  .map(
    (role) => `### ${role.number}. ${role.title} (${role.subtitle})

${role.description}

**Core Technologies & Focus:**
${role.tech.map((t) => `- ${t}`).join("\n")}

[Apply for ${role.title}](${SITE_URL}/apply?dept=${dept}&role=${encodeURIComponent(role.title)})
`,
  )
  .join("\n")}
`,
      };
    },
  );

  return map;
}

const MARKDOWN_PAGES = buildPageMap();

function parseQuality(paramString: string | undefined): number {
  if (!paramString) return 1;
  const qMatch = paramString.match(/(?:^|;)\s*q=([0-9.]+)/i);
  if (!qMatch) return 1;
  const q = Number.parseFloat(qMatch[1]);
  return Number.isFinite(q) ? q : 1;
}

export function wantsMarkdownResponse(acceptHeader: string | null): boolean {
  if (!acceptHeader) return false;
  const lower = acceptHeader.toLowerCase();
  if (!lower.includes("text/markdown")) return false;

  let mdQuality = -1;
  let htmlQuality = -1;

  for (const part of lower.split(",")) {
    const [rawType, ...params] = part.trim().split(";");
    const type = rawType?.trim();
    const q = parseQuality(params.join(";"));
    if (type === "text/markdown") mdQuality = Math.max(mdQuality, q);
    if (type === "text/html") htmlQuality = Math.max(htmlQuality, q);
  }

  return mdQuality > 0 && mdQuality >= htmlQuality;
}

export function resolveMarkdownForPath(rawPathname: string): { status: 200 | 404; markdown: string } {
  const normalized = rawPathname.length > 1 ? rawPathname.replace(/\/+$/, "") : rawPathname;
  const entry = MARKDOWN_PAGES[normalized];
  if (entry) {
    return { status: 200, markdown: entry.body };
  }

  return {
    status: 404,
    markdown: `# 404 — Page Not Found

No page exists at \`${normalized}\` on ${SITE_URL}.

## Available Resources

- [Home](${SITE_URL}/)
- [Agent Guide (llms.txt)](${SITE_URL}/llms.txt)
- [Sitemap](${SITE_URL}/sitemap.xml)
- [Products & Systems](${SITE_URL}/work)
- [Technology & Capabilities](${SITE_URL}/expertise)
- [Contact Us](${SITE_URL}/contact)
`,
  };
}

