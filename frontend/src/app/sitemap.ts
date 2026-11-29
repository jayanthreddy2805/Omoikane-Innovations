import { SITE_URL, isIndexable } from "@/lib/siteMetadata";
const LAST_MODIFIED = new Date("2026-11-29T00:00:00Z");
export default function sitemap() {
  return isIndexable
    ? [
        "/",
        "/about",
        "/work",
        "/expertise",
        "/contact",
        "/apply",
        "/careers/software",
        "/careers/mechanical",
        "/careers/electrical",
        "/services/software",
        "/services/mechanical",
        "/services/electrical",
        "/privacy",
        "/terms",
      ].map((path) => ({ url: `${SITE_URL}${path}`, lastModified: LAST_MODIFIED }))
    : [];
}
