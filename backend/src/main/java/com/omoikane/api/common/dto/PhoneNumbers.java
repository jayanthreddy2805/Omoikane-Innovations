package com.omoikane.api.common.dto;

public final class PhoneNumbers {
    private PhoneNumbers() {}

    public static String normalize(String value) {
        if (value == null || value.isBlank()) return "";
        return value.trim().replaceAll("[\\s().-]+", "");
    }

    public static void validateOptional(String value) {
        String number = normalize(value);
        if (number.isEmpty()) return;
        if (!number.matches("\\+?[1-9][0-9]{6,14}")) {
            throw new IllegalArgumentException("Enter a valid phone number.");
        }
    }
}
