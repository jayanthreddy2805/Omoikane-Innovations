"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import useMediaQuery from "@/hooks/useMediaQuery";
import useReducedMotionPreference from "@/hooks/useReducedMotionPreference";
import styles from "../Footer.module.css";

// Dynamic client-only import to ensure Three.js / WebGL executes strictly in browser
const NetworkVisual = dynamic(
  () => import("../FooterContent/NetworkVisual"),
  { ssr: false }
);

/**
 * FooterVisual
 * Modular wrapper component for the left visual panel in FooterHero.
 *
 * Eligible viewports (>= 768px with motion allowed) lazily initialize once
 * near the viewport, pause offscreen or in background tabs without rebuilding
 * the WebGL scene, and dispose cleanly on unmount or ineligibility.
 */
export default function FooterVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const isTabletOrDesktop = useMediaQuery("(min-width: 768px)");
  const reducedMotion = useReducedMotionPreference();
  const eligible = isTabletOrDesktop && !reducedMotion;
  const [lifecycle, setLifecycle] = useState({
    initialized: false,
    nearViewport: false,
    tabHidden: false,
  });

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const handleIneligible = () => {
      if (!media.matches || motion.matches) {
        setLifecycle({
          initialized: false,
          nearViewport: false,
          tabHidden: document.hidden,
        });
      }
    };

    media.addEventListener("change", handleIneligible);
    motion.addEventListener("change", handleIneligible);

    const element = ref.current;
    if (!element || !eligible) {
      return () => {
        media.removeEventListener("change", handleIneligible);
        motion.removeEventListener("change", handleIneligible);
      };
    }

    const handleVisibility = () => {
      setLifecycle((prev) => ({ ...prev, tabHidden: document.hidden }));
    };

    let idleId = 0;
    let fallbackTimer = 0;
    let cancelled = false;

    const scheduleInitialize = () => {
      if (cancelled) return;
      const activate = () => {
        if (!cancelled) {
          setLifecycle((prev) => (prev.initialized ? prev : { ...prev, initialized: true }));
        }
      };
      if (typeof window.requestIdleCallback === "function") {
        idleId = window.requestIdleCallback(activate, { timeout: 220 });
      } else {
        fallbackTimer = window.setTimeout(activate, 120);
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        const isNear = entry.isIntersecting;
        setLifecycle((prev) => ({
          ...prev,
          nearViewport: isNear,
          tabHidden: document.hidden,
        }));
        if (isNear) {
          scheduleInitialize();
        }
      },
      { rootMargin: "40px 0px" }
    );

    observer.observe(element);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      cancelled = true;
      if (idleId && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId);
      }
      if (fallbackTimer) window.clearTimeout(fallbackTimer);
      observer.disconnect();
      document.removeEventListener("visibilitychange", handleVisibility);
      media.removeEventListener("change", handleIneligible);
      motion.removeEventListener("change", handleIneligible);
    };
  }, [eligible]);

  const shouldRender = eligible && lifecycle.initialized;
  const paused = !eligible || !lifecycle.nearViewport || lifecycle.tabHidden;

  return (
    <div className={styles.visualWrapper} ref={ref} aria-hidden="true">
      {shouldRender && <NetworkVisual fillContainer paused={paused} />}
    </div>
  );
}
