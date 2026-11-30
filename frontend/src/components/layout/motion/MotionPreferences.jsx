"use client";

import { LazyMotion, MotionConfig } from "framer-motion";

function waitForIdleOrInteraction() {
  if (typeof window === "undefined") {
    return Promise.resolve();
  }
  if (window.location.pathname.startsWith("/leadership")) {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      window.removeEventListener("pointerdown", done);
      window.removeEventListener("keydown", done);
      clearTimeout(timer);
      resolve();
    };
    window.addEventListener("pointerdown", done, { once: true, passive: true });
    window.addEventListener("keydown", done, { once: true, passive: true });
    const timer = window.setTimeout(() => {
      if ("requestIdleCallback" in window) {
        window.requestIdleCallback(done, { timeout: 1000 });
      } else {
        done();
      }
    }, 2500);
  });
}

const loadFeatures = () =>
  waitForIdleOrInteraction().then(() => import("framer-motion").then((mod) => mod.domAnimation));

export default function MotionPreferences({ children }) {
  return (
    <LazyMotion features={loadFeatures}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
