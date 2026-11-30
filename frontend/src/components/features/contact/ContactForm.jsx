"use client";

import React, { useEffect, useState, useRef } from 'react';
import Link from '@/components/shared/IntentLink';
import { API_BASE_URL } from '@/lib/apiBaseUrl';
import BackendWakeNotice from '@/components/shared/BackendWakeNotice';
import SubmitButton from '@/components/shared/SubmitButton';
import InternationalPhoneInput from '@/components/shared/InternationalPhoneInput';
import { useSlowSubmissionNotice } from '@/hooks/useSlowSubmissionNotice';
import {
  fetchWithTimeout,
  isAbortTimeoutError,
  isTransientWakeStatus,
  WAKE_TIMEOUT_ERROR_TEXT,
  warmBackendApi,
} from '@/lib/backendWarmup';
import styles from './ContactForm.module.css';

export default function ContactForm({ onSuccess, query = {} }) {
  const enquirySubject = (typeof query.subject === 'string' ? query.subject : '').trim().slice(0, 120) || '';
  const enquiryPrefix = enquirySubject ? `[Enquiry: ${enquirySubject}]\n` : '';
  const [status, setStatus] = useState('idle'); // idle | submitting | success | error
  const [errorMsg, setErrorMsg] = useState('');
  const [phone, setPhone] = useState('');
  const formRef = useRef(null);
  const abortRef = useRef(null);
  const isMountedRef = useRef(true);
  const { showSlowNotice, beginSubmissionWait, endSubmissionWait } = useSlowSubmissionNotice();

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      abortRef.current?.abort();
    };
  }, []);

  if (!API_BASE_URL) {
    return (
      <div className={styles.formUnavailable}>
        <h2>Contact our team</h2>
        <p>The online enquiry form is unavailable at the moment. Please email your enquiry directly.</p>
        <a href={`mailto:info@omoikaneinnovations.com?subject=${encodeURIComponent(enquirySubject || 'Website enquiry')}`}>
          Email Omoikane <span aria-hidden="true">→</span>
        </a>
        <p>See how we handle enquiries in our <Link href="/privacy">Privacy Notice</Link>.</p>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Prevent duplicate submissions
    if (status === 'submitting') return;

    const form = formRef.current;
    const nameInput = form?.elements['cf-name'];
    const emailInput = form?.elements['cf-email'];
    const messageInput = form?.elements['cf-message'];
    const nameVal = nameInput?.value?.trim() || '';
    const emailVal = emailInput?.value?.trim() || '';
    const messageVal = messageInput?.value?.trim() || '';

    if (!nameVal) {
      setStatus('error');
      setErrorMsg('Please enter your name.');
      nameInput?.focus();
      return;
    }
    if (!emailVal) {
      setStatus('error');
      setErrorMsg('Please enter your email address.');
      emailInput?.focus();
      return;
    }
    if (!messageVal) {
      setStatus('error');
      setErrorMsg('Please enter your message.');
      messageInput?.focus();
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setStatus('submitting');
    setErrorMsg('');
    beginSubmissionWait();

    const payload = {
      website: form.elements.website.value,
      name: nameVal,
      email: emailVal,
      company: form.elements['cf-company'].value.trim() || undefined,
      phone: phone.trim() || undefined,
      message: `${enquiryPrefix}${messageVal}`,
    };

    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      const data = await res.json().catch(() => null);
      if (!isMountedRef.current || controller.signal.aborted) return;

      if (res.status === 201) {
        setStatus('success');
        if (onSuccess) onSuccess();
      } else if (res.status === 429) {
        setStatus('error');
        setErrorMsg('Too many submissions. Please wait a moment and try again.');
      } else if (isTransientWakeStatus(res.status)) {
        setStatus('error');
        setErrorMsg(WAKE_TIMEOUT_ERROR_TEXT);
      } else if ((res.status === 400 || res.status === 409) && data?.message) {
        setStatus('error');
        setErrorMsg(data.message);
      } else {
        setStatus('error');
        setErrorMsg('Something went wrong. Please try again later.');
      }
    } catch (err) {
      if (!isMountedRef.current || controller.signal.aborted) return;
      setStatus('error');
      setErrorMsg(
        isAbortTimeoutError(err)
          ? WAKE_TIMEOUT_ERROR_TEXT
          : 'Unable to reach the server. Please check your connection and try again.'
      );
    } finally {
      if (isMountedRef.current) {
        endSubmissionWait();
      }
    }
  };

  return (
    <form aria-label="Contact Omoikane" tabIndex={-1} className={styles.formContainer} onSubmit={handleSubmit} onFocusCapture={() => warmBackendApi(API_BASE_URL)} onPointerDownCapture={() => warmBackendApi(API_BASE_URL)} ref={formRef}>
      {enquirySubject && <p className={styles.enquirySubject}>Enquiry about <strong>{enquirySubject}</strong></p>}
      <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px' }}><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <div className={styles.formGrid}>
        <div className={styles.inputGroup}>
          <label htmlFor="cf-name" className={styles.label}>Name</label>
          <input
            type="text"
            id="cf-name"
            maxLength={255}
            className={styles.input}
            required
          />
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor="cf-email" className={styles.label}>Email</label>
          <input
            type="email"
            id="cf-email"
            maxLength={255}
            className={styles.input}
            required
          />
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor="cf-company" className={styles.label}>Company</label>
          <input
            type="text"
            id="cf-company"
            maxLength={255}
            className={styles.input}
          />
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor="cf-phone" className={styles.label}>Phone</label>
          <InternationalPhoneInput
            id="cf-phone"
            value={phone}
            onChange={setPhone}
          />
        </div>

        <div className={`${styles.inputGroup} ${styles.fullWidth}`}>
          <label htmlFor="cf-message" className={styles.label}>Message</label>
          <textarea
            id="cf-message"
            maxLength={5000 - enquiryPrefix.length}
            className={styles.textarea}
            placeholder="Write your message..."
            rows={5}
            required
          />
        </div>
      </div>

      <p className={styles.formNotice}>We use your details to review and respond to your enquiry. Read our <Link href="/privacy">Privacy Notice</Link>.</p>

      {status === 'error' && errorMsg && (
        <p className={styles.errorMessage} role="alert">{errorMsg}</p>
      )}

      <div className={styles.submitRow}>
        <SubmitButton status={status === 'error' ? 'idle' : status} />
      </div>
      <BackendWakeNotice visible={status === 'submitting' && showSlowNotice} />
    </form>
  );
}
