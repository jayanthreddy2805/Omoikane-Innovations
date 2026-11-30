package com.omoikane.api.contact;

import java.time.OffsetDateTime;

/**
 * Trimmed admin response projection for contact enquiries, omitting internal
 * operational metadata such as raw client IP addresses and outbox delivery flags.
 */
public class ContactSubmissionSummary {

    private Long id;
    private String name;
    private String email;
    private String company;
    private String phone;
    private String message;
    private OffsetDateTime createdAt;

    public ContactSubmissionSummary() {}

    public static ContactSubmissionSummary fromEntity(ContactSubmission submission) {
        ContactSubmissionSummary dto = new ContactSubmissionSummary();
        dto.setId(submission.getId());
        dto.setName(submission.getName());
        dto.setEmail(submission.getEmail());
        dto.setCompany(submission.getCompany());
        dto.setPhone(submission.getPhone());
        dto.setMessage(submission.getMessage());
        dto.setCreatedAt(submission.getCreatedAt());
        return dto;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getCompany() { return company; }
    public void setCompany(String company) { this.company = company; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public OffsetDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(OffsetDateTime createdAt) { this.createdAt = createdAt; }
}

