"use client";

import { useSyncExternalStore } from "react";
import { Analytics } from "@vercel/analytics/next";
import {
  getCookieConsentSnapshot,
  readCookieConsent,
  subscribeCookieConsent,
} from "@/lib/cookieConsent";

const serverConsentSnapshot = () => undefined;

function removeSensitiveUrlData(event) {
  if (!readCookieConsent()?.analytics) return null;

  try {
    const url = new URL(event.url, window.location.origin);
    url.search = "";
    url.hash = "";
    return { ...event, url: url.toString() };
  } catch {
    return null;
  }
}

export default function ConsentAwareAnalytics() {
  const consentSnapshot = useSyncExternalStore(
    subscribeCookieConsent,
    getCookieConsentSnapshot,
    serverConsentSnapshot
  );

  if (consentSnapshot !== "analytics") return null;
  if (typeof window !== "undefined" && ["localhost", "127.0.0.1"].includes(window.location.hostname)) {
    return null;
  }

  return <Analytics scriptSrc="/_vercel/insights/script.js" endpoint="/_vercel/insights" beforeSend={removeSensitiveUrlData} />;
}
