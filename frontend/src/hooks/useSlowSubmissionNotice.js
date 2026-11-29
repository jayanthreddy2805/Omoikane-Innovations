"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SLOW_SUBMISSION_THRESHOLD_MS } from "@/lib/backendWarmup";

/**
 * Reveals an idle-wake hint only when a submission stays pending beyond
 * SLOW_SUBMISSION_THRESHOLD_MS, keeping fast warm submissions visually identical.
 */
export function useSlowSubmissionNotice(delayMs = SLOW_SUBMISSION_THRESHOLD_MS) {
  const [showSlowNotice, setShowSlowNotice] = useState(false);
  const timerRef = useRef(null);

  const clearNoticeTimer = useCallback(() => {
    if (timerRef.current !== null) {
      globalThis.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const beginSubmissionWait = useCallback(() => {
    clearNoticeTimer();
    setShowSlowNotice(false);
    timerRef.current = globalThis.setTimeout(() => {
      timerRef.current = null;
      setShowSlowNotice(true);
    }, delayMs);
  }, [clearNoticeTimer, delayMs]);

  const endSubmissionWait = useCallback(() => {
    clearNoticeTimer();
    setShowSlowNotice(false);
  }, [clearNoticeTimer]);

  useEffect(() => clearNoticeTimer, [clearNoticeTimer]);

  return { showSlowNotice, beginSubmissionWait, endSubmissionWait };
}

