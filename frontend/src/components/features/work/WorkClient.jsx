import React from "react";
import Image from "@/components/shared/LoadAwareImage";
import Link from "@/components/shared/IntentLink";

import styles from "./WorkClient.module.css";
import CallToAction from "@/components/shared/CallToAction";
import TechnologyEngineering from "@/components/features/home/TechnologyEngineering";
import ProductDescription from "@/components/features/work/ProductDescription";

import { products as WORK_SYSTEMS } from "@/data/products";

const FOCUS_AREAS = [
  {
    id: "aerospace",
    title: "Aerospace",
    subtitle: "High reliability. Mission critical.",
    href: "/work#ofc-x",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" transform="rotate(45 12 12)" />
      </svg>
    ),
  },
  {
    id: "defense",
    title: "Defense",
    subtitle: "Trusted. Secure. Indigenous.",
    href: "/work#ogn-x",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 2.5L20.5 12L12 21.5L3.5 12Z" />
      </svg>
    ),
  },
  {
    id: "embedded-systems",
    title: "Embedded Systems",
    subtitle: "Intelligent hardware. Real impact.",
    href: "/work#ocom-x",
    icon: (
      <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <rect x="2.5" y="2.5" width="3.5" height="3.5" rx="0.6" />
        <rect x="8" y="2.5" width="3.5" height="3.5" rx="0.6" />
        <rect x="13.5" y="2.5" width="3.5" height="3.5" rx="0.6" />
        <rect x="19" y="2.5" width="3.5" height="3.5" rx="0.6" />
        <rect x="2.5" y="8" width="3.5" height="3.5" rx="0.6" />
        <rect x="8" y="8" width="3.5" height="3.5" rx="0.6" />
        <rect x="13.5" y="8" width="3.5" height="3.5" rx="0.6" />
        <rect x="19" y="8" width="3.5" height="3.5" rx="0.6" />
        <rect x="2.5" y="13.5" width="3.5" height="3.5" rx="0.6" />
        <rect x="8" y="13.5" width="3.5" height="3.5" rx="0.6" />
        <rect x="13.5" y="13.5" width="3.5" height="3.5" rx="0.6" />
        <rect x="19" y="13.5" width="3.5" height="3.5" rx="0.6" />
        <rect x="2.5" y="19" width="3.5" height="3.5" rx="0.6" />
        <rect x="8" y="19" width="3.5" height="3.5" rx="0.6" />
        <rect x="13.5" y="19" width="3.5" height="3.5" rx="0.6" />
        <rect x="19" y="19" width="3.5" height="3.5" rx="0.6" />
      </svg>
    ),
  },
  {
    id: "uav-solutions",
    title: "UAV Solutions",
    subtitle: "Autonomous. Precise. Future ready.",
    href: "/work#oesc",
    icon: (
      <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M18 3a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3H6a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3V6a3 3 0 0 0-3-3 3 3 0 0 0-3 3 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 3 3 0 0 0-3-3z" />
      </svg>
    ),
  },
];

export default function WorkClient() {
  return (
    <div className={styles.pageContainer}>
      {/* ── 1. PRODUCTS EDITORIAL INTRO SECTION ── */}
      <section className={styles.heroSection} aria-labelledby="work-page-heading">
        <div className={styles.heroContentWrapper}>
          {/* Main Headline */}
          <h1 id="work-page-heading" className={styles.mainHeadline} data-client-hero-heading>
            <span className={styles.headlineSans}>FROM SYSTEM DESIGN</span>{" "}
            <span className={styles.headlineSerif}>TO TESTED HARDWARE</span>
          </h1>

          {/* Supporting Copy */}
          <div className={styles.supportingCopy}>
            <p className={styles.copyParagraph} data-type-role="copyParagraph" data-client-hero-copy>
              We work with OEMs, UAV manufacturers, system integrators and engineering teams to align<br className={styles.desktopBreak} />
              {" "}hardware design with platform requirements. We design and develop high-performance<br className={styles.desktopBreak} />
              {" "}electronics and autonomous systems for a safer, smarter and more self-reliant future.
            </p>
          </div>
        </div>

        {/* Focus Areas Horizontal Strip */}
        <div className={styles.focusStripContainer}>
          <nav className={styles.focusStripTrack} aria-label="Product focus areas">
            {FOCUS_AREAS.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className={styles.focusStripItem}
              >
                <div className={styles.focusIconBox}>
                  {item.icon}
                </div>
                <div className={styles.focusTextBox}>
                  <p className={styles.focusTitle}>{item.title}</p>
                  <p className={styles.focusSubtitle}>{item.subtitle}</p>
                </div>
              </Link>
            ))}
          </nav>
        </div>
      </section>

      {/* ── 2. TECHNOLOGY & ENGINEERING MATRIX ── */}
      <TechnologyEngineering />

      {/* ── 3. PRODUCT PROFILES ── */}
      <noscript>
        <style>{`@media (max-width: 768px) { #main-content p[data-product-desc="true"] { display: block !important; -webkit-line-clamp: unset !important; overflow: visible !important; } }`}</style>
      </noscript>
      <section className={styles.showcaseSection} aria-label="Product configurations">
        <div className={styles.showcaseContainer}>
          {WORK_SYSTEMS.map((system, index) => (
            <article
              key={system.id}
              id={system.id}
              className={`${styles.productRow} ${index % 2 === 1 ? styles.rowReversed : ""}`}
            >
              {/* Left Column: Overlapping 3-Card Collage */}
              <div className={styles.collageCol}>
                <div className={styles.collageCanvas}>
                  {/* Base Primary Card */}
                  <div className={styles.baseCard}>
                    <Image
                      src={system.images.main}
                      alt={system.images.alt}
                      fill
                      className={styles.cardImage}
                      sizes="(max-width: 960px) 100vw, 35vw"
                    />
                  </div>


                </div>
              </div>

              {/* Right Column: Editorial Typography & Checkmark Table */}
              <div className={styles.editorialCol}>
                {/* Enormous ghost watermark number behind text */}
                <span className={styles.ghostWatermark} aria-hidden="true">
                  {system.number}
                </span>

                <div className={styles.editorialBody}>
                  <h2 className={styles.productTitle}>{system.title}</h2>
                  <ProductDescription
                    productId={system.id}
                    text={`${system.description} ${system.engineering}`}
                  />

                  <h3 className={styles.considerationsHeading}>
                    <span>{system.considerationsHeading}</span>
                  </h3>

                  {/* 2-Column Key Design Considerations List with Hairline Rules */}
                  <div className={styles.featuresGrid}>
                    <div className={styles.featureCol}>
                      {system.considerationsCol1.map((item) => (
                        <div key={item} className={styles.featureItem}>
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>

                    <div className={styles.featureCol}>
                      {system.considerationsCol2.map((item) => (
                        <div key={item} className={styles.featureItem}>
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <Link
                    className={styles.productEnquiry}
                    href={`/contact?subject=${encodeURIComponent(system.inquireSubject)}#contact-form`}
                  >
                    Discuss this product <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ── 4. CALL TO ACTION ── */}
      <CallToAction />
    </div>
  );
}
