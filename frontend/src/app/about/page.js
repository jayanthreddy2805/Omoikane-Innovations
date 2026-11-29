"use client";

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  m as motion,
  useInView,
  AnimatePresence,
} from 'framer-motion';
import Image from '@/components/shared/LoadAwareImage';
import Link from 'next/link';
import styles from './page.module.css';
import AboutHero from '@/components/features/about/AboutHero';
import AboutMetrics from '@/components/features/about/AboutMetrics';
import CallToAction from '@/components/shared/CallToAction';
function FadeUp({ children, className = '', delay = 0 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y: 28 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1], delay }}
    >
      {children}
    </motion.div>
  );
}







/* ─────────────────────────────────────────────────────────
   SECTION 01 — HERO
───────────────────────────────────────────────────────── */


/* ─────────────────────────────────────────────────────────
   SECTION 01.5 — VISION
───────────────────────────────────────────────────────── */
function AboutVision() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <section className={styles.vision} ref={ref}>
      <div className={styles.visionNoise}></div>
      <div className={styles.visionInner}>
        <FadeUp delay={0.1}>
          <h2 className={styles.visionHeading}>OUR VISION</h2>
        </FadeUp>
        <div className={styles.visionWatermark}>VISION</div>
        <div className={styles.visionDivider}></div>
        <FadeUp delay={0.2}>
          <p className={styles.visionText} data-type-role="visionText" data-client-hero-copy>
            To become a global leader in indigenous defense <br className={styles.visionBreak} />
            and embedded technologies, building high-performance systems <br className={styles.visionBreak} />
            that are reliable, scalable, and ready for real-world deployment.
          </p>
        </FadeUp>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────
   SECTION 02 — THE OMOIKANE SYSTEM
───────────────────────────────────────────────────────── */
const SYSTEM_NODES = [
  {
    id: 'embedded',
    label: 'EMBEDDED &\nCONTROL SYSTEMS',
    title: 'Embedded & Control Systems',
    desc: 'Advanced embedded electronics, flight control, RF communications, and real-time processing engineered for precision and reliability.',
  },
  {
    id: 'autonomous',
    label: 'AUTONOMOUS &\nROBOTIC PLATFORMS',
    title: 'Autonomous & Robotic Platforms',
    desc: 'UAVs, autonomous ground platforms, and intelligent robotic systems for surveillance, monitoring, and industrial operations.',
  },
  {
    id: 'defense',
    label: 'DEFENSE ELECTRONICS\n& AI',
    title: 'Defense Electronics & AI',
    desc: 'High-performance electronics integrated with AI for decision support, tracking, sensing, and mission-critical operations.',
  },
];

