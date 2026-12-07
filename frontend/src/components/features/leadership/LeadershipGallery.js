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
    name: "Shanbholing Madli",
    designation: "CEO",
    roleTitle: "Chief Executive Officer",
    image: "/images/leadership/shanbholing-madli.svg",
    responsibilities: "Leads Omoikane Innovations' corporate vision, operational execution, and engineering delivery from Bengaluru.",
    profile: "Directs multi-disciplinary alignment across autonomous UAV systems, embedded avionics, and defense-grade hardware programs so products move cleanly from early architecture to field-ready deployment.",
  },
  {
    id: "padmanabha-chikkamanoor",
    name: "Padmanabha Chikkamanoor",
    designation: "CBD",
    roleTitle: "Chief Business Development",
    image: "/images/leadership/padmanabha-chikkamanoor.svg",
    responsibilities: "Directs business development, strategic partnerships, and commercial growth across aerospace, defense, and industrial markets.",
    profile: "Collaborates with UAV manufacturers, defense contractors, and system integrators to align Omoikane's flight control, propulsion, GNSS, and communication platforms with real-world platform needs.",
  },
  {
    id: "vishnu-vardhan",
    name: "Vishnu Vardhan",
    designation: "CTO",
    roleTitle: "Chief Technology Officer",
    image: "/images/leadership/vishnu-vardhan.svg",
    responsibilities: "Leads technical architecture and R&D across Omoikane Innovations' software, electronics, and mechanical engineering teams.",
    profile: "Oversees the end-to-end engineering lifecycle — spanning flight controller and motor drive hardware, real-time embedded firmware, multi-constellation GNSS navigation, and resilient RF communications.",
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
                  <h3 className={styles.profileSectionTitle}>Role &amp; Responsibilities</h3>
                  <p className={styles.profileSectionText}>{activeProfile.responsibilities}</p>
                </div>

                <div className={styles.profileSection}>
                  <h3 className={styles.profileSectionTitle}>Professional Profile</h3>
                  <p className={styles.profileSectionText}>{activeProfile.profile}</p>
                </div>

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
