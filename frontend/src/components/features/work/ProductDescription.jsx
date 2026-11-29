"use client";

import { useEffect, useId, useRef, useState } from "react";
import styles from "./WorkClient.module.css";

const MOBILE_QUERY = "(max-width: 768px)";

/**
 * Keeps the compact 5-line preview on mobile while exposing the full product
 * description on demand via a keyboard-accessible disclosure button.
 */
export default function ProductDescription({ productId, text }) {
  const [expanded, setExpanded] = useState(false);
  const [canExpand, setCanExpand] = useState(false);
  const textRef = useRef(null);
  const regionId = useId();

  useEffect(() => {
    const el = textRef.current;
    if (!el) return undefined;

    const media = window.matchMedia(MOBILE_QUERY);
    let rafId = 0;

    const measure = () => {
      rafId = 0;
      if (!media.matches) {
        setCanExpand(false);
        return;
      }

      const cs = getComputedStyle(el);
      const lineHeight = parseFloat(cs.lineHeight) || 24.8;
      const maxPreviewHeight = Math.ceil(lineHeight * 5) + 2;

      if (!expanded) {
        setCanExpand(el.scrollHeight > el.clientHeight + 1);
      } else {
        setCanExpand(el.scrollHeight > maxPreviewHeight);
      }
    };

    const scheduleMeasure = () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(measure);
    };

    scheduleMeasure();

    const resizeObserver =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(scheduleMeasure) : null;
    resizeObserver?.observe(el);
    media.addEventListener("change", scheduleMeasure);
    document.fonts?.addEventListener?.("loadingdone", scheduleMeasure);
    document.fonts?.ready?.then(scheduleMeasure).catch(() => {});

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      media.removeEventListener("change", scheduleMeasure);
      document.fonts?.removeEventListener?.("loadingdone", scheduleMeasure);
    };
  }, [expanded, text]);

  return (
    <div className={styles.descriptionBlock} data-product-desc-wrapper={productId}>
      <div id={regionId}>
        <p
          ref={textRef}
          data-product-desc="true"
          className={`${styles.productDescription} ${expanded ? styles.productDescriptionExpanded : ""}`}
        >
          {text}
        </p>
      </div>
      {canExpand ? (
        <button
          type="button"
          className={styles.readMoreBtn}
          aria-expanded={expanded}
          aria-controls={regionId}
          onClick={() => setExpanded((prev) => !prev)}
        >
          {expanded ? "Show less" : "Read more"}
        </button>
      ) : null}
    </div>
  );
}

