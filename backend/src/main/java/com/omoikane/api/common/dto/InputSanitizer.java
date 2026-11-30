package com.omoikane.api.common.dto;

import java.util.regex.Pattern;

/**
 * Shared validation and sanitization helpers for untrusted request text and upload metadata.
 */
public final class InputSanitizer {

    private static final Pattern STRICT_EMAIL_PATTERN =
            Pattern.compile("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$");

    private InputSanitizer() {}

    /**
     * Rejects NUL bytes, line breaks, and ASCII control characters in single-line fields.
     */
    public static void rejectSingleLineControlChars(String value, String fieldName) {
        if (value == null) return;
        for (int i = 0; i < value.length(); i++) {
            char ch = value.charAt(i);
            if (ch < 0x20 || ch == 0x7F) {
                throw new IllegalArgumentException(fieldName + " contains unsupported control characters.");
            }
        }
    }

    /**
     * Rejects NUL bytes and non-whitespace ASCII control characters in multi-line text fields.
     */
    public static void rejectUnsafeControlChars(String value, String fieldName) {
        if (value == null) return;
        for (int i = 0; i < value.length(); i++) {
            char ch = value.charAt(i);
            boolean allowedWhitespace = (ch == '\n' || ch == '\r' || ch == '\t');
            if (!allowedWhitespace && (ch < 0x20 || ch == 0x7F)) {
                throw new IllegalArgumentException(fieldName + " contains unsupported control characters.");
            }
        }
    }

    public static String normalizeAndValidateEmail(String rawEmail) {
        if (rawEmail == null || rawEmail.trim().isEmpty()) {
            throw new IllegalArgumentException("Email is required");
        }
        String trimmed = rawEmail.trim();
        rejectSingleLineControlChars(trimmed, "Email");
        if (!STRICT_EMAIL_PATTERN.matcher(trimmed).matches() || trimmed.contains("..")) {
            throw new IllegalArgumentException("Invalid email format");
        }
        return trimmed.toLowerCase(java.util.Locale.ROOT);
    }

    /**
     * Strips path segments, control characters, and Unicode bidi overrides from uploaded filenames.
     */
    public static String sanitizeFilename(String rawFilename, String expectedExtension) {
        if (rawFilename == null) {
            return "resume." + expectedExtension;
        }
        if (rawFilename.indexOf('\0') >= 0) {
            throw new IllegalArgumentException("Invalid resume filename.");
        }
        String base = rawFilename.replace('\\', '/');
        int slash = base.lastIndexOf('/');
        if (slash >= 0) {
            base = base.substring(slash + 1);
        }
        // Remove ASCII control characters and Unicode bidi override chars (e.g. RTLO U+202E).
        base = base.replaceAll("[\\p{Cc}\\u202A-\\u202E\\u2066-\\u2069]", "");
        base = base.replaceAll("[^A-Za-z0-9._ -]", "_").replaceAll("\\.{2,}", ".").trim();
        if (base.isEmpty() || ".".equals(base)) {
            return "resume." + expectedExtension;
        }
        return base.length() > 200 ? base.substring(0, 200) : base;
    }
}

