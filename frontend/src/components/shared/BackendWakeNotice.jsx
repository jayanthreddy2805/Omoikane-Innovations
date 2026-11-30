"use client";

import { SLOW_WAKE_NOTICE_TEXT } from "@/lib/backendWarmup";
import styles from "./BackendWakeNotice.module.css";

export default function BackendWakeNotice({ visible, tone = "light" }) {
  return (
    <p
      className={tone === "dark" ? styles.darkNotice : styles.lightNotice}
      aria-live="polite"
      style={visible ? undefined : { position: "absolute", width: "1px", height: "1px", overflow: "hidden", clip: "rect(0, 0, 0, 0)", whiteSpace: "nowrap" }}
    >
      {visible ? SLOW_WAKE_NOTICE_TEXT : ""}
    </p>
  );
}

