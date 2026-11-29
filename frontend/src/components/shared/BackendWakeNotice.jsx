"use client";

import { SLOW_WAKE_NOTICE_TEXT } from "@/lib/backendWarmup";
import styles from "./BackendWakeNotice.module.css";

export default function BackendWakeNotice({ visible, tone = "light" }) {
  if (!visible) return null;

  return (
    <p
      className={tone === "dark" ? styles.darkNotice : styles.lightNotice}
      aria-live="polite"
    >
      {SLOW_WAKE_NOTICE_TEXT}
    </p>
  );
}

