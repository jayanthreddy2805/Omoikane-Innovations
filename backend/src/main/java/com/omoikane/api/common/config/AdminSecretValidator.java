package com.omoikane.api.common.config;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.Set;

/**
 * Shared constant-time validation for management secret keys.
 */
public final class AdminSecretValidator {

    private static final int MAX_KEY_LENGTH = 512;
    private static final Set<String> DISALLOWED_DEFAULT_KEY_HASHES = Set.of(
            "3cef7d73598d89ff44e0fd5a4767432c50b8d7cb3c06cb385cfa94c8008a7254"
    );

    private AdminSecretValidator() {}

    /**
     * Validates an incoming admin key using constant-length SHA-256 digest comparison
     * to prevent timing leaks on key bytes or length, while blocking empty or legacy defaults.
     */
    public static boolean isValid(String configuredSecret, String providedKey) {
        String configured = configuredSecret != null ? configuredSecret.trim() : "";
        String candidate = providedKey != null ? providedKey.trim() : "";
        if (configured.isEmpty() || candidate.isEmpty() || candidate.length() > MAX_KEY_LENGTH) {
            return false;
        }
        for (int i = 0; i < candidate.length(); i++) {
            char ch = candidate.charAt(i);
            if (ch < 0x20 || ch == 0x7F) {
                return false;
            }
        }
        byte[] configuredDigest = sha256(configured);
        byte[] candidateDigest = sha256(candidate);
        HexFormat hex = HexFormat.of();
        if (DISALLOWED_DEFAULT_KEY_HASHES.contains(hex.formatHex(configuredDigest))
                || DISALLOWED_DEFAULT_KEY_HASHES.contains(hex.formatHex(candidateDigest))) {
            return false;
        }
        return MessageDigest.isEqual(configuredDigest, candidateDigest);
    }

    private static byte[] sha256(String value) {
        try {
            return MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8));
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException("SHA-256 algorithm unavailable", exception);
        }
    }
}

