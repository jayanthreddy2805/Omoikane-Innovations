"use client";

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { getCountries, getCountryCallingCode, AsYouType, parsePhoneNumberFromString } from 'libphonenumber-js/min';
import Image from 'next/image';
import { ChevronDown, Search } from 'lucide-react';
import { m as motion, AnimatePresence } from 'framer-motion';
import styles from './InternationalPhoneInput.module.css';

const regionNames = new Intl.DisplayNames(['en'], { type: 'region' });

function FlagIcon({ code, visible }) {
  if (!visible) {
    return <span className={styles.flagPlaceholder} aria-hidden="true" />;
  }

  return <Image src={`/flags/${code}`} alt="" width={21} height={14} unoptimized className={styles.flagIcon} />;
}

export default function InternationalPhoneInput({
  value,
  onChange,
  onBlur,
  id,
  required,
  disabled,
  placeholder = '',
  variant = 'default', // 'default' | 'career'
  className = ''
}) {
  const [country, setCountry] = useState(() => {
    const parsed = typeof value === 'string' ? parsePhoneNumberFromString(value) : null;
    return parsed?.country || 'IN';
  });
  const [localValue, setLocalValue] = useState(() => {
    const parsed = typeof value === 'string' ? parsePhoneNumberFromString(value) : null;
    return parsed ? parsed.formatNational() : '';
  });
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isValid, setIsValid] = useState(true);
  const [visibleFlags, setVisibleFlags] = useState(() => new Set([country]));
  const prevValueRef = useRef(value);

  const containerRef = useRef(null);
  const countryButtonRef = useRef(null);
  const searchInputRef = useRef(null);
  const listRef = useRef(null);
  const inputRef = useRef(null);

  // Native form validity must agree with the number shown in this control.
  useEffect(() => {
    const parsed = localValue ? parsePhoneNumberFromString(localValue, country) : null;
    inputRef.current?.setCustomValidity(!localValue || parsed?.isValid() ? '' : 'Enter a valid phone number.');
  }, [localValue, country]);

  // Initialize all countries on mount
  const allCountries = useMemo(() => {
    return getCountries().map(code => {
      let name = code;
      try {
        name = regionNames.of(code);
      } catch (e) {
        // fallback
      }
      return {
        code,
        name,
        dialCode: `+${getCountryCallingCode(code)}`
      };
    }).sort((a, b) => a.name.localeCompare(b.name));
  }, []);

  // Filter countries based on search
  const filteredCountries = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return allCountries;

    return allCountries.filter(c =>
      c.name.toLowerCase().includes(q) ||
      c.code.toLowerCase().includes(q) ||
      c.dialCode.includes(q)
    );
  }, [searchQuery, allCountries]);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
        setSearchQuery('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Focus search input when dropdown opens
  useEffect(() => {
    if (!isDropdownOpen) return undefined;
    const focusTimer = setTimeout(() => searchInputRef.current?.focus(), 50);
    return () => clearTimeout(focusTimer);
  }, [isDropdownOpen]);

  // Synchronize external resets back to empty string cleanly
  useEffect(() => {
    if (prevValueRef.current && value === '' && localValue !== '') {
      const resetRaf = window.requestAnimationFrame(() => {
        setLocalValue('');
        setIsValid(true);
      });
      prevValueRef.current = value;
      return () => window.cancelAnimationFrame(resetRaf);
    }
    prevValueRef.current = value;
    return undefined;
  }, [value, localValue]);

  // Share a single IntersectionObserver across visible country rows when dropdown opens
  useEffect(() => {
    if (!isDropdownOpen || !listRef.current) return undefined;
    const list = listRef.current;
    const nodes = list.querySelectorAll('[data-country]');
    if (!nodes.length) return undefined;

    if (typeof IntersectionObserver === 'undefined') {
      const raf = window.requestAnimationFrame(() => {
        setVisibleFlags((prev) => {
          const next = new Set(prev);
          nodes.forEach((node) => {
            const code = node.getAttribute('data-country');
            if (code) next.add(code);
          });
          return next;
        });
      });
      return () => window.cancelAnimationFrame(raf);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const revealed = [];
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const code = entry.target.getAttribute('data-country');
            if (code) revealed.push(code);
            observer.unobserve(entry.target);
          }
        }
        if (revealed.length) {
          setVisibleFlags((prev) => {
            const next = new Set(prev);
            let changed = false;
            for (const code of revealed) {
              if (!next.has(code)) {
                next.add(code);
                changed = true;
              }
            }
            return changed ? next : prev;
          });
        }
      },
      { root: list, rootMargin: '120px 0px' }
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [isDropdownOpen, searchQuery]);

  // Re-format existing local value for the selected country
  const handleCountrySelect = (c) => {
    setCountry(c.code);
    setVisibleFlags((prev) => (prev.has(c.code) ? prev : new Set([...prev, c.code])));
    setIsDropdownOpen(false);
    setSearchQuery('');

    // Re-format existing local value for the new country
    if (localValue) {
      const formatter = new AsYouType(c.code);
      const stripped = localValue.replace(/\D/g, '');
      if (!stripped) {
        setLocalValue('');
        setIsValid(true);
        onChange?.('');
      } else {
        const formatted = formatter.input(stripped);
        setLocalValue(formatted);
        const parsed = parsePhoneNumberFromString(stripped, c.code);
        const valid = Boolean(parsed?.isValid());
        setIsValid(valid);
        onChange?.(valid ? parsed.format('E.164') : formatted);
      }
    }

    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const handleInputChange = (e) => {
    let input = e.target.value;
    let activeCountry = country;

    // If the user pastes a full international number (e.g. +1 415...)
    if (input.startsWith('+')) {
      const parsed = parsePhoneNumberFromString(input);
      if (parsed && parsed.country) {
        activeCountry = parsed.country;
        setCountry(parsed.country);
        input = parsed.formatNational();
      }
    }

    const formatter = new AsYouType(activeCountry);
    const formatted = formatter.input(input);
    setLocalValue(formatted);

    // Provide E.164 string to parent
    const parsed = parsePhoneNumberFromString(formatted, activeCountry);
    if (!formatted.trim()) {
      setIsValid(true);
      onChange?.('');
    } else if (parsed && parsed.isValid()) {
      onChange?.(parsed.format('E.164'));
      setIsValid(true);
    } else {
      onChange?.(formatted); // emit the unvalidated/incomplete string
    }
  };

  const handleBlur = (e) => {
    if (localValue) {
      const parsed = parsePhoneNumberFromString(localValue, country);
      setIsValid(parsed ? parsed.isValid() : false);
    } else {
      setIsValid(true); // empty is valid until form submission if not required
    }

    if (onBlur) {
      onBlur(e);
    }
  };

  const isCareer = variant === 'career';


  const handleDropdownKeyDown = (e) => {
    if (e.key === 'Tab') {
      setIsDropdownOpen(false);
      setSearchQuery('');
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      setIsDropdownOpen(false);
      setSearchQuery('');
      countryButtonRef.current?.focus();
      return;
    }

    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'Home' && e.key !== 'End') return;
    const list = listRef.current;
    if (!list) return;
    const options = Array.from(list.querySelectorAll('button[role="option"]'));
    if (!options.length) return;

    e.preventDefault();
    const currentIndex = options.indexOf(document.activeElement);
    if (e.key === 'Home') {
      options[0]?.focus();
    } else if (e.key === 'End') {
      options[options.length - 1]?.focus();
    } else if (e.key === 'ArrowDown') {
      const next = currentIndex < 0 ? 0 : Math.min(options.length - 1, currentIndex + 1);
      options[next]?.focus();
    } else if (e.key === 'ArrowUp') {
      if (currentIndex <= 0) searchInputRef.current?.focus();
      else options[currentIndex - 1]?.focus();
    }
  };

  return (
    <div className={`${styles.container} ${className}`} ref={containerRef}>
      <div className={`
        ${isCareer ? styles.inputGroupCareer : (variant === 'line' ? styles.inputGroupLine : styles.inputGroup)} 
        ${!isValid && !isCareer ? (variant === 'line' ? styles.inputGroupLine + ' ' + styles.invalid : styles.invalid) : ''}
        ${!isValid && isCareer ? styles.invalidCareer : ''}
      `}>

        <button
          ref={countryButtonRef}
          type="button"
          className={isCareer ? styles.countrySelectBtnCareer : (variant === 'line' ? styles.countrySelectBtnLine : styles.countrySelectBtn)}
          onClick={() => !disabled && setIsDropdownOpen(!isDropdownOpen)}
          aria-expanded={isDropdownOpen}
          aria-haspopup="listbox"
          aria-controls={isDropdownOpen ? `${id}-country-list` : undefined}
          aria-label={`Select country +${getCountryCallingCode(country)}`}
          disabled={disabled}
        >
          <Image src={`/flags/${country}`} alt="" width={21} height={14} unoptimized className={styles.flagIcon} />
          <span className={isCareer ? styles.dialCodeCareer : styles.dialCode}>+{getCountryCallingCode(country)}</span>
          <ChevronDown size={14} className={isCareer ? styles.chevronCareer : styles.chevron} />
        </button>

        <input
          ref={inputRef}
          id={id}
          maxLength={50}
          type="tel"
          className={isCareer ? styles.phoneInputCareer : styles.phoneInput}
          value={localValue}
          onChange={handleInputChange}
          onBlur={handleBlur}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          autoComplete="tel-national"
          aria-invalid={!isValid && Boolean(localValue)}
          aria-describedby={!isValid && localValue ? `${id || 'phone'}-error` : undefined}
        />
      </div>

      {!isValid && localValue && (
        <span id={`${id || 'phone'}-error`} role="alert" className={styles.errorText}>Please enter a valid phone number.</span>
      )}

      {isDropdownOpen && (
        <div className={styles.dropdownOverlay} onClick={() => {
          setIsDropdownOpen(false);
          setSearchQuery('');
        }} />
      )}

      <AnimatePresence>
        {isDropdownOpen && (
          <motion.div
            className={isCareer ? styles.dropdownCareer : styles.dropdown}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onKeyDown={handleDropdownKeyDown}
          >
            <div className={isCareer ? styles.searchHeaderCareer : styles.searchHeader}>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Search size={14} color="#62748A" style={{ position: 'absolute', left: '10px' }} />
                <input
                  ref={searchInputRef}
                  type="text"
                  className={isCareer ? styles.searchInputCareer : styles.searchInput}
                  placeholder="Search countries..."
                  aria-label="Search countries"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                />
              </div>
            </div>

            <div ref={listRef} id={`${id}-country-list`} role="listbox" aria-label="Countries" className={isCareer ? styles.dropdownListCareer : styles.dropdownList}>
              {filteredCountries.length > 0 ? (
                filteredCountries.map((c) => {
                  return (
                    <button key={c.code}
                      type="button"
                      data-country={c.code}
                      className={isCareer ? styles.countryOptionCareer : styles.countryOption}
                      onClick={() => handleCountrySelect(c)}
                      role="option"
                      aria-selected={country === c.code}
                    >
                      <FlagIcon code={c.code} visible={visibleFlags.has(c.code)} />
                      <span className={isCareer ? styles.countryNameCareer : styles.countryName}>{c.name}</span>
                      <span className={isCareer ? styles.countryDialCodeCareer : styles.countryDialCode}>{c.dialCode}</span>
                    </button>
                  );
                })
              ) : (
                <div role="status" className={isCareer ? styles.noResultsCareer : styles.noResults}>No countries found.</div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
