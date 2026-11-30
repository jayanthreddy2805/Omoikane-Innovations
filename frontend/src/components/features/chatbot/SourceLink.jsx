import React from 'react';
import { ExternalLink } from 'lucide-react';
import { sanitizeSafeHref } from '@/lib/safeUrl';
import styles from './ChatbotWidget.module.css';

export default function SourceLink({ source }) {
  const safeUrl = sanitizeSafeHref(source?.url);
  if (!safeUrl) return null;
  const isExternal = /^https?:\/\//i.test(safeUrl);

  return (
    <div className={styles.sourceContainer}>
      <span className={styles.sourceLabel}>Source:</span>
      <a
        href={safeUrl}
        target={isExternal ? '_blank' : undefined}
        rel={isExternal ? 'noopener noreferrer' : undefined}
        className={styles.sourceLink}
        title={`Visit official source: ${source.label || 'Official Website'}`}
      >
        <span>{source.label || "Official Website"}</span>
        <ExternalLink size={11} className={styles.sourceIcon} />
      </a>
    </div>
  );
}
