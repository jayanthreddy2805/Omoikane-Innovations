"use client";

import { useState, useRef } from "react";
import { Upload, Check, X, AlertCircle, Plus } from "lucide-react";
import { m as motion, AnimatePresence } from "framer-motion";
import { Field, FieldLabel } from "@/components/shared/ui/form-field/field";
import styles from "./FileUpload.module.css";

export default function FileUpload({ id = "cv", required = false, onChange, file: externalFile }) {
  const [internalFile, setInternalFile] = useState(null);
  const file = externalFile !== undefined ? externalFile : internalFile;
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef(null);
  const triggerRef = useRef(null);

  const updateFile = (newFile) => {
    if (externalFile === undefined) {
      setInternalFile(newFile);
    }
    if (onChange) {
      onChange(newFile);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const validateFile = (selectedFile) => {
    setError("");
    if (!selectedFile) return false;

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("File exceeds maximum size of 5 MB.");
      return false;
    }

    // Extensions match the backend allow-list (require basename + dot); generic/missing MIME is common on phones.
    if (!/^.+\.(pdf|doc|docx)$/i.test(selectedFile.name) || selectedFile.size === 0) {
      setError("Please upload a non-empty PDF or Word document.");
      return false;
    }

    return true;
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (validateFile(selectedFile)) {
        updateFile(selectedFile);
      } else {
        updateFile(null);
        if (inputRef.current) inputRef.current.value = "";
      }
    }
  };

  const handleClear = (e) => {
    e.stopPropagation();
    updateFile(null);
    setError("");
    if (inputRef.current) inputRef.current.value = "";
    window.requestAnimationFrame(() => triggerRef.current?.focus());
  };

  const onDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = (e) => {
    e.preventDefault();
    if (e.currentTarget.contains(e.relatedTarget)) return;
    setIsDragging(false);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) {
      if (validateFile(droppedFile)) {
        updateFile(droppedFile);
        const dataTransfer = new DataTransfer();
        dataTransfer.items.add(droppedFile);
        if (inputRef.current) inputRef.current.files = dataTransfer.files;
      } else {
        updateFile(null);
        if (inputRef.current) inputRef.current.value = "";
      }
    }
  };

  return (
    <Field>
      <FieldLabel htmlFor={id} onClick={(e) => { if (file) e.preventDefault(); }}>
        <span className={styles.labelContainer}>
          <Upload size={14} strokeWidth={2.5} className={styles.labelIcon} />
          <span className={styles.labelText}>UPLOAD RESUME</span>
        </span>
      </FieldLabel>

      {/* Visually hidden but fully accessible native input */}
      <input
        ref={inputRef}
        type="file"
        id={id}
        accept=".pdf,.doc,.docx"
        aria-describedby={error ? `${id}-error` : undefined}
        aria-invalid={Boolean(error)}
        className={styles.hiddenInput}
        onChange={handleFileChange}
        tabIndex={-1}
      />

      {/* Custom interactive container */}
      <div
        id={`${id}-trigger`}
        ref={triggerRef}
        className={`${styles.container} ${isDragging ? styles.isDragging : ""} ${error ? styles.hasError : ""}`}
        onClick={() => {
          if (!file) {
            setError("");
            inputRef.current?.click();
          }
        }}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        tabIndex={file ? -1 : 0}
        role={file ? "group" : "button"}
        aria-label={file ? "Selected resume" : undefined}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (!file) inputRef.current?.click();
          }
        }}
      >
        <AnimatePresence mode="wait">
          {!file ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className={styles.emptyState}
            >
              <div className={styles.emptyContent}>
                <span className={styles.chooseAction}>
                  <Plus size={16} strokeWidth={2} className={styles.plusIcon} />
                  Choose file
                </span>
                <span className={styles.emptyText}>PDF or Word document &middot; Max 5 MB</span>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="selected"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className={styles.selectedState}
            >
              <div className={styles.fileInfo}>
                <Check size={16} strokeWidth={2.5} className={styles.checkIcon} />
                <span className={styles.fileName} title={file.name}>
                  {file.name}
                </span>
              </div>
              <div className={styles.fileMeta}>
                <span className={styles.fileSize}>{formatFileSize(file.size)}</span>
                <button
                  type="button"
                  className={styles.removeBtn}
                  onClick={handleClear}
                  aria-label="Remove file"
                  title="Remove file"
                >
                  <X size={14} strokeWidth={2.5} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className={styles.bottomArea}>
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginTop: 0 }}
              animate={{ opacity: 1, height: "auto", marginTop: 4 }}
              exit={{ opacity: 0, height: 0, marginTop: 0 }}
              id={`${id}-error`}
              role="alert"
              className={styles.errorText}
            >
              <AlertCircle size={14} strokeWidth={2.5} />
              <span>{error}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Field>
  );
}