function OmoikaneSystemArchitecture() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <section className={styles.system} ref={ref}>
      <div className={styles.systemInner}>



        {/* Editorial Hero */}
        <div className={styles.editorialHero}>
          <FadeUp delay={0.1}>
            <h2 className={styles.editorialHeading}>
              Capabilities built for complex missions.
            </h2>
          </FadeUp>
          <FadeUp delay={0.2}>
            <p className={styles.editorialSub}>
              We combine embedded systems, autonomy, robotics, and AI to develop reliable technology for demanding operational environments.
            </p>
          </FadeUp>
        </div>

        {/* 3-Node Editorial Grid */}
        <div className={styles.editorialGrid} role="region" aria-label="Engineering approach" tabIndex={0}>
          {SYSTEM_NODES.map((node, i) => (
            <motion.div
              key={node.id}
              className={styles.editorialCard}
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.3 + (i * 0.1), duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            >
              <h3 aria-label={node.title} className={styles.editorialCardTitle}>
                <span aria-hidden="true" className={styles.titleDesktop}>{node.label.replace('\n', ' ')}</span>
                <span aria-hidden="true" className={styles.titleMobile}>{node.title}</span>
              </h3>
              <div className={styles.editorialCardDivider} />
              <p className={styles.editorialCardDesc}>{node.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* Strong Section Ending */}
        <FadeUp delay={0.5}>
          <div className={styles.editorialFooter}>
            <div className={styles.editorialFooterRule} />
            <div className={styles.editorialFooterContent}>
              <span className={styles.editorialFooterStatement}>
                From embedded hardware to autonomous intelligence — engineered as one system.
              </span>
              <Link href="/expertise" className={styles.editorialFooterLink}>
                Explore our expertise <span className={styles.editorialArrow}>→</span>
              </Link>
            </div>
          </div>
        </FadeUp>

      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────
   SECTION 03 — MISSION DOMAINS
───────────────────────────────────────────────────────── */
const DOMAINS = [
  {
    id: 'air',
    index: '01',
    label: 'AEROSPACE',
    focus: 'Autonomous aerial systems — navigation, control, sensing, real-time decisions.',
    detail: 'Fixed-wing, rotary, and multi-rotor aerial platforms designed for persistent surveillance, payload delivery, and intelligence gathering across complex airspace.',
    accent: '#A7A8A5',
    image: '/images/about/domain-air.jpg',
    imageAlt: 'Autonomous aerial platform representing Omoikane air systems capabilities.',
    imagePosition: 'center 30%',
    gradient: 'linear-gradient(90deg, rgba(10,12,16,0.9) 0%, rgba(10,12,16,0.6) 30%, rgba(10,12,16,0.1) 60%, transparent 80%)',
    tags: [],
    align: 'left',
  },
  {
    id: 'industrial',
    index: '02',
    label: 'INDUSTRIAL',
    focus: 'Automation, embedded control, and machine intelligence for demanding environments.',
    detail: 'High-performance embedded control systems, process automation platforms, and precision robotics for manufacturing, energy, and logistics.',
    accent: '#A7A8A5',
    image: '/images/about/domain-industrial.jpg',
    imageAlt: 'Precision robotic actuator machinery representing Omoikane industrial automation capabilities.',
    imagePosition: 'center center',
    gradient: 'linear-gradient(90deg, rgba(10,12,16,0.98) 0%, rgba(10,12,16,0.85) 25%, rgba(10,12,16,0.4) 55%, transparent 80%)',
    tags: [],
    align: 'left',
  },
  {
    id: 'defense',
    index: '03',
    label: 'DEFENSE',
    focus: 'Mission-critical electronics, situational awareness, AI-assisted capabilities.',
    detail: 'Advanced electronics and intelligent systems supporting C4ISR, signal processing, secure communications, and autonomous decision support in operational environments.',
    accent: '#E6E5E1',
    image: '/images/about/domain-ground.jpg',
    imageAlt: 'Rugged mission electronics representing Omoikane defense technology capabilities.',
    imagePosition: 'center 40%',
    gradient: 'linear-gradient(90deg, rgba(10,12,16,0.95) 0%, rgba(10,12,16,0.75) 30%, rgba(10,12,16,0.2) 60%, transparent 80%)',
    tags: [],
    align: 'left',
  },
];

function MissionDomainExplorer() {
  const [active, setActive] = useState('defense');
  const [imageStatus, setImageStatus] = useState({});
  const [pill, setPill] = useState({ x: 0, y: 0, width: 0, height: 0, ready: false });
  const tabsRef = useRef(null);
  const tabButtonRefs = useRef({});
  const activeDomain = DOMAINS.find((d) => d.id === active);

  useLayoutEffect(() => {
    const updatePill = () => {
      const container = tabsRef.current;
      const btn = tabButtonRefs.current[active];
      if (!container || !btn) return;
      const nextPill = {
        x: btn.offsetLeft,
        y: btn.offsetTop,
        width: btn.offsetWidth,
        height: btn.offsetHeight,
        ready: btn.offsetWidth > 0 && btn.offsetHeight > 0,
      };
      setPill((prev) =>
        prev.x === nextPill.x &&
        prev.y === nextPill.y &&
        prev.width === nextPill.width &&
        prev.height === nextPill.height &&
        prev.ready === nextPill.ready
          ? prev
          : nextPill
      );
    };

    updatePill();
    const container = tabsRef.current;
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updatePill) : null;
    if (ro && container) {
      ro.observe(container);
      Object.values(tabButtonRefs.current).forEach((el) => el && ro.observe(el));
    }
    window.addEventListener('resize', updatePill);
    document.fonts?.ready?.then(updatePill).catch(() => {});

    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', updatePill);
    };
  }, [active]);

  const handleTabKeyDown = (e, index) => {
    let nextIndex = null;
    if (e.key === 'ArrowRight') nextIndex = (index + 1) % DOMAINS.length;
    else if (e.key === 'ArrowLeft') nextIndex = (index - 1 + DOMAINS.length) % DOMAINS.length;
    else if (e.key === 'Home') nextIndex = 0;
    else if (e.key === 'End') nextIndex = DOMAINS.length - 1;
    if (nextIndex === null) return;
    e.preventDefault();
    const nextDomain = DOMAINS[nextIndex];
    setActive(nextDomain.id);
    tabButtonRefs.current[nextDomain.id]?.focus();
  };

  return (
    <section className={styles.domains}>
      <div className={styles.domainsInner}>
        {/* Header — left-aligned, above the image block */}
        <div className={styles.domainsHeader}>

          <FadeUp delay={0.08}>
            <h2 className={styles.domainsHeading}>MISSION DOMAINS</h2>
          </FadeUp>
          <FadeUp delay={0.14}>
            <p className={styles.domainsSub}>
              Technology for environments where reliability, awareness, and performance matter.
            </p>
          </FadeUp>
        </div>

        {/* Full-bleed cinematic image + overlay panel */}
        <FadeUp delay={0.1}>
          <div className={styles.domainStage} data-type-role="tag" aria-busy={!imageStatus[active]}>
            {/* Image layer — photos are revealed only after loading successfully */}
            <div className={styles.domainImageStack}>
              {DOMAINS.map((d) => (
                <div
                  key={d.id}
                  className={`${styles.domainImageLayer} ${active === d.id ? styles.domainImageLayerActive : ''}`}
                >
                  <Image
                    src={d.image}
                    alt={d.imageAlt}
                    className={`${styles.domainPhoto} ${imageStatus[d.id] === 'ready' ? styles.domainPhotoReady : ''}`}
                    onLoad={() => setImageStatus((current) => ({ ...current, [d.id]: 'ready' }))}
                    onError={() => setImageStatus((current) => ({ ...current, [d.id]: 'error' }))}
                    loading={d.id === 'defense' ? 'eager' : 'lazy'}
                    fill
                    sizes="(max-width: 768px) 100vw, 70vw"
                    style={{
                      objectFit: 'cover',
                      objectPosition: d.imagePosition,
                    }}
                  />
                  <div
                    className={styles.domainImageGrad}
                    style={{ background: d.gradient }}
                  />
                </div>
              ))}
            </div>

            {/* Glass Pill Tab Selector */}
            <div
              ref={tabsRef}
              className={styles.domainTabs}
              data-pill-ready={pill.ready ? 'true' : 'false'}
            >
              <span
                aria-hidden="true"
                className={styles.domainTabBar}
                style={
                  pill.ready
                    ? {
                        width: `${pill.width}px`,
                        height: `${pill.height}px`,
                        transform: `translate3d(${pill.x}px, ${pill.y}px, 0)`,
                        opacity: 1,
                      }
                    : { opacity: 0 }
                }
              />
              {DOMAINS.map((d, index) => (
                <button
                  key={d.id}
                  ref={(node) => {
                    if (node) tabButtonRefs.current[d.id] = node;
                  }}
                  type="button"
                  aria-pressed={active === d.id}
                  className={`${styles.domainTab} ${active === d.id ? styles.domainTabActive : ''}`}
                  onClick={() => setActive(d.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, index)}
                >
                  <span className={styles.domainTabLabel}>{d.label}</span>
                </button>
              ))}
            </div>

            {/* Text panel — position depends on domain align */}
            <AnimatePresence mode="wait">
              <motion.div
                key={active}
                className={styles.domainPanel}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              >

                <h3 className={styles.domainPanelLabel}>{activeDomain.label}</h3>
                <p className={styles.domainPanelFocus}>{activeDomain.focus}</p>
                <div className={styles.domainPanelDivider} />
                <p className={styles.domainPanelDetail}>{activeDomain.detail}</p>
                {activeDomain.tags && activeDomain.tags.length > 0 && (
                  <div className={styles.domainPanelTags}>
                    {activeDomain.tags.map((t) => (
                      <span key={t} className={styles.domainPanelTag}>{t}</span>
                    ))}
                  </div>
                )}

              </motion.div>
            </AnimatePresence>
          </div>
        </FadeUp>
      </div>
    </section>
  );
}



/* ─────────────────────────────────────────────────────────
   SECTION 06 — FAQS
───────────────────────────────────────────────────────── */
const FAQS = [
  {
    q: 'What is the core mission of Omoikane Innovations?',
    a: 'We develop embedded electronics, autonomous systems and platform integration for aerospace, defense and industrial applications. We design around the operating requirements of each project.'
  },
  {
    q: 'How do your autonomous systems integrate with existing infrastructure?',
    a: 'Integration depends on the host platform and its interfaces. Our team reviews the existing control, power and communication requirements before defining an integration approach.'
  },
  {
    q: 'What makes your robotic platforms suitable for extreme environments?',
    a: 'Environmental requirements vary by platform. We account for operating temperature, vibration and protection needs in the design and agree on the appropriate validation plan for each configuration.'
  },
  {
    q: 'Do you offer custom engineering for specialized mission requirements?',
    a: 'Yes. We work with customers on hardware, firmware and system integration requirements for their specific platform and operating conditions.'
  },
  {
    q: 'How does Omoikane ensure the security and resilience of communications?',
    a: 'Communication design depends on the application. We discuss RF or LTE integration, security requirements, power limits and validation with the customer before specifying a link architecture.'
  }
];

function FaqSection() {
  const [activeFaq, setActiveFaq] = useState(null);

  return (
    <section className={styles.faqSection} id="faq">
      <script type="application/ld+json">{JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQS.map(faq => ({ "@type": "Question", name: faq.q, acceptedAnswer: { "@type": "Answer", text: faq.a } })) })}</script>
      <div className={styles.faqContainer}>
        <div className={styles.faqHeader}>
          <FadeUp>
            <h2 className={styles.faqHeading}>FREQUENTLY ASKED QUESTIONS</h2>
          </FadeUp>
          <FadeUp delay={0.1}>
            <p className={styles.faqSub}>Clarity on our capabilities, methodologies, and engineering standards.</p>
          </FadeUp>
        </div>

        <div className={styles.faqList}>
          {FAQS.map((faq, idx) => {
            const isActive = activeFaq === idx;
            return (
              <FadeUp key={idx} delay={0.08 + idx * 0.04}>
                <div className={`${styles.faqItem} ${isActive ? styles.faqItemActive : ''}`}>
                  <h3 className={styles.faqQuestion}>
                    <button type="button" className={styles.faqQuestionRow}
                      aria-expanded={isActive} aria-controls={`faq-answer-${idx}`}
                      onClick={() => setActiveFaq(isActive ? null : idx)}>
                      <div className={styles.faqQuestionLeft}>
                        <span className={styles.faqText}>{faq.q}</span>
                      </div>
                      <span className={styles.faqIcon} aria-hidden="true">
                        <motion.div
                          animate={{ rotate: isActive ? 45 : 0 }}
                          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                        >
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M12 5v14M5 12h14" />
                          </svg>
                        </motion.div>
                      </span>
                    </button>
                  </h3>
                  <div className={styles.faqAnswerWrapper} id={`faq-answer-${idx}`} hidden={!isActive}>
                    <div className={styles.faqAnswer}>{faq.a}</div>
                  </div>
                </div>
              </FadeUp>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────
   SECTION 07 — FINAL BRAND STATEMENT
───────────────────────────────────────────────────────── */


/* ─────────────────────────────────────────────────────────
   PAGE ROOT
───────────────────────────────────────────────────────── */
export default function AboutPage() {
  return (
    <div className={styles.page}>
      <AboutHero />
      <AboutVision />
      <OmoikaneSystemArchitecture />
      <AboutMetrics />
      <CredentialsArchive />
      <MissionDomainExplorer />
      <FaqSection />
      <CallToAction />
    </div>
  );
}

/* ─────────────────────────────────────────────────────────
   CREDENTIALS ARCHIVE
───────────────────────────────────────────────────────── */
function CredentialsArchive() {
  return (
    <section className={styles.credSection}>
      <div className={styles.credContainer}>
        {/* Section Header */}
        <motion.div
          className={styles.credHeader}
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
        >
          <h2 className={styles.credHeading}>
            CERTIFICATIONS
          </h2>
          <p className={styles.credSubtext}>
            Standards and registrations supporting our engineering and operational practices.
          </p>
        </motion.div>

        <div className={styles.credGrid}>
          {/* Card 01 - ISO 9001:2015 */}
          <motion.div
            className={styles.credCard}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5 }}
          >
            <div className={styles.credCardLogo}>
              <Image
                src="/images/certifications/iso-9001.png"
                alt="ISO 9001:2015 Quality Management System mark"
                width={240}
                height={240}
                className={styles.credImageIso}
                quality={100}
              />
            </div>
            <div className={styles.credCardContent}>
              <h3 className={styles.credTitle}>ISO 9001:2015</h3>
              <p className={styles.credDesc}>
                Quality management system standards and process discipline.
              </p>
            </div>
          </motion.div>

          {/* Card 02 - MSME */}
          <motion.div
            className={styles.credCard}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <div className={styles.credCardLogo}>
              <Image
                src="/images/certifications/msme.png"
                alt="MSME Micro, Small & Medium Enterprise mark"
                width={340}
                height={140}
                className={styles.credImageMsme}
                quality={100}
              />
            </div>
            <div className={styles.credCardContent}>
              <h3 className={styles.credTitle}>MSME</h3>
              <p className={styles.credDesc}>
                Registration within the Micro, Small &amp; Medium Enterprises sector.
              </p>
            </div>
          </motion.div>
          {[
            { name: "Startup India", src: "/images/certifications/startup-india.png", width: 300, height: 82, description: "Government of India initiative supporting the startup ecosystem." },
            { name: "Startup Karnataka", src: "/images/certifications/startup-karnataka.svg", width: 343, height: 149, description: "Government of Karnataka initiative supporting innovation and startups." },
          ].map((program) => (
            <motion.div
              key={program.name}
              className={styles.credCard}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5 }}
            >
              <div className={styles.credCardLogo}>
                <Image src={program.src} alt={`${program.name} logo mark`} width={program.width} height={program.height} className={styles.credImageStartup} />
              </div>
              <div className={styles.credCardContent}>
                <h3 className={styles.credTitle}>{program.name}</h3>
                <p className={styles.credDesc}>{program.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
