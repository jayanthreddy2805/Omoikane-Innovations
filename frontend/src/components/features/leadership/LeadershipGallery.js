"use client";

import React, { useEffect, useRef, useState } from "react";
import { LoadAwarePhoto } from "@/components/shared/LoadAwareImage";
import styles from "./LeadershipGallery.module.css";

const PROFILES = [
  {
    id: "shakuntala-madli",
    group: "BOARD OF DIRECTORS",
    portraitLabel: "BOARD OF DIRECTORS",
    name: "Shakuntala Mahadevappa Madli",
    cardDesignation: "Director",
    designation: "Director | Board of Directors",
    image: "/images/leadership/shakuntala-madli.svg",
    focus: "Corporate Governance | Strategic Oversight | Institutional Development",
    metaRows: [
      { label: "BOARD", value: "Board of Directors" },
      { label: "DESIGNATION", value: "Director" },
      { label: "FOCUS", value: "Corporate Governance | Strategic Oversight | Institutional Development" },
    ],
    leadQuote:
      "Provides strategic oversight and contributes to corporate governance, organizational development and long-term business direction. Supports the company's institutional objectives, leadership framework and sustainable growth strategy.",
    bodyParagraphs: [
      "Shakuntala Mahadevappa Madli serves as a Director of Omoikane Innovations Private Limited, contributing to the company's corporate leadership and strategic development. Her role supports the organization's commitment to building a strong foundation for indigenous innovation, technological advancement and sustainable business growth across the aerospace, defence and advanced engineering sectors.",
    ],
    pillars: [
      {
        number: "01",
        title: "ROLE & RESPONSIBILITIES",
        text: "Provides strategic oversight and contributes to corporate governance, organizational development and long-term business direction. Supports the company's institutional objectives, leadership framework and sustainable growth strategy.",
      },
      {
        number: "02",
        title: "PROFESSIONAL PROFILE",
        text: "Shakuntala Mahadevappa Madli serves as a Director of Omoikane Innovations Private Limited, contributing to the company's corporate leadership and strategic development across the aerospace, defence and advanced engineering sectors.",
      },
    ],
  },
  {
    id: "anjali-chikkamanoor",
    group: "BOARD OF DIRECTORS",
    portraitLabel: "BOARD OF DIRECTORS",
    name: "Anjali Chikkamanoor",
    cardDesignation: "Director",
    designation: "Director | Board of Directors",
    image: "/images/leadership/anjali-chikkamanoor.svg",
    focus: "Corporate Governance | Strategic Planning | Organizational Development",
    metaRows: [
      { label: "BOARD", value: "Board of Directors" },
      { label: "DESIGNATION", value: "Director" },
      { label: "FOCUS", value: "Corporate Governance | Strategic Planning | Organizational Development" },
    ],
    leadQuote:
      "Contributes to board-level decision-making, corporate governance, organizational strategy and business development oversight. Supports the company's long-term vision, institutional growth and strategic objectives.",
    bodyParagraphs: [
      "Anjali Chikkamanoor serves as a Director of Omoikane Innovations Private Limited, contributing to the company's corporate leadership and organizational development. She supports the company's vision of strengthening India's indigenous technology ecosystem through innovation-led development in unmanned systems, aerospace, defence electronics and advanced engineering solutions.",
    ],
    pillars: [
      {
        number: "01",
        title: "ROLE & RESPONSIBILITIES",
        text: "Contributes to board-level decision-making, corporate governance, organizational strategy and business development oversight. Supports the company's long-term vision, institutional growth and strategic objectives.",
      },
      {
        number: "02",
        title: "PROFESSIONAL PROFILE",
        text: "Supports the company's vision of strengthening India's indigenous technology ecosystem through innovation-led development in unmanned systems, aerospace, defence electronics and advanced engineering solutions.",
      },
    ],
  },
  {
    id: "shanbholing-m",
    group: "EXECUTIVE LEADERSHIP",
    portraitLabel: "EXECUTIVE LEADERSHIP",
    name: "Shanbholing M",
    cardDesignation: "Chief Executive Officer (CEO)",
    designation: "Chief Executive Officer (CEO)",
    image: "/images/leadership/shanbholing-madli.svg",
    metaRows: [
      { label: "EXPERIENCE", value: "7 Years" },
      { label: "EMAIL", value: "info@omoikaneinnovations.com", href: "mailto:info@omoikaneinnovations.com" },
      { label: "PHONE", value: "+91 88610 35848", href: "tel:+918861035848" },
    ],
    leadQuote:
      "Shanbholing M brings 7 years of professional experience across the aerospace, defence, naval and automotive sectors, with expertise in embedded hardware design and advanced PCB engineering.",
    bodyParagraphs: [
      "As Chief Executive Officer, he leads the organisation's corporate strategy, business development and overall executive direction. His responsibilities include defining technology roadmaps, guiding product development initiatives and providing strategic direction to engineering teams. He also drives strategic partnerships, product commercialisation, business growth and organisational development.",
    ],
    pillars: [
      {
        number: "01",
        title: "AREAS OF EXPERIENCE",
        items: [
          "Aerospace",
          "Defence",
          "Naval",
          "Automotive",
          "Embedded Hardware Design",
          "Advanced PCB Engineering",
        ],
      },
      {
        number: "02",
        title: "KEY RESPONSIBILITIES",
        text: "Provides executive leadership and strategic direction for the organisation, guiding corporate strategy and business development initiatives. Oversees technology roadmap planning and product development while providing direction to engineering teams. Drives strategic partnerships, product commercialisation and business growth, while supporting organisational development and long-term business objectives.",
      },
    ],
  },
  {
    id: "padmanabha-c",
    group: "EXECUTIVE LEADERSHIP",
    portraitLabel: "EXECUTIVE LEADERSHIP",
    name: "Padmanabha C",
    cardDesignation: "Chief Business Development Officer (CBDO)",
    designation: "Chief Business Development Officer (CBDO)",
    image: "/images/leadership/padmanabha-chikkamanoor.svg",
    metaRows: [
      { label: "EXPERIENCE", value: "2 Years" },
      { label: "EMAIL", value: "bd@omoikaneinnovations.com", href: "mailto:bd@omoikaneinnovations.com" },
      { label: "PHONE", value: "+91 93536 27825", href: "tel:+919353627825" },
    ],
    leadQuote:
      "Padmanabha C brings 2 years of professional experience in software development and business development, with a focus on strategic partnerships and client relationship management.",
    bodyParagraphs: [
      "As Chief Business Development Officer, he focuses on expanding business opportunities, strengthening client relationships and developing strategic partnerships. His responsibilities encompass business development strategy, revenue generation, client acquisition and retention, market research and competitive analysis. He also drives sales initiatives, manages business negotiations and proposals, and supports market expansion and sustainable business growth.",
    ],
    pillars: [
      {
        number: "01",
        title: "AREAS OF EXPERIENCE",
        items: [
          "Software Development",
          "Business Development",
          "Strategic Partnerships",
          "Client Relationship Management",
        ],
      },
      {
        number: "02",
        title: "KEY RESPONSIBILITIES",
        text: "Leads business development initiatives focused on revenue generation, market expansion and identifying new business opportunities. Drives client acquisition, retention and relationship management while developing strategic partnerships and corporate alliances. Oversees market research, competitive analysis, lead generation and conversion, and business negotiations and proposals. Guides sales strategy and execution, supports customer engagement and facilitates cross-functional coordination to advance business growth objectives.",
      },
    ],
  },
  {
    id: "vishnu-vardhan",
    group: "EXECUTIVE LEADERSHIP",
    portraitLabel: "EXECUTIVE LEADERSHIP",
    name: "Vishnu Vardhan",
    cardDesignation: "Chief Technology Officer (CTO)",
    designation: "Chief Technology Officer (CTO)",
    image: "/images/leadership/vishnu-vardhan.svg",
    metaRows: [
      { label: "EXPERIENCE", value: "4 Years" },
      { label: "EMAIL", value: "vishnuvardhan.a@omoikaneinnovations.com", href: "mailto:vishnuvardhan.a@omoikaneinnovations.com" },
      { label: "PHONE", value: "+91 77801 90510", href: "tel:+917780190510" },
    ],
    leadQuote:
      "Vishnu Vardhan brings 4 years of professional experience in mechanical design, UAV and UGV engineering, aerospace systems and product development.",
    bodyParagraphs: [
      "As Chief Technology Officer, he leads the organisation's technology strategy, technical vision and roadmap development. His responsibilities include guiding research and development initiatives, overseeing engineering architecture and driving technology innovation. He also provides technical direction for product design and development, system integration and engineering decisions, while focusing on product quality, performance, technology risk management and technical project execution.",
    ],
    pillars: [
      {
        number: "01",
        title: "AREAS OF EXPERIENCE",
        items: [
          "Mechanical Design",
          "UAV & UGV Engineering",
          "Aerospace Systems",
          "Product Development",
        ],
      },
      {
        number: "02",
        title: "KEY RESPONSIBILITIES",
        text: "Defines and drives the organisation's technology strategy, technical vision and roadmap. Leads research and development initiatives while overseeing engineering architecture and technology innovation. Provides technical direction for product design, development and system integration, guiding key engineering decisions and team activities. Oversees product quality, performance and technology risk management, while ensuring effective technical project execution in alignment with organisational technology objectives.",
      },
    ],
  },
];

