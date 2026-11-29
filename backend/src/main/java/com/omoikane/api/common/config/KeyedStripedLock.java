package com.omoikane.api.common.config;

import java.util.Locale;

/**
 * Fixed-size striped monitor locks keyed by normalized identifier (e.g. email)
 * to serialize concurrent duplicate-check transactions without unbounded heap growth.
 */
public final class KeyedStripedLock {
    private static final int STRIPE_COUNT = 256;
    private final Object[] stripes = new Object[STRIPE_COUNT];

    public KeyedStripedLock() {
        for (int i = 0; i < STRIPE_COUNT; i++) {
            stripes[i] = new Object();
        }
    }

    public Object lockFor(String rawKey) {
        String normalized = rawKey == null ? "" : rawKey.trim().toLowerCase(Locale.ROOT);
        int index = (normalized.hashCode() & Integer.MAX_VALUE) % STRIPE_COUNT;
        return stripes[index];
    }
}

