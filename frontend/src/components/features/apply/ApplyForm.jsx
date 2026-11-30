"use client";

import React, { useEffect, useState, useRef } from 'react';
import Link from '@/components/shared/IntentLink';
import { API_BASE_URL } from '@/lib/apiBaseUrl';
import BackendWakeNotice from '@/components/shared/BackendWakeNotice';
import SubmitButton from '@/components/shared/SubmitButton';
import InternationalPhoneInput from '@/components/shared/InternationalPhoneInput';
import CustomSelect from '@/components/shared/CustomSelect';
import FileUpload from '@/components/shared/FileUpload';
import { useSlowSubmissionNotice } from '@/hooks/useSlowSubmissionNotice';
import {
  fetchWithTimeout,
  isAbortTimeoutError,
  isTransientWakeStatus,
  WAKE_TIMEOUT_ERROR_TEXT,
  warmBackendApi,
} from '@/lib/backendWarmup';
import styles from './ApplyForm.module.css';

const ROLES_BY_DEPT = {
  software: [
    { id: 'web-dev', label: 'Web Developer' },
    { id: 'python-dev', label: 'Python Developer' },
    { id: 'ai-dev', label: 'AI Developer' },
    { id: 'firmware-eng', label: 'Embedded Firmware' },
    { id: 'other', label: 'Other' }
  ],
  mechanical: [
    { id: 'mech-design', label: '3D & 2D Mechanical Design Engineer' },
    { id: 'prod-eng', label: 'Enclosure & Product Design Engineer' },
    { id: 'mech-assembly', label: 'Mechanical Assembly & Integration Engineer' },
    { id: 'struct-therm', label: 'Structural & Thermal Analysis Engineer' },
    { id: 'other', label: 'Other' }
  ],
  electronics: [
    { id: 'hardware-eng', label: 'Hardware Design Engineer' },
    { id: 'pcb-eng', label: 'PCB Design Engineer' },
    { id: 'rf-eng', label: 'RF System Designer' },
    { id: 'test-eng', label: 'Test Engineer' },
    { id: 'prod-eng-elec', label: 'Product Engineer' },
    { id: 'other', label: 'Other' }
  ]
};

const DEFAULT_ROLES = [
  ...ROLES_BY_DEPT.software.filter(r => r.id !== 'other'),
  ...ROLES_BY_DEPT.mechanical.filter(r => r.id !== 'other'),
  ...ROLES_BY_DEPT.electronics.filter(r => r.id !== 'other'),
  { id: 'other-software', label: 'Other — Software Development', dept: 'software' },
  { id: 'other-mechanical', label: 'Other — Mechanical Engineering', dept: 'mechanical' },
  { id: 'other-electronics', label: 'Other — Electrical Engineering', dept: 'electronics' },
];

function normalizeDeptQuery(raw) {
  if (typeof raw !== 'string') return '';
  const cleaned = raw.trim().toLowerCase();
  if (cleaned === 'electrical') return 'electronics';
  return Object.hasOwn(ROLES_BY_DEPT, cleaned) ? cleaned : '';
}

