"use client";

import React, { useEffect, useRef, useState } from "react";
import { LoadAwarePhoto } from "@/components/shared/LoadAwareImage";
import styles from "./LeadershipGallery.module.css";

const PROFILES = [
  {
    id: "shakuntala-madli",
    name: "Shakuntala Mahadevappa Madli",
    designation: "Director",
    roleTitle: "Director | Board of Directors",
    focus: "Corporate Governance | Strategic Oversight | Institutional Development",
    image: "/images/leadership/shakuntala-madli.svg",
    responsibilities:
      "Provides strategic oversight and contributes to corporate governance, organizational development and long-term business direction. Supports the company's institutional objectives, leadership framework and sustainable growth strategy.",
    profile:
      "Shakuntala Mahadevappa Madli serves as a Director of Omoikane Innovations Private Limited, contributing to the company's corporate leadership and strategic development. Her role supports the organization's commitment to building a strong foundation for indigenous innovation, technological advancement and sustainable business growth across the aerospace, defence and advanced engineering sectors.",
  },
  {
    id: "anjali-chikkamanoor",
    name: "Anjali Chikkamanoor",
    designation: "Director",
    roleTitle: "Director | Board of Directors",
    focus: "Corporate Governance | Strategic Planning | Organizational Development",
    image: "/images/leadership/anjali-chikkamanoor.svg",
    responsibilities:
      "Contributes to board-level decision-making, corporate governance, organizational strategy and business development oversight. Supports the company's long-term vision, institutional growth and strategic objectives.",
    profile:
      "Anjali Chikkamanoor serves as a Director of Omoikane Innovations Private Limited, contributing to the company's corporate leadership and organizational development. She supports the company's vision of strengthening India's indigenous technology ecosystem through innovation-led development in unmanned systems, aerospace, defence electronics and advanced engineering solutions.",
  },
  {
    id: "shanbholing-madli",
    name: "Shanbholing M",
    designation: "Chief Executive Officer (CEO)",
    roleTitle: "Chief Executive Officer (CEO)",
    focus: "7 Years of Professional Experience | Aerospace | Defence | Naval | Automotive | Embedded Hardware Design | Advanced PCB Engineering",
    image: "/images/leadership/shanbholing-madli.svg",
    responsibilitiesList: [
      "Corporate Strategy",
      "Business Development",
      "Executive Leadership",
      "Technology Roadmap",
      "Product Development",
      "Engineering Team Leadership",
      "Strategic Partnerships",
      "Business Growth",
      "Product Commercialization",
      "Organizational Development",
    ],
    email: "info@omoikaneinnovations.com",
    phone: "+91 88610 35848",
    phoneHref: "+918861035848",
  },
  {
    id: "padmanabha-chikkamanoor",
    name: "Padmanabha C",
    designation: "Chief Business Development Officer (CBDO)",
    roleTitle: "Chief Business Development Officer (CBDO)",
    focus: "2 Years of Professional Experience | Software Development | Business Development | Strategic Partnerships | Client Relationship Management",
    image: "/images/leadership/padmanabha-chikkamanoor.svg",
    responsibilitiesList: [
      "Business Development Strategy",
      "Revenue Generation & Growth",
      "New Business Opportunities",
      "Client Acquisition & Retention",
      "Strategic Partnerships & Alliances",
      "Market Research & Competitive Analysis",
      "Lead Generation & Conversion",
      "Corporate Client Relations",
      "Business Negotiations & Proposals",
      "Market Expansion",
      "Sales Strategy & Execution",
      "Customer Engagement",
      "Cross-Functional Coordination",
      "Business Growth Planning",
    ],
    email: "bd@omoikaneinnovations.com",
    phone: "+91 93536 27825",
    phoneHref: "+919353627825",
  },
  {
    id: "vishnu-vardhan",
    name: "Vishnu Vardhan",
    designation: "Chief Technology Officer (CTO)",
    roleTitle: "Chief Technology Officer (CTO)",
    focus: "4 Years of Professional Experience | Mechanical Design | UAV & UGV Engineering | Aerospace Systems | Product Development",
    image: "/images/leadership/vishnu-vardhan.svg",
    responsibilitiesList: [
      "Overall Technology Strategy",
      "Technical Vision & Roadmap",
      "Research & Development Leadership",
      "Engineering Architecture",
      "Technology Innovation",
      "Product Design & Development Oversight",
      "System Integration",
      "Technical Decision-Making",
      "Engineering Team Leadership",
      "Product Quality & Performance",
      "Technology Risk Management",
      "Technical Project Execution",
    ],
    email: "vishnuvardhan.a@omoikaneinnovations.com",
    phone: "+91 77801 90510",
    phoneHref: "+917780190510",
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
            aria-label={`Open profile for ${profile.name}, ${profile.designation}`}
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
              <span className={styles.cardDesignation}>{profile.designation}</span>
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
            <div className={styles.profileNavRow}>
              <button
                ref={closeButtonRef}
                type="button"
                className={styles.backButton}
                onClick={closeProfile}
                aria-label={`Close profile for ${activeProfile.name}`}
              >
                <span aria-hidden="true">←</span> Back to Leadership
              </button>
            </div>

            <div className={styles.profileGrid}>
              <div className={styles.profileMediaCol}>
                <div className={styles.profileMediaFrame}>
                  <LoadAwarePhoto
                    src={activeProfile.image}
                    unoptimized={activeProfile.image.endsWith(".svg")}
                    loading="eager"
                    alt={`${activeProfile.name}, ${activeProfile.roleTitle}`}
                    className={styles.profileImage}
                  />
                </div>
              </div>

              <div className={styles.profileContentCol}>
                <p className={styles.profileRole}>{activeProfile.roleTitle}</p>
                <h2 id={`leadership-profile-${activeProfile.id}`} className={styles.profileName}>
                  {activeProfile.name}
                </h2>
                {activeProfile.focus && (
                  <p className={styles.profileFocus}>{activeProfile.focus}</p>
                )}

                <div className={styles.profileRule} />

                <div className={styles.profileSection}>
                  <h3 className={styles.profileSectionTitle}>
                    {activeProfile.responsibilitiesList ? "Responsibilities" : "Role & Responsibilities"}
                  </h3>
                  {activeProfile.responsibilities && (
                    <p className={styles.profileSectionText}>{activeProfile.responsibilities}</p>
                  )}
                  {activeProfile.responsibilitiesList && (
                    <ul className={styles.responsibilitiesGrid}>
                      {activeProfile.responsibilitiesList.map((item) => (
                        <li key={item} className={styles.responsibilitiesItem}>
                          {item}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {activeProfile.profile && (
                  <div className={styles.profileSection}>
                    <h3 className={styles.profileSectionTitle}>Professional Profile</h3>
                    <p className={styles.profileSectionText}>{activeProfile.profile}</p>
                  </div>
                )}

                {(activeProfile.email || activeProfile.phone) && (
                  <div className={styles.profileContactRow}>
                    {activeProfile.email && (
                      <div className={styles.profileContactItem}>
                        <span className={styles.profileContactLabel}>Email</span>
                        <a href={`mailto:${activeProfile.email}`} className={styles.profileContactLink}>
                          {activeProfile.email}
                        </a>
                      </div>
                    )}
                    {activeProfile.phone && (
                      <div className={styles.profileContactItem}>
                        <span className={styles.profileContactLabel}>Phone</span>
                        <a href={`tel:${activeProfile.phoneHref || activeProfile.phone}`} className={styles.profileContactLink}>
                          {activeProfile.phone}
                        </a>
                      </div>
                    )}
                  </div>
                )}

                <nav className={styles.profilePager} aria-label="Other leadership profiles">
                  <button
                    type="button"
                    className={styles.pagerLink}
                    onClick={() => setOpenIndex(prevIndex)}
                  >
                    <span className={styles.pagerHint}>Previous</span>
                    <span className={styles.pagerName}>← {PROFILES[prevIndex].name}</span>
                  </button>

                  <button
                    type="button"
                    className={`${styles.pagerLink} ${styles.pagerLinkNext}`}
                    onClick={() => setOpenIndex(nextIndex)}
                  >
                    <span className={styles.pagerHint}>Next</span>
                    <span className={styles.pagerName}>{PROFILES[nextIndex].name} →</span>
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
