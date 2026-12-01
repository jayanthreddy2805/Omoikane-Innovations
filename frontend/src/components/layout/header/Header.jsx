"use client";
import * as React from "react";
import Link, { handleSamePageScroll } from "@/components/shared/IntentLink";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import useReducedMotionPreference from "@/hooks/useReducedMotionPreference";
import styles from "./Header.module.css";

// ─── Search index — all searchable pages ──────────────────────────
const SEARCH_INDEX = [
  { title: "Home", desc: "Omoikane Innovations — Aerospace, Defense & Embedded Systems", href: "/" },
  { title: "Technology", desc: "Our advanced technology stack and engineering capabilities", href: "/expertise" },
  { title: "Products", desc: "Mission-critical flight controllers, ESCs, GNSS, and tactical communications", href: "/work" },
  { title: "About Us", desc: "Learn about Omoikane Innovations, our mission and history", href: "/about" },
  { title: "Leadership", desc: "Leadership philosophy, engineering teams, and operational approach", href: "/leadership" },
  { title: "Contact", desc: "Get in touch with the Omoikane team", href: "/contact" },
  { title: "Software Development", desc: "Full-stack web, distributed systems, AI & cloud platforms", href: "/careers/software" },
  { title: "Electrical Engineering", desc: "Hardware, PCB design, RF & embedded systems", href: "/careers/electrical" },
  { title: "Mechanical Engineering", desc: "CAD design, structural analysis, simulation & thermal engineering", href: "/careers/mechanical" },
  { title: "OFC-X Flight Controller", desc: "STM32 / AT32 MCU flight control platform for autonomous UAVs", href: "/work#ofc-x" },
  { title: "OESC-60 / OESC-100 Motor Controller", desc: "60A / 100A 4-in-1 electronic speed controller platform for multirotor propulsion", href: "/work#oesc" },
  { title: "OGN-X GNSS / GPS Module", desc: "Multi-constellation GNSS / GPS navigation module with RTK-ready architecture", href: "/work#ogn-x" },
  { title: "OCOM-X Communication System", desc: "RF / LTE secure link communication architecture for connected systems", href: "/work#ocom-x" },
  { title: "Aerospace Technology", desc: "UAV platforms, flight control, avionics and RF communication", href: "/expertise#aerospace" },
  { title: "Defense Systems", desc: "Secure communications, autonomous surveillance, rugged electronics", href: "/expertise#defense" },
  { title: "Software Development Careers", desc: "React, Next.js, Python, AI Developer, Embedded Firmware roles", href: "/careers/software" },
  { title: "Mechanical Engineering Careers", desc: "CAD, structural analysis, assembly engineering roles", href: "/careers/mechanical" },
  { title: "Electrical Engineering Careers", desc: "Hardware, RF & embedded systems engineering roles", href: "/careers/electrical" },
  { title: "Apply", desc: "Submit your application and resume to Omoikane Innovations", href: "/apply" },
  { title: "FAQ", desc: "Frequently asked questions about engineering, products and standards", href: "/about#faq" },
  { title: "Privacy Notice", desc: "How Omoikane Innovations handles website information", href: "/privacy" },
  { title: "Website Terms", desc: "Terms for using the Omoikane Innovations public website", href: "/terms" },
];

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Technology", href: "/expertise" },
  { label: "Products", href: "/work" },
  { label: "About Us", href: "/about" },
  { label: "Leadership", href: "/leadership" },
  {
    label: "Careers",
    href: "/careers",
    activePath: "/careers",
    dropdown: [
      { title: "Software Development", desc: "Software, AI & real-time systems", href: "/careers/software" },
      { title: "Mechanical Engineering", desc: "Product, structures & integration", href: "/careers/mechanical" },
      { title: "Electrical Engineering", desc: "Hardware, RF & embedded systems", href: "/careers/electrical" },
    ],
  },
];

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();


  const [careersOpen, setCareersOpen] = React.useState(false);
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [mobileCareersOpen, setMobileCareersOpen] = React.useState(false);
  const [isHidden, setIsHidden] = React.useState(false);

  const [isScrolled, setIsScrolled] = React.useState(false);
  React.useEffect(() => {
    const top = document.getElementById('header-top-threshold');
    const bottom = document.getElementById('header-bottom-threshold');
    const topObserver = new IntersectionObserver(([entry]) => setIsScrolled(entry.boundingClientRect.top < 0));
    const bottomObserver = new IntersectionObserver(([entry]) => setIsHidden(entry.isIntersecting), { rootMargin: '0px 0px 200px 0px' });
    if (top) topObserver.observe(top);
    if (bottom) bottomObserver.observe(bottom);
    return () => { topObserver.disconnect(); bottomObserver.disconnect(); };
  }, []);

  const searchInputRef = React.useRef(null);
  const searchButtonRef = React.useRef(null);
  const searchOpenerRef = React.useRef(null);
  const searchDialogRef = React.useRef(null);
  const mobileButtonRef = React.useRef(null);
  const mobileCloseButtonRef = React.useRef(null);
  const mobileDrawerRef = React.useRef(null);
  const careersRef = React.useRef(null);
  const closeTimer = React.useRef(null);
  const reducedMotion = useReducedMotionPreference();

  React.useEffect(() => {
    return () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, []);

  // Close on route change
  const prevPathnameRef = React.useRef(pathname);
  React.useEffect(() => {
    if (prevPathnameRef.current === pathname) return;
    prevPathnameRef.current = pathname;
    const frame = window.requestAnimationFrame(() => {
      setCareersOpen(false);
      setSearchOpen(false);
      setMobileOpen(false);
      setMobileCareersOpen(false);
      setSearchQuery("");
    });

    return () => window.cancelAnimationFrame(frame);
  }, [pathname]);

  // Search is a modal: focus its input, then return to its opener on close.
  React.useEffect(() => {
    if (!searchOpen) return;
    const opener = searchOpenerRef.current || searchButtonRef.current;
    const focusTargets = [opener, searchButtonRef.current, mobileButtonRef.current];
    const frame = requestAnimationFrame(() => searchInputRef.current?.focus());
    return () => {
      cancelAnimationFrame(frame);
      // Rotation can hide the original opener behind the other header layout.
      const target = focusTargets.find(element => element?.isConnected && element.getClientRects().length > 0);
      target?.focus();
    };
  }, [searchOpen]);

  const containSearchFocus = (event) => {
    if (event.key !== "Tab" || !searchDialogRef.current) return;
    const controls = Array.from(searchDialogRef.current.querySelectorAll('a[href], button:not([disabled]), input:not([disabled])'))
      .filter(element => element.getClientRects().length > 0);
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  };

  // Lock body scroll and manage drawer focus while sideways menu is open.
  React.useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const frame = requestAnimationFrame(() => mobileCloseButtonRef.current?.focus());
    const media = window.matchMedia("(min-width: 1200px)");
    const handleDesktopBreakpoint = (e) => {
      if (e.matches) {
        setMobileOpen(false);
        setMobileCareersOpen(false);
      }
    };
    media.addEventListener("change", handleDesktopBreakpoint);
    return () => {
      cancelAnimationFrame(frame);
      media.removeEventListener("change", handleDesktopBreakpoint);
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileOpen]);

  const containDrawerFocus = (event) => {
    if (event.key !== "Tab" || !mobileDrawerRef.current) return;
    const controls = Array.from(mobileDrawerRef.current.querySelectorAll('a[href], button:not([disabled])'))
      .filter(element => element.getClientRects().length > 0);
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  };

  // Close on Escape
  React.useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") {
        if (mobileOpen) mobileButtonRef.current?.focus();
        setSearchOpen(false);
        setCareersOpen(false);
        setMobileOpen(false);
        setMobileCareersOpen(false);
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  // Search results
  const searchResults = React.useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    return SEARCH_INDEX.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.desc.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const handleLogoClick = (e) => {
    // Allow new tab or special modifier clicks (Cmd, Ctrl, Shift, Alt, middle-click)
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }

    setMobileOpen(false);
    setCareersOpen(false);

    if (pathname === "/") {
      e.preventDefault();
      const scrollBehavior = reducedMotion ? "auto" : "smooth";
      const hero = document.getElementById("hero");
      if (hero) {
        hero.scrollIntoView({ behavior: scrollBehavior, block: "start" });
      }
      window.scrollTo({ top: 0, behavior: scrollBehavior });
    } else {
      window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
    }
  };

  const isDarkHero = pathname === "/";
  const isWhiteNav = pathname === "/expertise";
  const hideHeader = !mobileOpen && !searchOpen && isHidden && isScrolled;

  return (
    <>
      <header
        className={`${styles.header} ${isScrolled ? styles.headerScrolled : (isDarkHero ? styles.headerOnDark : (isWhiteNav ? styles.headerWhite : ""))} ${mobileOpen ? styles.headerMobileOpen : ""}`}
        style={{
          transform: hideHeader ? "translateY(-100%)" : `translateY(${isScrolled ? 16 : 0}px)`,
          opacity: hideHeader ? 0 : 1,
          transition: reducedMotion ? "none" : "transform 0.3s ease-in-out, opacity 0.3s ease-in-out",
        }}
      >
        {/* ── LOGO ── */}
        <Link href="/" scroll={true} className={styles.logoLink} onClick={handleLogoClick} aria-label="Omoikane Innovations">
          <Image
            src="/images/shared/omoikane-logo.png"
            alt=""
            width={56}
            height={56}
            loading="eager"
            decoding="async"
            className={styles.logoImage}
          />
          <div className={styles.logoBrand}>
            <span className={styles.logoName}>OMOIKANE </span>
            <span className={styles.logoSub}>INNOVATIONS</span>
          </div>
        </Link>

        {/* ── PILL NAV ── */}
        <nav className={styles.pillNav}>
          <ul className={styles.pillList}>
            {NAV_LINKS.map((item) => {
              const activePath = item.activePath || item.href;
              const isActive = activePath === "/"
                ? pathname === "/"
                : pathname?.startsWith(activePath);

              if (item.dropdown) {
                return (
                  <li
                    key={item.label}
                    className={styles.pillItem}
                    ref={careersRef}
                    onMouseEnter={() => {
                      if (closeTimer.current) clearTimeout(closeTimer.current);
                      setCareersOpen(true);
                    }}
                    onMouseLeave={() => {
                      closeTimer.current = setTimeout(() => setCareersOpen(false), 120);
                    }}
                  >
                    <button
                      type="button"
                      className={`${styles.pillBtn} ${isActive ? styles.pillActive : ""}`}
                      onClick={() => setCareersOpen((open) => !open)}
                      aria-expanded={careersOpen}
                      aria-controls={careersOpen ? "careers-dropdown" : undefined}
                    >
                      {item.label}
                      <svg
                        style={{
                          transform: careersOpen ? "rotate(180deg)" : "rotate(0deg)",
                          transition: reducedMotion ? "none" : "transform 0.2s",
                        }}
                        width="10" height="6" viewBox="0 0 10 6" fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>

                    {careersOpen && (
                      <div
                        id="careers-dropdown"
                        className={styles.dropdown}
                        style={{ transform: "translateX(-50%)" }}
                        onMouseEnter={() => {
                          if (closeTimer.current) clearTimeout(closeTimer.current);
                          setCareersOpen(true);
                        }}
                        onMouseLeave={() => {
                          closeTimer.current = setTimeout(() => setCareersOpen(false), 120);
                        }}
                      >
                        <div className={styles.dropdownLabel}>Open Roles</div>
                        {item.dropdown.map((opt) => (
                          <Link
                            key={opt.href}
                            href={opt.href}
                            onClick={() => setCareersOpen(false)}
                            className={`${styles.dropdownItem} ${pathname === opt.href ? styles.dropdownItemActive : ""}`}
                          >
                            <div className={styles.dropdownItemContent}>
                              <span className={styles.dropdownItemTitle}>{opt.title}</span>
                              <span className={styles.dropdownItemDesc}>{opt.desc}</span>
                            </div>
                            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg" className={styles.dropdownArrow}>
                              <path d="M4.5 2.5L8 6L4.5 9.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          </Link>
                        ))}
                      </div>
                    )}
                  </li>
                );
              }

              return (
                <li key={item.label} className={styles.pillItem}>
                  <Link
                    href={item.href}
                    className={`${styles.pillBtn} ${isActive ? styles.pillActive : ""}`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* ── RIGHT ACTIONS ── */}
        <div className={styles.rightActions}>
          {/* Search — plain ghost (like Login) */}
          <button
            ref={searchButtonRef}
            className={styles.searchTrigger}
            onClick={() => {
              searchOpenerRef.current = searchButtonRef.current;
              setSearchOpen(true);
            }}
            aria-label="Search"
            aria-haspopup="dialog"
            aria-expanded={searchOpen}
            aria-controls={searchOpen ? "site-search-dialog" : undefined}
          >
            <svg width="17" height="17" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="7.5" cy="7.5" r="5.5" stroke="currentColor" strokeWidth="1.5" />
              <path d="M13 13L16 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <span>Search</span>
          </button>

          {/* Contact — filled pill CTA (like Sign Up) */}
          <Link href="/contact" className={styles.contactBtn}>
            Contact
          </Link>
        </div>

        {/* ── MOBILE HAMBURGER ── */}
        <button
          ref={mobileButtonRef}
          type="button"
          className={styles.hamburger}
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Menu"
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
        >
          <span className={`${styles.bar} ${mobileOpen ? styles.barTop : ""}`} />
          <span className={`${styles.bar} ${mobileOpen ? styles.barMid : ""}`} />
          <span className={`${styles.bar} ${mobileOpen ? styles.barBot : ""}`} />
        </button>
      </header>

      {/* ── SIDEWAYS MOBILE NAVIGATION DRAWER ── */}
      <div
        className={`${styles.mobileBackdrop} ${mobileOpen ? styles.mobileBackdropOpen : ""}`}
        aria-hidden="true"
        onClick={() => {
          setMobileOpen(false);
          mobileButtonRef.current?.focus();
        }}
      />
      <aside
        id="mobile-navigation"
        ref={mobileDrawerRef}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        aria-hidden={!mobileOpen}
        inert={!mobileOpen}
        onKeyDown={containDrawerFocus}
        className={`${styles.mobileDrawer} ${mobileOpen ? styles.mobileDrawerOpen : ""}`}
      >
        <div className={styles.drawerTopBar}>
          <Link href="/" scroll={true} className={styles.drawerBrand} onClick={handleLogoClick} aria-label="Omoikane Innovations">
            <Image
              src="/images/shared/omoikane-logo.png"
              alt=""
              width={40}
              height={40}
              className={styles.drawerLogoImg}
            />
            <div className={styles.drawerBrandText}>
              <span className={styles.drawerBrandName}>OMOIKANE</span>
              <span className={styles.drawerBrandSub}>INNOVATIONS</span>
            </div>
          </Link>

          <button
            ref={mobileCloseButtonRef}
            type="button"
            className={styles.drawerCloseBtn}
            aria-label="Close navigation menu"
            onClick={() => {
              setMobileOpen(false);
              mobileButtonRef.current?.focus();
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6L18 18M6 18L18 6" />
            </svg>
          </button>
        </div>

        <nav className={styles.drawerNav} aria-label="Primary mobile navigation">
          {NAV_LINKS.map((item) => {
            const isItemActive = item.href === "/"
              ? pathname === "/"
              : pathname?.startsWith(item.activePath || item.href);

            return (
              <React.Fragment key={item.label}>
                {item.dropdown ? (
                  <>
                    <button
                      type="button"
                      className={`${styles.drawerRow} ${isItemActive ? styles.drawerRowActive : ""}`}
                      onClick={() => setMobileCareersOpen((open) => !open)}
                      aria-expanded={mobileCareersOpen}
                      aria-controls="mobile-career-categories"
                    >
                      <span className={styles.drawerRowLabel}>{item.label}</span>
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className={`${styles.drawerChevron} ${mobileCareersOpen ? styles.drawerChevronOpen : ""}`}
                        aria-hidden="true"
                      >
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    </button>
                    {mobileCareersOpen && (
                      <div id="mobile-career-categories" className={styles.drawerSubMenu}>
                        {item.dropdown.map((opt) => (
                          <Link
                            key={opt.href}
                            href={opt.href}
                            onClick={() => setMobileOpen(false)}
                            className={`${styles.drawerSubLink} ${pathname === opt.href ? styles.drawerSubLinkActive : ""}`}
                          >
                            <span>{opt.title}</span>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M7 17L17 7M17 7H8M17 7V16" />
                            </svg>
                          </Link>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <Link
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`${styles.drawerRow} ${isItemActive ? styles.drawerRowActive : ""}`}
                  >
                    <span className={styles.drawerRowLabel}>{item.label}</span>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={styles.drawerRowArrow} aria-hidden="true">
                      <path d="M7 17L17 7M17 7H8M17 7V16" />
                    </svg>
                  </Link>
                )}
              </React.Fragment>
            );
          })}

          <button
            type="button"
            className={styles.drawerSearchRow}
            onClick={() => {
              searchOpenerRef.current = mobileButtonRef.current;
              setMobileOpen(false);
              setSearchOpen(true);
            }}
          >
            <span className={styles.drawerSearchInner}>
              <svg width="17" height="17" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                <circle cx="7.5" cy="7.5" r="5.5" stroke="currentColor" strokeWidth="1.75" />
                <path d="M13 13L16 16" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
              </svg>
              <span>Search</span>
            </span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={styles.drawerRowArrow} aria-hidden="true">
              <path d="M7 17L17 7M17 7H8M17 7V16" />
            </svg>
          </button>
        </nav>

        <div className={styles.drawerFooter}>
          <Link href="/contact" className={styles.drawerCtaBtn} onClick={() => setMobileOpen(false)}>
            <span>Contact Us</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M7 17L17 7M17 7H8M17 7V16" />
            </svg>
          </Link>
        </div>
      </aside>

      {/* ── SEARCH OVERLAY ── */}
      {searchOpen && (
        <>
          <div
            className={styles.searchBackdrop}
            onClick={() => setSearchOpen(false)}
          />
          <div
            className={styles.searchModal}
            id="site-search-dialog"
            ref={searchDialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="site-search-label"
            onKeyDown={containSearchFocus}
          >
              <label id="site-search-label" htmlFor="site-search" className={styles.searchLabel}>Search this website</label>
              <div className={styles.searchInputRow}>
                <svg width="20" height="20" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg" className={styles.searchIcon}>
                  <circle cx="7.5" cy="7.5" r="5.5" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M13 13L16 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
                <input
                  ref={searchInputRef}
                  id="site-search"
                  type="text"
                  placeholder="Search pages, roles, technologies…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={styles.searchInput}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && searchResults.length > 0) {
                      const dest = searchResults[0].href;
                      if (!handleSamePageScroll(dest) && typeof window !== "undefined") {
                        router.push(dest);
                      }
                      setSearchOpen(false);
                    }
                  }}
                />
                <button type="button" className={styles.searchClose} aria-label="Close search" onClick={() => setSearchOpen(false)}>
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="m6 6 12 12M6 18 18 6" /></svg>
                </button>
              </div>

              <div className={styles.searchResults}>
                {searchQuery.trim() === "" && (
                  <div className={styles.searchHint}>
                    {SEARCH_INDEX.slice(0, 6).map((item) => (
                      <Link key={`${item.title}-${item.href}`} href={item.href} className={styles.searchResultItem} onClick={() => setSearchOpen(false)}>
                        <span className={styles.searchResultTitle}>{item.title}</span>
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className={styles.searchResultArrow}>
                          <path d="M4.5 2.5L8 6L4.5 9.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </Link>
                    ))}
                  </div>
                )}

                {searchQuery.trim() !== "" && searchResults.length === 0 && (
                  <div className={styles.searchEmpty}>No results for “<strong>{searchQuery}</strong>”</div>
                )}

                {searchResults.map((item) => (
                  <Link key={`${item.title}-${item.href}`} href={item.href} className={styles.searchResultItem} onClick={() => setSearchOpen(false)}>
                    <div>
                      <div className={styles.searchResultTitle}>{item.title}</div>
                      <div className={styles.searchResultDesc}>{item.desc}</div>
                    </div>
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className={styles.searchResultArrow}>
                      <path d="M4.5 2.5L8 6L4.5 9.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </Link>
                ))}
              </div>
            </div>
          </>
        )}
    </>
  );
}