export default function LeadershipGallery() {
  const trackRef = useRef(null);
  const openerRefs = useRef([]);
  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);
  const lastOpenedIndexRef = useRef(null);
  const wasOpenRef = useRef(false);

  const [openIndex, setOpenIndex] = useState(null);

  const scrollTrack = (direction) => {
    const track = trackRef.current;
    if (!track) return;
    const step = Math.max(280, Math.round(track.clientWidth * 0.55));
    track.scrollBy({ left: direction * step, behavior: "smooth" });
  };

  const openProfile = (index) => {
    lastOpenedIndexRef.current = index;
    setOpenIndex(index);
  };

  const closeProfile = () => setOpenIndex(null);

  const isOpen = openIndex !== null;

  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      return;
    }
    if (!wasOpenRef.current) return;
    wasOpenRef.current = false;
    const frame = window.requestAnimationFrame(() => {
      const returnIndex = lastOpenedIndexRef.current;
      if (returnIndex !== null) {
        openerRefs.current[returnIndex]?.focus({ preventScroll: true });
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusFrame = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus({ preventScroll: true });
    });

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpenIndex(null);
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setOpenIndex((prev) => (prev === null ? null : (prev - 1 + PROFILES.length) % PROFILES.length));
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        setOpenIndex((prev) => (prev === null ? null : (prev + 1) % PROFILES.length));
        return;
      }
      if (event.key === "Tab" && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'),
        ).filter((el) => el.getClientRects().length > 0);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && (document.activeElement === last || !dialogRef.current.contains(document.activeElement))) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  const activeProfile = openIndex !== null ? PROFILES[openIndex] : null;
  const prevIndex = openIndex !== null ? (openIndex - 1 + PROFILES.length) % PROFILES.length : 0;
  const nextIndex = openIndex !== null ? (openIndex + 1) % PROFILES.length : 0;

  return (
    <section className={styles.section} aria-labelledby="leadership-profiles-heading">
      <div className={styles.headerContainer}>
        <div className={styles.galleryHeader}>
          <div>
            <h2 id="leadership-profiles-heading" className={styles.editorialHeading}>
              Leadership profiles
            </h2>
            <p className={styles.gallerySubtitle}>
              Board of Directors and executive leadership.
            </p>
          </div>
          <div className={styles.trackControls} aria-label="Scroll leadership list">
            <button
              type="button"
              className={styles.trackBtn}
              onClick={() => scrollTrack(-1)}
              aria-label="Scroll leadership profiles left"
            >
              <span aria-hidden="true">←</span>
            </button>
            <button
              type="button"
              className={styles.trackBtn}
              onClick={() => scrollTrack(1)}
              aria-label="Scroll leadership profiles right"
            >
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      </div>

      <div ref={trackRef} className={styles.track} role="region" aria-label="Leadership horizontal gallery">
        {PROFILES.map((profile, index) => (
          <button
            type="button"
            key={profile.id}
            ref={(el) => {
              openerRefs.current[index] = el;
            }}
            className={styles.card}
            onClick={() => openProfile(index)}
            aria-haspopup="dialog"
            aria-label={`Open profile for ${profile.name}, ${profile.cardDesignation}`}
          >
            <div className={styles.cardMedia}>
              <LoadAwarePhoto
                src={profile.image}
                unoptimized={profile.image.endsWith(".svg")}
                loading={index < 4 ? "eager" : "lazy"}
                alt=""
                className={styles.cardImage}
              />
            </div>

            <div className={styles.cardMeta}>
              <h3 className={styles.cardName}>{profile.name}</h3>
              <span className={styles.cardDesignation}>{profile.cardDesignation}</span>
              {profile.focus && <span className={styles.cardFocus}>{profile.focus}</span>}
            </div>
          </button>
        ))}
      </div>

      {activeProfile && (
        <div
          ref={dialogRef}
          className={styles.profilePage}
          role="dialog"
          aria-modal="true"
          aria-hidden="false"
          aria-labelledby={`leadership-profile-${activeProfile.id}`}
        >
          <div className={styles.profileInner}>
            <div className={styles.profileGrid}>
              {/* ── LEFT COLUMN: Framed Portrait + Metadata Key/Value Table ── */}
              <aside className={styles.profileSidebar}>
                <div className={styles.portraitFrame}>
                  <LoadAwarePhoto
                    src={activeProfile.image}
                    unoptimized={activeProfile.image.endsWith(".svg")}
                    loading="eager"
                    alt={`${activeProfile.name}, ${activeProfile.designation}`}
                    className={styles.portraitImage}
                  />
                  <span className={`${styles.cornerBracket} ${styles.cornerTL}`} aria-hidden="true" />
                  <span className={`${styles.cornerBracket} ${styles.cornerTR}`} aria-hidden="true" />
                  <span className={`${styles.cornerBracket} ${styles.cornerBL}`} aria-hidden="true" />
                  <span className={`${styles.cornerBracket} ${styles.cornerBR}`} aria-hidden="true" />
                  <span className={styles.portraitCaption}>{activeProfile.portraitLabel}</span>
                </div>

                <dl className={styles.metaTable}>
                  {activeProfile.metaRows.map((row) => (
                    <div key={row.label} className={styles.metaRow}>
                      <dt className={styles.metaKey}>{row.label}</dt>
                      <dd className={styles.metaValue}>
                        {row.href ? (
                          <a href={row.href} className={styles.metaLink}>
                            {row.value}
                          </a>
                        ) : (
                          row.value
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              </aside>

              {/* ── RIGHT COLUMN: Editorial Header, Quote Lead, Bio, Top-Rule Pillars, Pager ── */}
              <div className={styles.profileMain}>
                <div className={styles.profileEyebrowRow}>
                  <span className={styles.profileEyebrow}>
                    {String(openIndex + 1).padStart(2, "0")} — {activeProfile.group}
                  </span>
                  <button
                    ref={closeButtonRef}
                    type="button"
                    className={styles.backLink}
                    onClick={closeProfile}
                    aria-label={`Close profile for ${activeProfile.name}`}
                  >
                    ← Back to Leadership
                  </button>
                </div>

                <h2 id={`leadership-profile-${activeProfile.id}`} className={styles.profileName}>
                  {activeProfile.name}
                </h2>
                <p className={styles.profileDesignation}>{activeProfile.designation}</p>

                <blockquote className={styles.profileQuote}>
                  {activeProfile.leadQuote}
                </blockquote>

                {activeProfile.bodyParagraphs.map((paragraph, idx) => (
                  <p key={idx} className={styles.profileParagraph}>
                    {paragraph}
                  </p>
                ))}

                <div className={styles.pillarsGrid}>
                  {activeProfile.pillars.map((pillar) => (
                    <div key={pillar.number} className={styles.pillarCol}>
                      <div className={styles.pillarRule} aria-hidden="true" />
                      <span className={styles.pillarNumber}>{pillar.number}</span>
                      <h3 className={styles.pillarTitle}>{pillar.title}</h3>
                      {pillar.items ? (
                        <ul className={styles.pillarList}>
                          {pillar.items.map((item) => (
                            <li key={item} className={styles.pillarListItem}>
                              {item}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className={styles.pillarText}>{pillar.text}</p>
                      )}
                    </div>
                  ))}
                </div>

                <nav className={styles.profilePager} aria-label="Switch leadership profile">
                  <button
                    type="button"
                    className={styles.pagerButton}
                    onClick={() => setOpenIndex(prevIndex)}
                  >
                    <span aria-hidden="true">←</span> Previous:{" "}
                    <strong>{PROFILES[prevIndex].name}</strong>
                  </button>

                  <button
                    type="button"
                    className={`${styles.pagerButton} ${styles.pagerButtonNext}`}
                    onClick={() => setOpenIndex(nextIndex)}
                  >
                    Next: <strong>{PROFILES[nextIndex].name}</strong>{" "}
                    <span aria-hidden="true">→</span>
                  </button>
                </nav>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