// Contact page UI design applied for mobile filling bars
export default function ApplyForm({ onSuccess, query = {} }) {
  const urlDept = normalizeDeptQuery(query.dept);
  const urlRole = typeof query.role === 'string' ? query.role : '';
  const availableRoles = urlDept && ROLES_BY_DEPT[urlDept]
    ? ROLES_BY_DEPT[urlDept]
    : DEFAULT_ROLES;
  const fallbackOther = urlDept ? 'other' : 'other-software';
  const initialRole = availableRoles.some((item) => item.id === urlRole)
    ? urlRole
    : fallbackOther;
  const [status, setStatus] = useState('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState(initialRole);
  const [department, setDepartment] = useState(urlDept || '');
  const [resumeFile, setResumeFile] = useState(null);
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
        <h2>Apply by email</h2>
        <p>The online application form is unavailable at the moment. Email your application and attach your CV or resume.</p>
        <a href={`mailto:info@omoikaneinnovations.com?subject=${encodeURIComponent(`Career application${urlRole ? `: ${urlRole}` : ''}`)}`}>
          Email your application <span aria-hidden="true">→</span>
        </a>
        <p>See how we handle applications in our <Link href="/privacy">Privacy Notice</Link>.</p>
      </div>
    );
  }

  const handleRoleChange = (selectedRole) => {
    setRole(selectedRole);
    if (selectedRole.startsWith('other-')) {
      setDepartment(selectedRole.slice('other-'.length));
      return;
    }
    if (selectedRole === 'other') return;
    // Infer department from the unique role.
    for (const [deptKey, rolesList] of Object.entries(ROLES_BY_DEPT)) {
      if (rolesList.some(r => r.id === selectedRole)) {
        setDepartment(deptKey);
        break;
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (status === 'submitting') return;

    const form = formRef.current;
    const nameInput = form?.elements['af-name'];
    const emailInput = form?.elements['af-email'];
    const messageInput = form?.elements['af-message'];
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
    if (!resumeFile) {
      setStatus('error');
      setErrorMsg('Please upload your resume before submitting.');
      document.getElementById('af-cv-trigger')?.focus();
      return;
    }
    if (!messageVal) {
      setStatus('error');
      setErrorMsg('Please enter a cover letter or message.');
      messageInput?.focus();
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setStatus('submitting');
    setErrorMsg('');
    beginSubmissionWait();

    const selectedOption = availableRoles.find(r => r.id === role);
    const isSplitOther = role.startsWith('other-');
    const submittedRole = isSplitOther ? 'other' : role;
    const roleTitle = isSplitOther ? 'Other' : (selectedOption ? selectedOption.label : role);

    let currentDept = isSplitOther ? role.slice('other-'.length) : department;
    if (!currentDept) {
      for (const [d, rolesList] of Object.entries(ROLES_BY_DEPT)) {
        if (rolesList.some(r => r.id === submittedRole)) {
          currentDept = d;
          break;
        }
      }
    }

    const formData = new FormData();
    formData.append('website', form.elements.website.value);
    formData.append('name', nameVal);
    formData.append('email', emailVal);
    if (phone.trim()) {
      formData.append('phone', phone.trim());
    }
    formData.append('department', currentDept || 'software');
    formData.append('role', submittedRole);
    formData.append('roleTitle', roleTitle);
    formData.append('message', messageVal);
    formData.append('resume', resumeFile);

    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/api/careers/apply`, {
        method: 'POST',
        // Do not set Content-Type header so browser sets multipart boundary
        body: formData,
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
      } else if (res.status === 413) {
        setStatus('error');
        setErrorMsg('File exceeds maximum size of 5 MB.');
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
    <form aria-label="Apply to Omoikane" className={styles.formContainer} onSubmit={handleSubmit} onFocusCapture={() => warmBackendApi(API_BASE_URL)} onPointerDownCapture={() => warmBackendApi(API_BASE_URL)} ref={formRef}>
      <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px' }}><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <div className={styles.formGrid}>
        <div className={styles.inputGroup}>
          <label htmlFor="af-name" className={styles.label}>Name</label>
          <input
            type="text"
            id="af-name"
            maxLength={255}
            className={styles.input}
            required
          />
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor="af-email" className={styles.label}>Email</label>
          <input
            type="email"
            id="af-email"
            maxLength={255}
            className={styles.input}
            required
          />
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor="af-phone" className={styles.label}>Phone</label>
          <InternationalPhoneInput
            id="af-phone"
            value={phone}
            onChange={setPhone}
            variant="line"
          />
        </div>

        <div className={styles.inputGroup}>
          <label id="af-role-label" htmlFor="af-role" className={styles.label}>Applying For</label>
          <div className={styles.selectWrapper}>
            <CustomSelect
              id="af-role"
              labelledBy="af-role-label"
              options={availableRoles}
              value={role}
              onChange={handleRoleChange}
              placeholder="Select Role"
            />
          </div>
        </div>

        <div className={`${styles.inputGroup} ${styles.fullWidth}`}>
          <FileUpload
            id="af-cv"
            required
            file={resumeFile}
            onChange={setResumeFile}
          />
        </div>

        <div className={`${styles.inputGroup} ${styles.fullWidth}`}>
          <label htmlFor="af-message" className={styles.label}>Cover Letter / Message</label>
          <textarea
            id="af-message"
            maxLength={5000}
            className={styles.textarea}
            placeholder="Tell us why you'd be a great fit..."
            rows={5}
            required
          />
        </div>
      </div>

      <p className={styles.formNotice}>We use your details and resume to assess your application and contact you about the role. Read our <Link href="/privacy">Privacy Notice</Link>.</p>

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
