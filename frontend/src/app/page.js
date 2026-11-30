import { pageMetadata } from "@/lib/siteMetadata";
import { serializeJsonLd, websiteJsonLd } from "@/lib/structuredData";
import HomeClient from "@/components/features/home/HomeClient";

export const metadata = pageMetadata(
  "/",
  "Omoikane Innovations",
  "Designing and developing mission-critical products, autonomous systems, and embedded solutions for aerospace, defense, and industrial applications."
);

export default function Home() {
  return (
    <>
      <script type="application/ld+json">{serializeJsonLd(websiteJsonLd())}</script>
      <HomeClient />
    </>
  );
}



