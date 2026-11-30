"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import Link from "@/components/shared/IntentLink";
import { API_BASE_URL } from "@/lib/apiBaseUrl";
import BackendWakeNotice from "@/components/shared/BackendWakeNotice";
import { useSlowSubmissionNotice } from "@/hooks/useSlowSubmissionNotice";
import {
  fetchWithTimeout,
  isAbortTimeoutError,
  isTransientWakeStatus,
  WAKE_TIMEOUT_ERROR_TEXT,
  warmBackendApi,
} from "@/lib/backendWarmup";
import styles from "./NewsletterSubscriptionForm.module.css";

type FormStatus = "idle" | "submitting" | "success" | "error";

export default function NewsletterSubscriptionForm() {
  const [status, setStatus] = useState<FormStatus>("idle");
  const [message, setMessage] = useState("");
  const abortRef = useRef<AbortController | null>(null);
  const isMountedRef = useRef(true);
  const { showSlowNotice, beginSubmissionWait, endSubmissionWait } = useSlowSubmissionNotice();

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      abortRef.current?.abort();
    };
  }, []);

  function clearFeedback() {
    if (status === "error" || status === "success") {
      setStatus("idle");
      setMessage("");
    }
  }

  if (!API_BASE_URL) {
    return (
      <p className={styles.privacyNote}>
        To request company updates, email <a href="mailto:info@omoikaneinnovations.com?subject=Company%20updates%20request">our team</a>.
        Please say that you agree to receive them. Read our <Link href="/privacy">Privacy Notice</Link>.
      </p>
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "submitting") return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    const email = String(formData.get("email") || "").trim();
    const consent = formData.get("consent") === "on";

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setStatus("submitting");
    setMessage("");
    beginSubmissionWait();

    try {
      const response = await fetchWithTimeout(`${API_BASE_URL}/api/subscriptions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, consent, website: String(formData.get("website") || "") }),
        signal: controller.signal,
      });
      const data = await response.json().catch(() => null);
      if (!isMountedRef.current || controller.signal.aborted) return;

      if (response.ok) {
        setStatus("success");
        setMessage(data?.message || "You are subscribed to company updates.");
        form.reset();
        return;
      }

      setStatus("error");
      if (response.status === 429) {
        setMessage("Too many attempts. Please wait a moment and try again.");
      } else if (response.status === 400 && data?.message) {
        setMessage(data.message);
      } else if (isTransientWakeStatus(response.status)) {
        setMessage(WAKE_TIMEOUT_ERROR_TEXT);
      } else if (process.env.NODE_ENV === "development") {
        setMessage(`Subscription request failed (HTTP ${response.status}). Check the backend logs and API URL.`);
      } else {
        setMessage("Subscriptions are temporarily unavailable. Please try again later.");
      }
    } catch (error) {
      if (!isMountedRef.current || controller.signal.aborted) return;
      setStatus("error");
      setMessage(
        isAbortTimeoutError(error)
          ? WAKE_TIMEOUT_ERROR_TEXT
          : "Unable to reach the server. Please try again later."
      );
    } finally {
      if (isMountedRef.current) {
        endSubmissionWait();
      }
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} onFocusCapture={() => warmBackendApi(API_BASE_URL)} aria-label="Subscribe to company updates">
      <div aria-hidden="true" style={{ position: "absolute", left: "-10000px" }}><label>Website<input name="website" autoComplete="off" tabIndex={-1} /></label></div>
      <div className={styles.inputRow}>
        <label className={styles.srOnly} htmlFor="footer-subscription-email">
          Email address
        </label>
        <input
          className={styles.emailInput}
          id="footer-subscription-email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          maxLength={255}
          placeholder="Email address"
          onChange={clearFeedback}
          required
        />
        <button className={styles.submitButton} type="submit" disabled={status === "submitting"}>
          {status === "submitting" ? "Saving…" : "Subscribe"}
        </button>
      </div>

      <label className={styles.consent}>
        <input name="consent" type="checkbox" onChange={clearFeedback} required />
        <span>I agree to receive product and company updates by email.</span>
      </label>
      <p className={styles.privacyNote}>Read our <Link href="/privacy">Privacy Notice</Link>.</p>

      <BackendWakeNotice visible={status === "submitting" && showSlowNotice} tone="dark" />

      {message && (
        <p
          className={status === "error" ? styles.errorMessage : styles.successMessage}
          role={status === "error" ? "alert" : "status"}
        >
          {message}
        </p>
      )}
    </form>
  );
}
