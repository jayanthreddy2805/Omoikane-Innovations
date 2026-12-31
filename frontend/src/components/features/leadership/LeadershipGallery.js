"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { LoadAwarePhoto } from "@/components/shared/LoadAwareImage";
import styles from "./LeadershipGallery.module.css";

const PROFILES = [
  {
    id: "shakuntala-madli",
    name: "Shakuntala Mahadevappa Madli",
    cardDesignation: "Director",
    designation: "Director | Board of Directors",
    bottomTitle: "DIRECTOR",
    image: "/images/leadership/shakuntala-madli.jpg",
    imagePosition: "50% 85%",
    metaRows: [{ label: "BOARD", value: "Board of Directors" }],
    introText:
      "Provides strategic oversight and contributes to corporate governance, organizational development and long-term business direction. Supports the company's institutional objectives, leadership framework and sustainable growth strategy.",
    centerSections: [
      {
        title: "PROFILE",
        text: "Shakuntala Mahadevappa Madli serves as a Director of Omoikane Innovations Private Limited, contributing to the company's corporate leadership and strategic development. Her role supports the organization's commitment to building a strong foundation for indigenous innovation, technological advancement and sustainable business growth across the aerospace, defence and advanced engineering sectors.",
      },
    ],
  },
  {
    id: "anjali-chikkamanoor",
    name: "Anjali Chikkamanoor",
    cardDesignation: "Director",
    designation: "Director | Board of Directors",
    bottomTitle: "DIRECTOR",
    image: "/images/leadership/anjali-chikkamanoor.jpg",
    imagePosition: "50% 12%",
    metaRows: [{ label: "BOARD", value: "Board of Directors" }],
    introText:
      "Contributes to board-level decision-making, corporate governance, organizational strategy and business development oversight. Supports the company's long-term vision, institutional growth and strategic objectives.",
    centerSections: [
      {
        title: "PROFILE",
        text: "Anjali Chikkamanoor serves as a Director of Omoikane Innovations Private Limited, contributing to the company's corporate leadership and organizational development. She supports the company's vision of strengthening India's indigenous technology ecosystem through innovation-led development in unmanned systems, aerospace, defence electronics and advanced engineering solutions.",
      },
    ],
  },
  {
    id: "shanbholing-m",
    name: "Shanbholing M",
    cardDesignation: "Chief Executive Officer (CEO)",
    designation: "Chief Executive Officer (CEO)",
    bottomTitle: "CEO",
    image: "/images/leadership/shanbholing-madli.svg",
    metaRows: [
      { label: "EMAIL", value: "info@omoikaneinnovations.com", href: "mailto:info@omoikaneinnovations.com" },
      { label: "PHONE", value: "+91 88610 35848", href: "tel:+918861035848" },
    ],
    introText:
      "Shanbholing M brings 7 years of professional experience across the aerospace, defence, naval and automotive sectors, with expertise in embedded hardware design and advanced PCB engineering.",
    areasOfExperience: [
      "Aerospace",
      "Defence",
      "Naval",
      "Automotive",
      "Embedded Hardware Design",
      "Advanced PCB Engineering",
    ],
    centerSections: [
      {
        title: "PROFILE",
        text: "As Chief Executive Officer, he leads the organisation's corporate strategy, business development and overall executive direction across product development and engineering teams.",
      },
      {
        title: "RESPONSIBILITIES",
        text: "Oversees technology roadmap planning, strategic partnerships, product commercialisation, business growth and organisational development toward long-term objectives.",
      },
    ],
  },
  {
    id: "padmanabha-c",
    name: "Padmanabha C",
    cardDesignation: "Chief Business Development Officer (CBDO)",
    designation: "Chief Business Development Officer (CBDO)",
    bottomTitle: "CBDO",
    image: "/images/leadership/padmanabha-chikkamanoor.svg",
    metaRows: [
      { label: "EMAIL", value: "bd@omoikaneinnovations.com", href: "mailto:bd@omoikaneinnovations.com" },
      { label: "PHONE", value: "+91 93536 27825", href: "tel:+919353627825" },
    ],
    introText:
      "Padmanabha C brings 2 years of professional experience in software development and business development, with a focus on strategic partnerships and client relationship management.",
    areasOfExperience: [
      "Software Development",
      "Business Development",
      "Strategic Partnerships",
      "Client Relationship Management",
    ],
    centerSections: [
      {
        title: "PROFILE",
        text: "As Chief Business Development Officer, he focuses on expanding business opportunities, strengthening client relationships, and developing strategic partnerships and corporate alliances.",
      },
      {
        title: "RESPONSIBILITIES",
        text: "Leads revenue generation, client acquisition and retention, market research, competitive analysis, sales execution, and business negotiations to drive sustainable growth.",
      },
    ],
  },
  {
    id: "vishnu-vardhan",
    name: "Vishnu Vardhan",
    cardDesignation: "Chief Technology Officer (CTO)",
    designation: "Chief Technology Officer (CTO)",
    bottomTitle: "CTO",
    image: "/images/leadership/vishnu-vardhan.svg",
    metaRows: [
      { label: "EMAIL", value: "vishnuvardhan.a@omoikaneinnovations.com", href: "mailto:vishnuvardhan.a@omoikaneinnovations.com" },
      { label: "PHONE", value: "+91 77801 90510", href: "tel:+917780190510" },
    ],
    introText:
      "Vishnu Vardhan brings 4 years of professional experience in mechanical design, UAV and UGV engineering, aerospace systems and product development.",
    areasOfExperience: [
      "Mechanical Design",
      "UAV & UGV Engineering",
      "Aerospace Systems",
      "Product Development",
    ],
    centerSections: [
      {
        title: "PROFILE",
        text: "As Chief Technology Officer, he leads the organisation's technology strategy, technical vision, and roadmap development across engineering teams.",
      },
      {
        title: "RESPONSIBILITIES",
        text: "Oversees research and development initiatives, engineering architecture, system integration, product quality, risk management, and technical project execution.",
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
  const classicPhotoRef = useRef(null);
  const classicTitleRefs = useRef([]);
  const classicBodyRefs = useRef([]);
  const classicAnimRef = useRef(null);
  const classicClosingRef = useRef(false);
  const closeProfileRef = useRef(() => { });

  const [openIndex, setOpenIndex] = useState(null);

  const scrollTrack = (direction) => {
    const track = trackRef.current;
    if (!track) return;
    const step = Math.max(280, Math.round(track.clientWidth * 0.55));
    track.scrollBy({ left: direction * step, behavior: "smooth" });
  };

  const openProfile = (index) => {
    classicClosingRef.current = false;
    lastOpenedIndexRef.current = index;
    setOpenIndex(index);
  };

  const activeProfile = openIndex !== null ? PROFILES[openIndex] : null;
  const isOpen = openIndex !== null;

  const closeProfile = useCallback(() => {
    if (openIndex === null) return;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      classicAnimRef.current?.kill();
      classicAnimRef.current = null;
      classicClosingRef.current = false;
      setOpenIndex(null);
      return;
    }

    if (classicClosingRef.current) return;
    classicClosingRef.current = true;
    classicAnimRef.current?.kill();

    const photoEl = classicPhotoRef.current;
    const titleEls = classicTitleRefs.current.filter(Boolean);
    const bodyEls = classicBodyRefs.current.filter(Boolean);

    const tl = gsap.timeline({
      onComplete: () => {
        if (classicAnimRef.current !== tl) return;
        classicClosingRef.current = false;
        classicAnimRef.current = null;
        setOpenIndex(null);
      },
    });
    classicAnimRef.current = tl;

    tl.addLabel("start", 0)
      .to(
        titleEls,
        { xPercent: 10, yPercent: -100, opacity: 0, duration: 0.45, ease: "power3.out" },
        "start",
      )
      .to(
        bodyEls,
        { yPercent: 100, opacity: 0, stagger: 0.03, duration: 0.4, ease: "power3.out" },
        "start",
      )
      .to(
        photoEl,
        { opacity: 0, scale: 0.96, duration: 0.4, ease: "power3.inOut" },
        "start+=0.08",
      );
  }, [openIndex]);

  useEffect(() => {
    closeProfileRef.current = closeProfile;
  }, [closeProfile]);

  useEffect(() => {
    if (!isOpen) {
      classicAnimRef.current?.kill();
      classicAnimRef.current = null;
      classicClosingRef.current = false;
      return;
    }

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const photoEl = classicPhotoRef.current;
    const titleEls = classicTitleRefs.current.filter(Boolean);
    const bodyEls = classicBodyRefs.current.filter(Boolean);

    if (reduced) {
      gsap.set([photoEl, ...titleEls, ...bodyEls].filter(Boolean), {
        opacity: 1,
        scale: 1,
        xPercent: 0,
        yPercent: 0,
        clearProps: "transform,opacity",
      });
      return;
    }

    classicClosingRef.current = false;
    classicAnimRef.current?.kill();

    const tl = gsap.timeline({
      onComplete: () => {
        if (classicAnimRef.current === tl) {
          classicAnimRef.current = null;
        }
      },
    });
    classicAnimRef.current = tl;

    tl.addLabel("start", 0)
      .fromTo(
        photoEl,
        { opacity: 0, scale: 0.96 },
        { opacity: 1, scale: 1, duration: 0.65, ease: "power3.out" },
        "start",
      )
      .fromTo(
        titleEls,
        { xPercent: 12, yPercent: 100, opacity: 0 },
        { xPercent: 0, yPercent: 0, opacity: 1, duration: 0.65, ease: "power3.out" },
        "start+=0.15",
      )
      .fromTo(
        bodyEls,
        { yPercent: 100, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.55, stagger: 0.04, ease: "power3.out" },
        "start+=0.2",
      );

    return () => {
      tl.kill();
      if (classicAnimRef.current === tl) {
        classicAnimRef.current = null;
      }
    };
  }, [isOpen, openIndex]);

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
    dialogRef.current?.scrollTo({ top: 0, behavior: "auto" });
  }, [isOpen, openIndex]);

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
        closeProfileRef.current();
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

  const prevIndex = openIndex !== null ? (openIndex - 1 + PROFILES.length) % PROFILES.length : 0;
  const nextIndex = openIndex !== null ? (openIndex + 1) % PROFILES.length : 0;
  const contactRows = activeProfile?.metaRows?.filter((row) => row.href) || [];
  const infoMetaRows = activeProfile?.metaRows?.filter((row) => !row.href) || [];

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
          >
            <div className={styles.cardMedia}>
              <LoadAwarePhoto
                src={profile.image}
                unoptimized={profile.image.endsWith(".svg")}
                loading={index < 4 ? "eager" : "lazy"}
                sizes="(max-width: 767px) 78vw, 300px"
                alt=""
                className={styles.cardImage}
                style={profile.imagePosition ? { objectPosition: profile.imagePosition } : undefined}
              />
            </div>

            <div className={styles.cardMeta}>
              <h3 className={styles.cardName} data-leadership-card-title="true">{profile.name}</h3>
              <span className={styles.cardDesignation}>{profile.cardDesignation}</span>
            </div>
          </button>
        ))}
      </div>

      {activeProfile && (
        <div
          ref={dialogRef}
          className={styles.centerProfilePage}
          data-leadership-modal="true"
          role="dialog"
          aria-modal="true"
          aria-hidden="false"
          aria-labelledby={`leadership-profile-${activeProfile.id}`}
          onClick={(event) => {
            if (event.target === event.currentTarget) closeProfile();
          }}
        >
          <div className={styles.centerStage}>
            <div className={styles.centerTopBar}>
              <button
                ref={closeButtonRef}
                type="button"
                className={styles.centerBackButton}
                onClick={closeProfile}
                aria-label={`Back to Leadership — Close profile for ${activeProfile.name}`}
              >
                <span aria-hidden="true">←</span> Back to Leadership
              </button>
            </div>

            <div className={styles.centerAroundGrid}>
              <div className={styles.centerTextLeft}>
                <div className={styles.centerTextMask}>
                  <div
                    ref={(el) => {
                      classicBodyRefs.current[0] = el;
                    }}
                    className={styles.centerSectionBlock}
                  >
                    <h3 className={styles.centerSmallHeading}>OVERVIEW</h3>
                    <p className={styles.centerBioParagraph}>{activeProfile.introText}</p>
                  </div>
                </div>
                {infoMetaRows.length > 0 && (
                  <dl className={styles.centerMetaList}>
                    {infoMetaRows.map((row, idx) => (
                      <div key={row.label} className={styles.centerTextMask}>
                        <div
                          ref={(el) => {
                            classicBodyRefs.current[idx + 1] = el;
                          }}
                          className={styles.centerMetaItem}
                        >
                          <dt className={styles.centerMetaKey}>{row.label}</dt>
                          <dd className={styles.centerMetaValue}>{row.value}</dd>
                        </div>
                      </div>
                    ))}
                  </dl>
                )}
                {activeProfile.areasOfExperience && (
                  <div className={styles.centerTextMask}>
                    <div
                      ref={(el) => {
                        classicBodyRefs.current[infoMetaRows.length + 1] = el;
                      }}
                      className={`${styles.centerSectionBlock} ${styles.centerLeftDivider}`}
                    >
                      <h3 className={styles.centerSmallHeading}>AREAS OF EXPERIENCE</h3>
                      <ul className={styles.centerAreasList}>
                        {activeProfile.areasOfExperience.map((item) => (
                          <li key={item} className={styles.centerAreaChip}>
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>

              <div className={styles.centerPhotoCol}>
                <div className={styles.centerTitleTop}>
                  <div className={styles.centerTextMask}>
                    <h2
                      ref={(el) => {
                        classicTitleRefs.current[0] = el;
                      }}
                      id={`leadership-profile-${activeProfile.id}`}
                      className={styles.centerTitleBig}
                    >
                      {activeProfile.name}
                    </h2>
                  </div>
                </div>

                <div ref={classicPhotoRef} className={styles.centerPhotoFrame}>
                  <LoadAwarePhoto
                    src={activeProfile.image}
                    unoptimized={activeProfile.image.endsWith(".svg")}
                    loading="eager"
                    sizes="(max-width: 767px) 72vw, 320px"
                    alt={`${activeProfile.name}, ${activeProfile.designation}`}
                    className={styles.portraitImage}
                    style={
                      activeProfile.imagePosition
                        ? { objectPosition: activeProfile.imagePosition }
                        : undefined
                    }
                  />
                </div>

                <div className={styles.centerPhotoMeta}>
                  <div className={styles.centerTextMask}>
                    <p
                      ref={(el) => {
                        classicTitleRefs.current[1] = el;
                      }}
                      className={styles.centerRoleSubtitle}
                    >
                      {activeProfile.designation}
                    </p>
                  </div>
                  {contactRows.length > 0 && (
                    <div className={styles.centerTextMask}>
                      <div
                        ref={(el) => {
                          classicBodyRefs.current[3] = el;
                        }}
                        className={styles.centerContactLinks}
                      >
                        {contactRows.map((row) => {
                          const isEmail = row.href.startsWith("mailto:");
                          const emailParts = isEmail ? row.value.split("@") : null;
                          return (
                            <a
                              key={row.label}
                              href={row.href}
                              className={`${styles.centerContactLink} ${isEmail ? styles.centerEmailLink : styles.centerPhoneLink}`}
                            >
                              {emailParts && emailParts.length === 2 ? (
                                <>
                                  {emailParts[0]}@<wbr />{emailParts[1]}
                                </>
                              ) : (
                                row.value
                              )}
                            </a>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className={styles.centerTextRight}>
                {activeProfile.centerSections?.map((section, idx) => (
                  <div key={section.title} className={styles.centerTextMask}>
                    <div
                      ref={(el) => {
                        classicBodyRefs.current[idx + 4] = el;
                      }}
                      className={styles.centerSectionBlock}
                    >
                      <h3 className={styles.centerSmallHeading}>{section.title}</h3>
                      <p className={styles.centerBioParagraph}>{section.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <nav className={styles.centerPager} aria-label="Switch leadership profile">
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
      )}
    </section>
  );
}
