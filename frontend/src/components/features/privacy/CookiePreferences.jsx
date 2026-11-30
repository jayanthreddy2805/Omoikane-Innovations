"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  getCookieConsentSnapshot,
  OPEN_COOKIE_PREFERENCES_EVENT,
  readCookieConsent,
  subscribeCookieConsent,
  writeCookieConsent,
} from "@/lib/cookieConsent";
import styles from "./CookiePreferences.module.css";

const FOCUSABLE = [
  "button:not([disabled])",
  "input:not([disabled])",
  "a[href]",
  "[tabindex]:not([tabindex='-1'])",
].join(",");
const serverConsentSnapshot = () => undefined;

export default function CookiePreferences() {
  const consentSnapshot = useSyncExternalStore(
    subscribeCookieConsent,
    getCookieConsentSnapshot,
    serverConsentSnapshot
  );
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(false);
  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);
  const returnFocusRef = useRef(null);

  useEffect(() => {
    const openPreferences = () => {
      returnFocusRef.current = document.activeElement;
      const savedConsent = readCookieConsent();
      setAnalyticsEnabled(savedConsent?.analytics ?? false);
      setPreferencesOpen(true);
    };

    window.addEventListener(OPEN_COOKIE_PREFERENCES_EVENT, openPreferences);
    return () => {
      window.removeEventListener(OPEN_COOKIE_PREFERENCES_EVENT, openPreferences);
    };
  }, []);

  useLayoutEffect(() => {
    if (!preferencesOpen) return undefined;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = originalOverflow;
      const fallbackTarget = document.querySelector('[data-cookie-settings], footer button, main');
      const focusTarget = returnFocusRef.current?.isConnected ? returnFocusRef.current : fallbackTarget;
      window.requestAnimationFrame(() => focusTarget?.focus?.());
    };
  }, [preferencesOpen]);

  const saveConsent = (analytics) => {
    writeCookieConsent({ analytics });
    setPreferencesOpen(false);
  };

  const openPreferences = () => {
    returnFocusRef.current = document.activeElement;
    setAnalyticsEnabled(consentSnapshot === "analytics");
    setPreferencesOpen(true);
  };

  const handleDialogKeyDown = (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      setPreferencesOpen(false);
      return;
    }

    if (event.key !== "Tab" || !dialogRef.current) return;
    const controls = Array.from(dialogRef.current.querySelectorAll(FOCUSABLE))
      .filter((element) => element.getClientRects().length > 0);
    const first = controls[0];
    const last = controls[controls.length - 1];

    if (event.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    } else if (!dialogRef.current.contains(document.activeElement)) {
      event.preventDefault();
      first?.focus();
    }
  };

  return (
    <>
      {consentSnapshot === null ? (
        <section
          className={styles.banner}
          role="region"
          aria-label="Cookie choices"
          aria-hidden={preferencesOpen}
          inert={preferencesOpen}
          style={preferencesOpen ? { visibility: "hidden", pointerEvents: "none" } : undefined}
        >
          <div className={styles.bannerCopy}>
            <h2>Cookie choices</h2>
            <p>
              Essential cookies run this site. Analytics is optional and off by default.
            </p>
          </div>
          <div className={styles.bannerActions}>
            <button className={styles.secondaryButton} type="button" onClick={() => saveConsent(false)}>
              Essential only
            </button>
            <button className={styles.primaryButton} type="button" onClick={() => saveConsent(true)}>
              Allow analytics
            </button>
            <button className={styles.textButton} type="button" onClick={openPreferences}>
              Manage preferences
            </button>
          </div>
        </section>
      ) : null}

      {preferencesOpen ? (
        <div
          className={styles.backdrop}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setPreferencesOpen(false);
          }}
        >
          <section
            ref={dialogRef}
            tabIndex={-1}
            className={styles.dialog}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cookie-preferences-title"
            aria-describedby="cookie-preferences-description"
            onKeyDown={handleDialogKeyDown}
          >
            <div className={styles.dialogHeader}>
              <div>
                <p className={styles.eyebrow} data-type-role="eyebrow">Privacy controls</p>
                <h2 id="cookie-preferences-title">Cookie preferences</h2>
              </div>
              <button
                ref={closeButtonRef}
                className={styles.closeButton}
                type="button"
                aria-label="Close cookie preferences"
                onClick={() => setPreferencesOpen(false)}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20">
                  <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            <p id="cookie-preferences-description" className={styles.description} data-type-role="desc">
              Choose whether optional analytics may be used. Your selection is saved for
              six months and can be changed from the footer at any time.
            </p>

            <div className={styles.preferenceList}>
              <div className={styles.preferenceRow}>
                <div>
                  <h3>Essential cookies</h3>
                  <p>Required to remember your cookie choice and provide core website functions.</p>
                </div>
                <span className={styles.alwaysOn}>Always on</span>
              </div>

              <div className={styles.preferenceRow}>
                <div>
                  <label htmlFor="analytics-cookie-switch" id="analytics-pref-label" className={styles.preferenceTitle}>Analytics</label>
                  <p id="analytics-pref-desc" className={styles.preferenceText}>
                    Uses Vercel Web Analytics to measure anonymous, aggregated visits without
                    third-party cookies. Off by default.
                  </p>
                </div>
                <span className={styles.switch}>
                  <input
                    id="analytics-cookie-switch"
                    type="checkbox"
                    aria-labelledby="analytics-pref-label"
                    aria-describedby="analytics-pref-desc"
                    checked={analyticsEnabled}
                    onChange={(event) => setAnalyticsEnabled(event.target.checked)}
                  />
                  <span className={styles.switchTrack} aria-hidden="true" />
                  <span className={styles.switchLabel} aria-hidden="true">{analyticsEnabled ? "On" : "Off"}</span>
                </span>
              </div>
            </div>

            <div className={styles.dialogActions}>
              <button className={styles.primaryButton} type="button" onClick={() => saveConsent(analyticsEnabled)}>
                Save preferences
              </button>
            </div>
          </section>
        </div>
      ) : null}
    </>
  );
}
