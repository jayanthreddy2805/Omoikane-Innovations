package com.omoikane.api.careers;

/**
 * Metadata-only projection used when composing candidate confirmation emails
 * so the database does not transfer multi-megabyte bytea resumes unnecessarily.
 */
public interface CareerApplicationMetadataItem {
    Long getId();
    String getName();
    String getEmail();
    String getDepartment();
    String getRoleId();
    String getRoleTitle();
    String getResumeFilename();
}

