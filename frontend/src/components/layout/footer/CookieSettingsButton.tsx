"use client";

import { OPEN_COOKIE_PREFERENCES_EVENT } from "@/lib/cookieConsent";

export default function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <button
      className={className}
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_COOKIE_PREFERENCES_EVENT))}
    >
      Cookie settings
    </button>
  );
}

