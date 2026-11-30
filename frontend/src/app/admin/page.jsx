'use client';

import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { Activity, AlertTriangle, BriefcaseBusiness, Eye, EyeOff, FileText, LockKeyhole, Mail, Phone } from 'lucide-react';
import { API_BASE_URL } from '@/lib/apiBaseUrl';
import { fetchWithTimeout, isAbortTimeoutError, isTransientWakeStatus, WAKE_TIMEOUT_ERROR_TEXT } from '@/lib/backendWarmup';
import { sanitizeContactUriTarget } from '@/lib/safeUrl';
import styles from './admin.module.css';
import AccessibleDialog from '@/components/shared/AccessibleDialog';

const ADMIN_PAGE_SIZE = 50;
const ADMIN_IDLE_TIMEOUT_MS = 15 * 60 * 1000;

const DEPARTMENT_LABELS = {
  software: 'Software Development',
  electronics: 'Electrical Engineering',
  electrical: 'Electrical Engineering',
  mechanical: 'Mechanical Engineering',
};

const formatDepartmentLabel = (dept) => {
  if (!dept) return 'GENERAL';
  return DEPARTMENT_LABELS[dept.toLowerCase()] || dept.toUpperCase();
};

export default function AdminDashboardPage() {
  const [adminKey, setAdminKey] = useState('');
  const [keyInput, setKeyInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authError, setAuthError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  const [activeTab, setActiveTab] = useState('careers'); // Default to 'careers' or 'contacts'
  const [deptFilter, setDeptFilter] = useState('all');
  const [contacts, setContacts] = useState([]);
  const [careers, setCareers] = useState([]);
  const [contactsPage, setContactsPage] = useState(0);
  const [careersPage, setCareersPage] = useState(0);
  const [hasMoreContacts, setHasMoreContacts] = useState(false);
  const [hasMoreCareers, setHasMoreCareers] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Modals
  const [selectedDetail, setSelectedDetail] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null); // { type: 'contact' | 'career', item, returnToDetail? }
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const [downloadError, setDownloadError] = useState('');
  const [downloadingId, setDownloadingId] = useState(null);
  const [dataError, setDataError] = useState('');
  const copyTimerRef = useRef(null);
  const fetchAbortRef = useRef(null);
  const blobUrlsRef = useRef(new Set());
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    const blobUrls = blobUrlsRef.current;
    return () => {
      isMountedRef.current = false;
      fetchAbortRef.current?.abort();
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      blobUrls.forEach((url) => URL.revokeObjectURL(url));
      blobUrls.clear();
    };
  }, []);

  const handleLogout = useCallback(() => {
    fetchAbortRef.current?.abort();
    blobUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    blobUrlsRef.current.clear();
    setAdminKey('');
    setKeyInput('');
    setIsAuthenticated(false);
    setContacts([]);
    setCareers([]);
    setContactsPage(0);
    setCareersPage(0);
    setHasMoreContacts(false);
    setHasMoreCareers(false);
    setSelectedDetail(null);
    setDeleteTarget(null);
    setDeleteError('');
    setDownloadError('');
    setDataError('');
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return undefined;
    let idleTimer = window.setTimeout(() => {
      handleLogout();
      setAuthError('Admin session locked due to inactivity. Please sign in again.');
    }, ADMIN_IDLE_TIMEOUT_MS);

    const resetIdleTimer = () => {
      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => {
        handleLogout();
        setAuthError('Admin session locked due to inactivity. Please sign in again.');
      }, ADMIN_IDLE_TIMEOUT_MS);
    };

    const events = ['pointerdown', 'keydown', 'scroll'];
    events.forEach((evt) => window.addEventListener(evt, resetIdleTimer, { passive: true }));
    return () => {
      window.clearTimeout(idleTimer);
      events.forEach((evt) => window.removeEventListener(evt, resetIdleTimer));
    };
  }, [isAuthenticated, handleLogout]);

  const loadData = useCallback(async (keyToUse) => {
    fetchAbortRef.current?.abort();
    const controller = new AbortController();
    fetchAbortRef.current = controller;

    setIsLoading(true);
    setDataError('');
    try {
      const [contactsRes, careersRes] = await Promise.all([
        fetchWithTimeout(`${API_BASE_URL}/api/admin/contacts`, {
          headers: { 'X-Admin-Key': keyToUse },
          signal: controller.signal,
        }, 30_000),
        fetchWithTimeout(`${API_BASE_URL}/api/admin/careers`, {
          headers: { 'X-Admin-Key': keyToUse },
          signal: controller.signal,
        }, 30_000),
      ]);

      if (!isMountedRef.current || controller.signal.aborted) return;
      if (contactsRes.status === 401 || contactsRes.status === 403 || careersRes.status === 401 || careersRes.status === 403) {
        handleLogout();
        setAuthError('Your admin session expired or was rejected. Please enter your secret key again.');
        return;
      }
      if (!contactsRes.ok || !careersRes.ok) throw new Error('Dashboard data unavailable');
      const [contactsData, careersData] = await Promise.all([contactsRes.json(), careersRes.json()]);
      if (!isMountedRef.current || controller.signal.aborted) return;
      setContacts(Array.isArray(contactsData) ? contactsData : []);
      setCareers(Array.isArray(careersData) ? careersData : []);
      setContactsPage(0);
      setCareersPage(0);
      setHasMoreContacts(Array.isArray(contactsData) && contactsData.length === ADMIN_PAGE_SIZE);
      setHasMoreCareers(Array.isArray(careersData) && careersData.length === ADMIN_PAGE_SIZE);
    } catch (err) {
      if (!isMountedRef.current || controller.signal.aborted) return;
      setDataError(
        isAbortTimeoutError(err)
          ? WAKE_TIMEOUT_ERROR_TEXT
          : 'Unable to refresh submissions. Showing previously loaded data if available.'
      );
    } finally {
      if (isMountedRef.current && fetchAbortRef.current === controller) {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    }
  }, [handleLogout]);

  const verifyAndLoad = useCallback(
    async (key) => {
      fetchAbortRef.current?.abort();
      const controller = new AbortController();
      fetchAbortRef.current = controller;
      setIsVerifying(true);
      setAuthError('');
      try {
        const res = await fetchWithTimeout(`${API_BASE_URL}/api/admin/auth/verify`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Admin-Key': key,
          },
          signal: controller.signal,
        }, 30_000);
        if (!isMountedRef.current || controller.signal.aborted) return;

        if (res.ok) {
          setIsAuthenticated(true);
          setAdminKey(key);
          setKeyInput('');
          setShowPassword(false);
          await loadData(key);
        } else if (res.status === 429) {
          setAuthError('Too many verification attempts. Please wait a minute and try again.');
          setIsAuthenticated(false);
        } else if (isTransientWakeStatus(res.status)) {
          setAuthError(WAKE_TIMEOUT_ERROR_TEXT);
          setIsAuthenticated(false);
        } else {
          setAuthError('Invalid admin secret key. Please check your credentials and try again.');
          setIsAuthenticated(false);
        }
      } catch (err) {
        if (!isMountedRef.current || controller.signal.aborted) return;
        setAuthError(
          isAbortTimeoutError(err)
            ? WAKE_TIMEOUT_ERROR_TEXT
            : 'Unable to connect to the backend server. Please verify the Spring Boot service is active.'
        );
      } finally {
        if (isMountedRef.current) {
          setIsVerifying(false);
        }
      }
    },
    [loadData]
  );

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    if (!keyInput.trim() || isVerifying) return;
    verifyAndLoad(keyInput.trim());
  };

  const loadMoreRecords = useCallback(async (tab) => {
    if (isLoadingMore || isLoading) return;
    const nextPage = (tab === 'careers' ? careersPage : contactsPage) + 1;
    setIsLoadingMore(true);
    setDataError('');
    try {
      const endpoint = tab === 'careers'
        ? `${API_BASE_URL}/api/admin/careers?page=${nextPage}&size=${ADMIN_PAGE_SIZE}`
        : `${API_BASE_URL}/api/admin/contacts?page=${nextPage}&size=${ADMIN_PAGE_SIZE}`;
      const res = await fetchWithTimeout(endpoint, {
        headers: { 'X-Admin-Key': adminKey },
      }, 30_000);
      if (!isMountedRef.current) return;
      if (res.status === 401 || res.status === 403) {
        handleLogout();
        setAuthError('Your admin session expired. Please sign in again.');
        return;
      }
      if (!res.ok) throw new Error('Load more failed');
      const rows = await res.json();
      const batch = Array.isArray(rows) ? rows : [];
      if (tab === 'careers') {
        setCareers((prev) => {
          const seen = new Set(prev.map((item) => item.id));
          return [...prev, ...batch.filter((item) => !seen.has(item.id))];
        });
        setCareersPage(nextPage);
        setHasMoreCareers(batch.length === ADMIN_PAGE_SIZE);
      } else {
        setContacts((prev) => {
          const seen = new Set(prev.map((item) => item.id));
          return [...prev, ...batch.filter((item) => !seen.has(item.id))];
        });
        setContactsPage(nextPage);
        setHasMoreContacts(batch.length === ADMIN_PAGE_SIZE);
      }
    } catch {
      if (isMountedRef.current) {
        setDataError('Unable to load older records. Please try again.');
      }
    } finally {
      if (isMountedRef.current) {
        setIsLoadingMore(false);
      }
    }
  }, [adminKey, careersPage, contactsPage, handleLogout, isLoading, isLoadingMore]);

  const downloadResume = async (application) => {
    if (downloadingId !== null) return;
    setDownloadingId(application.id);
    setDownloadError('');
    try {
      const response = await fetchWithTimeout(`${API_BASE_URL}/api/admin/careers/${application.id}/resume`, {
        headers: { 'X-Admin-Key': adminKey },
        cache: 'no-store',
      }, 30_000);
      if (!isMountedRef.current) return;
      if (response.status === 401 || response.status === 403) {
        handleLogout();
        setAuthError('Your admin session expired. Please sign in again to download resumes.');
        return;
      }
      if (!response.ok) throw new Error('Resume download failed');

      const objectUrl = URL.createObjectURL(await response.blob());
      blobUrlsRef.current.add(objectUrl);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = application.resumeFilename?.split(/[\\/]/).pop() || 'resume';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => {
        URL.revokeObjectURL(objectUrl);
        blobUrlsRef.current.delete(objectUrl);
      }, 60000);
    } catch {
      if (isMountedRef.current) {
        setDownloadError('Unable to download the resume. Please check your connection and sign in again if needed.');
      }
    } finally {
      if (isMountedRef.current) {
        setDownloadingId(null);
      }
    }
  };

  const handleRefresh = () => {
    if (isRefreshing || isLoading) return;
    setIsRefreshing(true);
    loadData(adminKey);
  };

  // Execution of Delete
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    setDeleteError('');
    const { type, item } = deleteTarget;

    try {
      const endpoint =
        type === 'contact'
          ? `${API_BASE_URL}/api/admin/contacts/${item.id}`
          : `${API_BASE_URL}/api/admin/careers/${item.id}`;

      const res = await fetchWithTimeout(endpoint, {
        method: 'DELETE',
        headers: { 'X-Admin-Key': adminKey },
      }, 30_000);
      if (!isMountedRef.current) return;

      if (res.status === 401 || res.status === 403) {
        handleLogout();
        setAuthError('Your admin session expired. Please sign in again.');
        return;
      }

      if (res.ok) {
        if (type === 'contact') {
          setContacts((prev) => prev.filter((c) => c.id !== item.id));
        } else {
          setCareers((prev) => prev.filter((c) => c.id !== item.id));
        }

        if (selectedDetail?.data?.id === item.id && selectedDetail?.type === type) {
          setSelectedDetail(null);
        }
        setDeleteTarget(null);
      } else {
        setDeleteError('Failed to delete record. Please verify your session and try again.');
      }
    } catch {
      if (isMountedRef.current) {
        setDeleteError('Network error while deleting record. Please check your connection.');
      }
    } finally {
      if (isMountedRef.current) {
        setIsDeleting(false);
      }
    }
  };

  const copyToClipboard = async (text, id) => {
    try {
      await navigator.clipboard?.writeText(text);
      setCopiedId(id);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setDataError('Unable to copy to clipboard in this browser context.');
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    try {
      const d = new Date(dateStr);
      if (Number.isNaN(d.getTime())) return 'N/A';
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return 'N/A';
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes || bytes === 0) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getInitials = (name) => {
    if (!name) return 'Ω';
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  // Filtered lists
  const filteredContacts = useMemo(() => {
    if (!searchTerm.trim()) return contacts;
    const term = searchTerm.toLowerCase();
    return contacts.filter(
      (c) =>
        c.name?.toLowerCase().includes(term) ||
        c.email?.toLowerCase().includes(term) ||
        c.company?.toLowerCase().includes(term) ||
        c.phone?.toLowerCase().includes(term) ||
        c.message?.toLowerCase().includes(term)
    );
  }, [contacts, searchTerm]);

  const filteredCareers = useMemo(() => {
    let result = careers;
    if (deptFilter !== 'all') {
      const normalize = (d) => (d?.toLowerCase() === 'electrical' ? 'electronics' : d?.toLowerCase());
      result = result.filter((c) => normalize(c.department) === normalize(deptFilter));
    }
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        (c) =>
          c.name?.toLowerCase().includes(term) ||
          c.email?.toLowerCase().includes(term) ||
          c.department?.toLowerCase().includes(term) ||
          c.roleTitle?.toLowerCase().includes(term) ||
          c.roleId?.toLowerCase().includes(term) ||
          c.resumeFilename?.toLowerCase().includes(term) ||
          String(c.id || '').includes(term) ||
          c.phone?.toLowerCase().includes(term) ||
          c.message?.toLowerCase().includes(term)
      );
    }
    return result;
  }, [careers, deptFilter, searchTerm]);

  // Total Resumes Stored
  const totalResumes = useMemo(() => {
    return careers.filter((c) => c.resumeFilename).length;
  }, [careers]);

  if (!API_BASE_URL) {
    return (
      <div className={styles.pageWrapper}>
        <div className={styles.container}>
          <div className={styles.authContainer}>
            <div className={styles.authCard}>
              <h1 className={styles.authTitle}>Operations console</h1>
              <p className={styles.authSubtitle}>
                The admin service is not configured for this deployment.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────
  // RENDER AUTHENTICATION GATE IF NOT LOGGED IN
  // ─────────────────────────────────────────────────────────────
  if (!isAuthenticated) {
    return (
      <div className={styles.pageWrapper}>
        <div className={styles.ambientBlurTop} />
        <div className={styles.ambientBlurBottom} />

        <div className={styles.container}>
          <div className={styles.authContainer}>
            <div className={styles.authCard}>
              <div className={styles.authBadge}>
                <span className={styles.authBadgeDot} />
                <span>Internal Security Gate</span>
              </div>

              <h1 className={styles.authTitle}>
                OPERATIONS <span>CONSOLE</span>
              </h1>
              <p className={styles.authSubtitle}>
                Clearance required. Enter your management secret key to review client mission inquiries and candidate talent archives.
              </p>

              <form onSubmit={handleLoginSubmit} className={styles.authForm}>
                {authError && (
                  <div className={styles.errorBanner} role="alert">
                    <AlertTriangle size={18} aria-hidden="true" />
                    <span>{authError}</span>
                  </div>
                )}

                <div className={styles.formGroup}>
                  <label className={styles.formLabel} htmlFor="adminKey">
                    Management Secret Key
                  </label>
                  <div className={styles.passwordWrapper}>
                    <input
                      id="adminKey"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Enter security key..."
                      value={keyInput}
                      onChange={(e) => setKeyInput(e.target.value)}
                      className={styles.passwordInput}
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className={styles.togglePassBtn}
                      title={showPassword ? 'Hide password' : 'Show password'}
                      aria-label={showPassword ? 'Hide secret key' : 'Show secret key'}
                      aria-pressed={showPassword}
                    >
                      {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                    </button>
                  </div>
                </div>

                <button type="submit" disabled={isVerifying || !keyInput.trim()} className={styles.authSubmitBtn}>
                  {isVerifying ? 'Authenticating Clearance...' : 'Access Management Console →'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────
  // RENDER AUTHENTICATED ENTERPRISE CONSOLE
  // ─────────────────────────────────────────────────────────────
  return (
    <div className={styles.pageWrapper}>
      <div className={styles.ambientBlurTop} />
      <div className={styles.ambientBlurBottom} />

      <div className={styles.container}>
        {/* 1. HERO & SYSTEM HEADER */}
        <div className={styles.heroHeader}>
          <div className={styles.heroLeft}>
            <div className={styles.sectionCategory}>
              <span>SECURE OPERATIONS</span>
              <span>•</span>
              <span>ENTERPRISE REPOSITORY</span>
            </div>
            <h1 className={styles.heroTitle}>
              OPERATIONS <span>CONSOLE</span>
            </h1>
            <p className={styles.heroSubtitle}>
              Live administrative management for inbound commercial partnerships, defense inquiries, and candidate talent archives.
            </p>
          </div>

          <div className={styles.heroRight}>
            <div className={styles.systemBadge}>
              <span className={styles.pulsingDot} style={dataError ? { background: '#DC2626' } : undefined} />
              <span>{dataError ? 'DATA UNAVAILABLE' : isLoading ? 'LOADING DATA' : 'DATA LOADED'}</span>
            </div>
            <button type="button" onClick={handleRefresh} disabled={isLoading || isRefreshing} className={styles.refreshBtn} title="Sync latest data">
              <span className={isRefreshing ? styles.spinning : ''} aria-hidden="true">↻</span>
              <span>Sync Data</span>
            </button>
            <button type="button" onClick={handleLogout} className={styles.lockBtn} title="End session">
              <LockKeyhole size={15} aria-hidden="true" /><span>Lock Console</span>
            </button>
          </div>
        </div>
        {downloadError && <p className={styles.errorBanner} role="alert">{downloadError}</p>}
        {dataError && <p className={styles.errorBanner} role="alert">{dataError}</p>}

        {/* 2. MNC KPI METRICS OVERVIEW */}
        <div className={styles.kpiGrid}>
          <div className={styles.kpiCard}>
            <div className={styles.kpiContent}>
              <span className={styles.kpiLabel}>Candidate Applications</span>
              <span className={styles.kpiValue}>{careers.length}</span>
              <span className={styles.kpiMeta}>Talent pipeline active</span>
            </div>
            <div className={styles.kpiIconBox}><BriefcaseBusiness aria-hidden="true" /></div>
          </div>

          <div className={styles.kpiCard}>
            <div className={styles.kpiContent}>
              <span className={styles.kpiLabel}>Candidate Resumes</span>
              <span className={styles.kpiValue}>{totalResumes}</span>
              <span className={styles.kpiMeta}>Stored in database</span>
            </div>
            <div className={styles.kpiIconBox}><FileText aria-hidden="true" /></div>
          </div>

          <div className={styles.kpiCard}>
            <div className={styles.kpiContent}>
              <span className={styles.kpiLabel}>Client Inquiries</span>
              <span className={styles.kpiValue}>{contacts.length}</span>
              <span className={styles.kpiMeta}>Enterprise & mission leads</span>
            </div>
            <div className={styles.kpiIconBox}><Mail aria-hidden="true" /></div>
          </div>

          <div className={styles.kpiCard}>
            <div className={styles.kpiContent}>
              <span className={styles.kpiLabel}>System Status</span>
              <span className={styles.kpiValue} style={{ fontSize: '24px', color: dataError ? '#B91C1C' : '#16A34A', marginTop: '6px' }}>
                {dataError ? 'UNAVAILABLE' : isLoading ? 'LOADING' : 'AVAILABLE'}
              </span>
              <span className={styles.kpiMeta}>Submission API</span>
            </div>
            <div className={styles.kpiIconBox}><Activity aria-hidden="true" /></div>
          </div>
        </div>

        {/* 3. TOOLBAR, TABS & FILTERS */}
        <div className={styles.toolbarCard}>
          <div className={styles.tabGroup}>
            <button
              type="button"
              onClick={() => {
                setActiveTab('careers');
                setSearchTerm('');
              }}
              className={`${styles.tabItem} ${activeTab === 'careers' ? styles.activeTabItem : ''}`}
            >
              <span>Career Applications</span>
              <span className={styles.tabCounter}>{careers.length}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('contacts');
                setSearchTerm('');
              }}
              className={`${styles.tabItem} ${activeTab === 'contacts' ? styles.activeTabItem : ''}`}
            >
              <span>Client Enquiries</span>
              <span className={styles.tabCounter}>{contacts.length}</span>
            </button>
          </div>

          <div className={styles.filterControls}>
            {activeTab === 'careers' && (
              <select
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                className={styles.deptFilterSelect}
                aria-label="Filter career applications by department"
              >
                <option value="all">All Departments</option>
                <option value="software">Software Development</option>
                <option value="electronics">Electrical Engineering</option>
                <option value="mechanical">Mechanical Engineering</option>
              </select>
            )}

            <div className={styles.searchContainer}>
              <span className={styles.searchIcon} aria-hidden="true">🔍</span>
              <input
                type="text"
                placeholder={`Search ${activeTab === 'careers' ? 'applicants, roles...' : 'clients, messages...'}`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={styles.searchField}
                aria-label={`Search ${activeTab === 'careers' ? 'career applications' : 'client enquiries'}`}
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className={styles.clearSearchBtn}
                  aria-label="Clear search"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        </div>

        {/* 4. ENTERPRISE DATA TABLE */}
        <div className={styles.tableContainerCard}>
          <div className={styles.tableHeaderBar}>
            <h2 className={styles.tableHeading}>
              <span>{activeTab === 'careers' ? 'Applicant Talent Pipeline' : 'Inbound Customer Enquiries'}</span>
              <span className={styles.recordCountBadge}>
                ({activeTab === 'careers' ? filteredCareers.length : filteredContacts.length} records)
              </span>
            </h2>
          </div>

          {isLoading ? (
            <div className={styles.emptyNotice}>
              <div className={styles.emptyIconCircle}>↻</div>
              <div className={styles.emptyTitle}>Synchronizing PostgreSQL Repository...</div>
              <div className={styles.emptyDesc}>Retrieving latest submissions.</div>
            </div>
          ) : activeTab === 'careers' ? (
            /* ──────────────── CAREER APPLICATIONS TABLE ──────────────── */
            <div className={styles.tableScrollArea}>
              {filteredCareers.length === 0 ? (
                <div className={styles.emptyNotice}>
                  <div className={styles.emptyIconCircle}><BriefcaseBusiness aria-hidden="true" /></div>
                  <div className={styles.emptyTitle}>No Career Applications Found</div>
                  <div className={styles.emptyDesc}>
                    {searchTerm || deptFilter !== 'all' ? 'Try adjusting your filters or search query.' : 'Incoming job applications will appear here.'}
                  </div>
                </div>
              ) : (
                <table className={styles.enterpriseTable}>
                  <thead>
                    <tr>
                      <th>Candidate</th>
                      <th>Target Position</th>
                      <th>Department</th>
                      <th>Contact Details</th>
                      <th>Resume Archive</th>
                      <th>Submitted Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCareers.map((app) => (
                      <tr key={app.id}>
                        <td>
                          <div className={styles.userCell}>
                            <div className={styles.avatarCircle}>{getInitials(app.name)}</div>
                            <div>
                              <div className={styles.avatarName}>{app.name}</div>
                              <div className={styles.recordId}>APP #{app.id}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div style={{ fontWeight: 600, color: '#061D40' }}>
                            {app.roleTitle || app.roleId}
                          </div>
                        </td>
                        <td>
                          <span
                            className={`${styles.chip} ${app.department?.toLowerCase() === 'software'
                              ? styles.chipBlue
                              : app.department?.toLowerCase() === 'electronics' || app.department?.toLowerCase() === 'electrical'
                                ? styles.chipPurple
                                : app.department?.toLowerCase() === 'mechanical'
                                  ? styles.chipOrange
                                  : styles.chipGrey
                              }`}
                          >
                            {formatDepartmentLabel(app.department)}
                          </span>
                        </td>
                        <td>
                          <div className={styles.contactLinks}>
                            <div className={styles.emailRow}>
                              <a href={`mailto:${sanitizeContactUriTarget(app.email)}`} className={styles.emailLink}>
                                {app.email}
                              </a>
                              <button
                                type="button"
                                onClick={() => copyToClipboard(app.email, `career-${app.id}`)}
                                className={styles.copyBtn}
                                title="Copy email"
                                aria-label={`Copy email address ${app.email}`}
                              >
                                {copiedId === `career-${app.id}` ? '✓ Copied' : '📋'}
                              </button>
                            </div>
                            {app.phone && (
                              <div className={styles.phoneText}>
                                <Phone size={14} aria-hidden="true" />
                                <a href={`tel:${sanitizeContactUriTarget(app.phone)}`} style={{ color: 'inherit' }}>
                                  {app.phone}
                                </a>
                              </div>
                            )}
                          </div>
                        </td>
                        <td>
                          {app.resumeFilename ? (
                            <button
                              type="button"
                              onClick={() => downloadResume(app)}
                              disabled={downloadingId !== null}
                              className={styles.resumeDownloadPill}
                              title="Download candidate resume"
                            >
                              <span>⬇</span>
                              <span>{app.resumeFilename}</span>
                              {app.resumeSize > 0 && (
                                <span style={{ opacity: 0.7, fontSize: '14px' }}>
                                  ({formatFileSize(app.resumeSize)})
                                </span>
                              )}
                            </button>
                          ) : (
                            <span style={{ color: '#94a3b8', fontSize: '14px' }}>None attached</span>
                          )}
                        </td>
                        <td>
                          <span className={styles.dateText}>{formatDate(app.createdAt)}</span>
                        </td>
                        <td>
                          <div className={styles.actionButtonGroup}>
                            <button
                              type="button"
                              onClick={() => {
                                setDownloadError('');
                                setSelectedDetail({ type: 'career', data: app });
                              }}
                              className={styles.viewDetailsBtn}
                            >
                              Review
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setDeleteError('');
                                setDeleteTarget({ type: 'career', item: app });
                              }}
                              className={styles.deleteActionBtn}
                              title="Delete application"
                            >
                              <span>🗑 Delete</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              {hasMoreCareers && (
                <div style={{ padding: '16px', textAlign: 'center', borderTop: '1px solid #DCE7F3' }}>
                  <button
                    type="button"
                    disabled={isLoadingMore}
                    onClick={() => loadMoreRecords('careers')}
                    className={styles.viewDetailsBtn}
                  >
                    {isLoadingMore ? 'Loading...' : 'Load Older Applications'}
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* ──────────────── CONTACT ENQUIRIES TABLE ──────────────── */
            <div className={styles.tableScrollArea}>
              {filteredContacts.length === 0 ? (
                <div className={styles.emptyNotice}>
                  <div className={styles.emptyIconCircle}><Mail aria-hidden="true" /></div>
                  <div className={styles.emptyTitle}>No Contact Enquiries Found</div>
                  <div className={styles.emptyDesc}>
                    {searchTerm ? 'No enquiries match your search query.' : 'Customer mission inquiries will appear here.'}
                  </div>
                </div>
              ) : (
                <table className={styles.enterpriseTable}>
                  <thead>
                    <tr>
                      <th>Sender</th>
                      <th>Organization</th>
                      <th>Contact Details</th>
                      <th>Message Snippet</th>
                      <th>Received Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredContacts.map((c) => (
                      <tr key={c.id}>
                        <td>
                          <div className={styles.userCell}>
                            <div className={styles.avatarCircle}>{getInitials(c.name)}</div>
                            <div>
                              <div className={styles.avatarName}>{c.name}</div>
                              <div className={styles.recordId}>INQ #{c.id}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          {c.company ? (
                            <span className={`${styles.chip} ${styles.chipBlue}`}>{c.company}</span>
                          ) : (
                            <span className={`${styles.chip} ${styles.chipGrey}`}>Individual</span>
                          )}
                        </td>
                        <td>
                          <div className={styles.contactLinks}>
                            <div className={styles.emailRow}>
                              <a href={`mailto:${sanitizeContactUriTarget(c.email)}`} className={styles.emailLink}>
                                {c.email}
                              </a>
                              <button
                                type="button"
                                onClick={() => copyToClipboard(c.email, `contact-${c.id}`)}
                                className={styles.copyBtn}
                                title="Copy email"
                                aria-label={`Copy email address ${c.email}`}
                              >
                                {copiedId === `contact-${c.id}` ? '✓ Copied' : '📋'}
                              </button>
                            </div>
                            {c.phone && (
                              <div className={styles.phoneText}>
                                <Phone size={14} aria-hidden="true" />
                                <a href={`tel:${sanitizeContactUriTarget(c.phone)}`} style={{ color: 'inherit' }}>
                                  {c.phone}
                                </a>
                              </div>
                            )}
                          </div>
                        </td>
                        <td>
                          <div className={styles.messageSnippet} title={c.message}>
                            {c.message}
                          </div>
                        </td>
                        <td>
                          <span className={styles.dateText}>{formatDate(c.createdAt)}</span>
                        </td>
                        <td>
                          <div className={styles.actionButtonGroup}>
                            <button
                              type="button"
                              onClick={() => {
                                setDownloadError('');
                                setSelectedDetail({ type: 'contact', data: c });
                              }}
                              className={styles.viewDetailsBtn}
                            >
                              Review
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setDeleteError('');
                                setDeleteTarget({ type: 'contact', item: c });
                              }}
                              className={styles.deleteActionBtn}
                              title="Delete enquiry"
                            >
                              <span>🗑 Delete</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              {hasMoreContacts && (
                <div style={{ padding: '16px', textAlign: 'center', borderTop: '1px solid #DCE7F3' }}>
                  <button
                    type="button"
                    disabled={isLoadingMore}
                    onClick={() => loadMoreRecords('contacts')}
                    className={styles.viewDetailsBtn}
                  >
                    {isLoadingMore ? 'Loading...' : 'Load Older Enquiries'}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          MNC DELETE CONFIRMATION DIALOG (PROMINENT & SAFE)
      ───────────────────────────────────────────────────────────── */}
      {deleteTarget && (
        <div
          className={styles.modalBackdrop}
          onClick={() => {
            if (!isDeleting) {
              const prev = deleteTarget.returnToDetail;
              setDeleteError('');
              setDeleteTarget(null);
              if (prev) setSelectedDetail(prev);
            }
          }}
        >
          <AccessibleDialog
            className={styles.deleteConfirmCard}
            labelledBy="delete-record-title"
            onClose={() => {
              if (!isDeleting) {
                const prev = deleteTarget.returnToDetail;
                setDeleteError('');
                setDeleteTarget(null);
                if (prev) setSelectedDetail(prev);
              }
            }}
          >
            <div className={styles.dangerIconBadge}><AlertTriangle aria-hidden="true" /></div>

            <h3 id="delete-record-title" className={styles.deleteModalTitle}>
              Delete {deleteTarget.type === 'career' ? 'Job Application' : 'Contact Enquiry'}?
            </h3>

            <p className={styles.deleteModalDesc}>
              This will permanently purge this record and all attached files from the Neon PostgreSQL database. This action cannot be reversed.
            </p>

            <div className={styles.targetEntityBox}>
              <div className={styles.targetEntityRow}>
                <span className={styles.targetKey}>Reference ID:</span>
                <span className={styles.targetVal}>#{deleteTarget.item.id}</span>
              </div>
              <div className={styles.targetEntityRow}>
                <span className={styles.targetKey}>Name:</span>
                <span className={styles.targetVal}>{deleteTarget.item.name}</span>
              </div>
              {deleteTarget.type === 'career' ? (
                <div className={styles.targetEntityRow}>
                  <span className={styles.targetKey}>Position:</span>
                  <span className={styles.targetVal}>
                    {deleteTarget.item.roleTitle || deleteTarget.item.roleId}
                  </span>
                </div>
              ) : (
                deleteTarget.item.company && (
                  <div className={styles.targetEntityRow}>
                    <span className={styles.targetKey}>Company:</span>
                    <span className={styles.targetVal}>{deleteTarget.item.company}</span>
                  </div>
                )
              )}
            </div>

            {deleteError && <p className={styles.errorBanner} role="alert">{deleteError}</p>}

            <div className={styles.deleteModalActions}>
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => {
                  const prev = deleteTarget.returnToDetail;
                  setDeleteError('');
                  setDeleteTarget(null);
                  if (prev) setSelectedDetail(prev);
                }}
                className={styles.cancelModalBtn}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className={styles.confirmDeleteBtn}
              >
                {isDeleting ? 'Deleting...' : 'Confirm Deletion'}
              </button>
            </div>
          </AccessibleDialog>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          MNC SUBMISSION DETAIL MODAL / DRAWER
      ───────────────────────────────────────────────────────────── */}
      {selectedDetail && (
        <div className={styles.modalBackdrop} onClick={() => setSelectedDetail(null)}>
          <AccessibleDialog className={styles.detailModalCard} labelledBy="submission-detail-title" onClose={() => setSelectedDetail(null)}>
            <div className={styles.detailHeader}>
              <h3 id="submission-detail-title" className={styles.detailHeaderTitle}>
                {selectedDetail.type === 'career' ? 'Candidate Application' : 'Customer Mission Enquiry'} #{selectedDetail.data.id}
              </h3>
              <button type="button" aria-label="Close submission details" onClick={() => setSelectedDetail(null)} className={styles.modalCloseX}>
                ✕
              </button>
            </div>

            <div className={styles.detailGrid}>
              <div className={styles.detailFieldBox}>
                <div className={styles.detailFieldLabel}>Full Name</div>
                <div className={styles.detailFieldValue}>{selectedDetail.data.name}</div>
              </div>

              <div className={styles.detailFieldBox}>
                <div className={styles.detailFieldLabel}>Email Address</div>
                <div className={styles.detailFieldValue}>
                  <a href={`mailto:${sanitizeContactUriTarget(selectedDetail.data.email)}`} style={{ color: '#0757C8' }}>
                    {selectedDetail.data.email}
                  </a>
                </div>
              </div>

              {selectedDetail.data.phone && (
                <div className={styles.detailFieldBox}>
                  <div className={styles.detailFieldLabel}>Phone Number</div>
                  <div className={styles.detailFieldValue}>
                    <a href={`tel:${sanitizeContactUriTarget(selectedDetail.data.phone)}`} style={{ color: 'inherit' }}>
                      {selectedDetail.data.phone}
                    </a>
                  </div>
                </div>
              )}

              {selectedDetail.type === 'career' ? (
                <>
                  <div className={styles.detailFieldBox}>
                    <div className={styles.detailFieldLabel}>Applied Position</div>
                    <div className={styles.detailFieldValue}>
                      {selectedDetail.data.roleTitle || selectedDetail.data.roleId} (
                      {formatDepartmentLabel(selectedDetail.data.department)})
                    </div>
                  </div>
                  <div className={styles.detailFieldBox}>
                    <div className={styles.detailFieldLabel}>Submitted Timestamp</div>
                    <div className={styles.detailFieldValue}>{formatDate(selectedDetail.data.createdAt)}</div>
                  </div>
                  <div className={styles.detailFieldBox}>
                    <div className={styles.detailFieldLabel}>Attached Resume</div>
                    <div className={styles.detailFieldValue}>
                      {selectedDetail.data.resumeFilename ? (
                        <button
                          type="button"
                          onClick={() => downloadResume(selectedDetail.data)}
                          disabled={downloadingId !== null}
                          className={styles.resumeDownloadPill}
                        >
                          ⬇ Download {selectedDetail.data.resumeFilename}
                        </button>
                      ) : (
                        'No resume attached'
                      )}
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className={styles.detailFieldBox}>
                    <div className={styles.detailFieldLabel}>Company / Org</div>
                    <div className={styles.detailFieldValue}>
                      {selectedDetail.data.company || 'Individual Submitter'}
                    </div>
                  </div>
                  <div className={styles.detailFieldBox}>
                    <div className={styles.detailFieldLabel}>Received Timestamp</div>
                    <div className={styles.detailFieldValue}>{formatDate(selectedDetail.data.createdAt)}</div>
                  </div>
                </>
              )}
            </div>

            <div className={styles.detailMessageBox}>
              <div className={styles.detailFieldLabel}>
                {selectedDetail.type === 'career' ? 'Cover Letter / Statement' : 'Enquiry Message'}
              </div>
              <div className={styles.detailMessageContent}>{selectedDetail.data.message}</div>
            </div>

            {downloadError && <p className={styles.errorBanner} role="alert">{downloadError}</p>}

            <div className={styles.detailFooterActions}>
              <div className={styles.footerLeftGroup}>
                <a
                  href={`mailto:${sanitizeContactUriTarget(selectedDetail.data.email)}`}
                  className={styles.emailApplicantBtn}
                >
                  <Mail size={15} aria-hidden="true" /> Reply via Email
                </a>

                {selectedDetail.type === 'career' && selectedDetail.data.resumeFilename && (
                  <button
                    type="button"
                    onClick={() => downloadResume(selectedDetail.data)}
                    disabled={downloadingId !== null}
                    className={styles.downloadBigBtn}
                  >
                    ⬇ Download Resume
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  const detailSnapshot = selectedDetail;
                  setDeleteError('');
                  setSelectedDetail(null);
                  setDeleteTarget({
                    type: detailSnapshot.type,
                    item: detailSnapshot.data,
                    returnToDetail: detailSnapshot,
                  });
                }}
                className={styles.deleteActionBtn}
                style={{ padding: '10px 16px' }}
              >
                <span aria-hidden="true">🗑</span> <span>Delete Record</span>
              </button>
            </div>
          </AccessibleDialog>
        </div>
      )}
    </div>
  );
}
