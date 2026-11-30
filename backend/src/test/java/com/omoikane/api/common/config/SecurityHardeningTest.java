package com.omoikane.api.common.config;

import com.omoikane.api.careers.CareerApplication;
import com.omoikane.api.careers.CareerApplicationRepository;
import com.omoikane.api.contact.ContactSubmission;
import com.omoikane.api.contact.ContactSubmissionRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Adversarial security test suite exercising auth boundaries, rate-limit bypasses,
 * IDOR/record access, SQL injection, field tampering, upload attacks, and response trimming.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@TestPropertySource(properties = {
        "app.admin.secret-key=super-strong-test-secret-99",
        "app.cors.allowed-origins=https://www.omoikaneinnovations.com"
})
class SecurityHardeningTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private RateLimitFilter rateLimitFilter;

    @Autowired
    private ContactSubmissionRepository contactRepository;

    @Autowired
    private CareerApplicationRepository careerRepository;

    @BeforeEach
    void setUp() {
        rateLimitFilter.reset();
        careerRepository.deleteAll();
        contactRepository.deleteAll();
    }

    @Test
    void unauthenticatedAndDefaultKeysBlockedAcrossAllAdminRoutes() throws Exception {
        String legacyDefaultKey = "omoikane-" + "admin-2026";
        for (String endpoint : new String[]{
                "/api/admin/contacts",
                "/api/admin/careers",
                "/api/admin/careers/1/resume",
                "/api/admin/email-jobs",
                "/api/admin/nonexistent-future-route"
        }) {
            mockMvc.perform(get(endpoint).with(r -> { r.setRemoteAddr("198.51.100.10"); return r; }))
                    .andExpect(status().isUnauthorized())
                    .andExpect(jsonPath("$.success").value(false));

            mockMvc.perform(get(endpoint)
                            .header("X-Admin-Key", legacyDefaultKey)
                            .with(r -> { r.setRemoteAddr("198.51.100.11"); return r; }))
                    .andExpect(status().isUnauthorized());
        }

        mockMvc.perform(delete("/api/admin/contacts/1")
                        .with(r -> { r.setRemoteAddr("198.51.100.12"); return r; }))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(post("/api/admin/email-jobs/1/retry")
                        .with(r -> { r.setRemoteAddr("198.51.100.13"); return r; }))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(post("/api/admin/auth/verify")
                        .header("X-Admin-Key", legacyDefaultKey)
                        .with(r -> { r.setRemoteAddr("198.51.100.14"); return r; }))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void unauthenticatedNonAllowlistedAndActuatorInternalsDenied() throws Exception {
        mockMvc.perform(get("/actuator/env")).andExpect(status().isForbidden());
        mockMvc.perform(get("/api/internal/dump")).andExpect(status().isForbidden());
    }

    @Test
    void securityHeadersAndUntrustedCorsAreEnforced() throws Exception {
        mockMvc.perform(get("/actuator/health"))
                .andExpect(status().isOk())
                .andExpect(header().string("X-Content-Type-Options", "nosniff"))
                .andExpect(header().string("X-Frame-Options", "DENY"))
                .andExpect(header().string("Referrer-Policy", "no-referrer"))
                .andExpect(header().string("Content-Security-Policy", containsString("default-src 'none'")));

        mockMvc.perform(options("/api/admin/contacts")
                        .header("Origin", "https://evil-attacker.example")
                        .header("Access-Control-Request-Method", "GET"))
                .andExpect(status().isForbidden());
    }

    @Test
    void rateLimiterCannotBeBypassedWithMatrixParamsOrTrailingSlashes() throws Exception {
        String body = "{\"email\":\"invalid\"}";
        // Spring Security StrictHttpFirewall blocks matrix params and double slashes at the outer boundary.
        mockMvc.perform(post("/api/contact;bypass=1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body)
                        .with(r -> { r.setRemoteAddr("198.51.100.19"); return r; }))
                .andExpect(status().isBadRequest());

        // Trailing-slash variations still resolve to the canonical Contact and Admin-Auth rate buckets.
        for (int i = 0; i < 5; i++) {
            mockMvc.perform(post(i % 2 == 0 ? "/api/contact/" : "/api/contact")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(body)
                            .with(r -> { r.setRemoteAddr("198.51.100.20"); return r; }))
                    .andExpect(i % 2 == 0 ? status().isForbidden() : status().isBadRequest());
        }
        mockMvc.perform(post("/api/contact")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body)
                        .with(r -> { r.setRemoteAddr("198.51.100.20"); return r; }))
                .andExpect(status().isTooManyRequests());

        for (int i = 0; i < 5; i++) {
            mockMvc.perform(post(i % 2 == 0 ? "/api/admin/auth/verify/" : "/api/admin/auth/verify")
                            .header("X-Admin-Key", "wrong-guess")
                            .with(r -> { r.setRemoteAddr("198.51.100.21"); return r; }))
                    .andExpect(status().isUnauthorized());
        }
        mockMvc.perform(post("/api/admin/auth/verify")
                        .header("X-Admin-Key", "wrong-guess")
                        .with(r -> { r.setRemoteAddr("198.51.100.21"); return r; }))
                .andExpect(status().isTooManyRequests());
    }

    @Test
    void sqlInjectionAndControlCharactersBlockedSafely() throws Exception {
        // Seed legitimate contact first
        String legitimate = "{\"name\":\"Valid User\",\"email\":\"valid@example.com\",\"message\":\"Normal enquiry\"}";
        mockMvc.perform(post("/api/contact")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(legitimate)
                        .with(r -> { r.setRemoteAddr("198.51.100.30"); return r; }))
                .andExpect(status().isCreated());

        // Attempt SQLi in email & unsubscribe token
        String sqliPayload = "{\"name\":\"Bob\",\"email\":\"' OR '1'='1\",\"message\":\"test\"}";
        mockMvc.perform(post("/api/contact")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(sqliPayload)
                        .with(r -> { r.setRemoteAddr("198.51.100.31"); return r; }))
                .andExpect(status().isBadRequest());

        mockMvc.perform(delete("/api/subscriptions/' OR '1'='1")
                        .with(r -> { r.setRemoteAddr("198.51.100.32"); return r; }))
                .andExpect(status().isNotFound());

        // Attempt CRLF email header injection in Name
        String crlfPayload = "{\"name\":\"Mallory\\r\\nBcc: leak@evil.com\",\"email\":\"mallory@example.com\",\"message\":\"Hi\"}";
        mockMvc.perform(post("/api/contact")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(crlfPayload)
                        .with(r -> { r.setRemoteAddr("198.51.100.33"); return r; }))
                .andExpect(status().isBadRequest());

        assertEquals(1, contactRepository.count());
    }

    @Test
    void fieldTamperingIgnoredAndAdminResponsesTrimmed() throws Exception {
        // Attempt mass assignment on /api/contact and /api/careers/apply
        String tamperedContact = "{\"id\":999,\"emailSent\":true,\"clientIp\":\"1.2.3.4\",\"name\":\"Tamper Test\",\"email\":\"tamper@example.com\",\"message\":\"Enquiry\"}";
        mockMvc.perform(post("/api/contact")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(tamperedContact)
                        .with(r -> { r.setRemoteAddr("198.51.100.40"); return r; }))
                .andExpect(status().isCreated());

        ContactSubmission saved = contactRepository.findAll().getFirst();
        assertFalse(saved.isEmailSent());

        String responseJson = mockMvc.perform(get("/api/admin/contacts")
                        .header("X-Admin-Key", "super-strong-test-secret-99")
                        .with(r -> { r.setRemoteAddr("198.51.100.41"); return r; }))
                .andExpect(status().isOk())
                .andExpect(content().string(not(containsString("clientIp"))))
                .andExpect(content().string(not(containsString("emailSent"))))
                .andReturn().getResponse().getContentAsString();
        assertFalse(responseJson.contains("198.51.100.40"));

        // Non-positive and malformed IDs fail cleanly without 500
        mockMvc.perform(get("/api/admin/careers/0/resume")
                        .header("X-Admin-Key", "super-strong-test-secret-99")
                        .with(r -> { r.setRemoteAddr("198.51.100.41"); return r; }))
                .andExpect(status().isBadRequest());

        mockMvc.perform(get("/api/admin/careers/not-numeric/resume")
                        .header("X-Admin-Key", "super-strong-test-secret-99")
                        .with(r -> { r.setRemoteAddr("198.51.100.41"); return r; }))
                .andExpect(status().isBadRequest());
    }

    @Test
    void maliciousFileUploadsAreRejected() throws Exception {
        // 1. Disguised PE executable with .pdf extension
        MockMultipartFile disguisedExe = new MockMultipartFile(
                "resume", "cv.pdf", "application/pdf", "MZ\u0090\u0000not-a-pdf".getBytes(StandardCharsets.UTF_8));
        mockMvc.perform(multipart("/api/careers/apply")
                        .file(disguisedExe)
                        .param("name", "Attacker")
                        .param("email", "attacker1@example.com")
                        .param("department", "software")
                        .param("role", "web-dev")
                        .param("message", "Test")
                        .with(r -> { r.setRemoteAddr("198.51.100.50"); return r; }))
                .andExpect(status().isBadRequest());

        // 2. Null-byte extension bypass
        MockMultipartFile nullByteName = new MockMultipartFile(
                "resume", "evil.exe\0.pdf", "application/pdf", "%PDF-1.4\n".getBytes(StandardCharsets.UTF_8));
        mockMvc.perform(multipart("/api/careers/apply")
                        .file(nullByteName)
                        .param("name", "Attacker")
                        .param("email", "attacker2@example.com")
                        .param("department", "software")
                        .param("role", "web-dev")
                        .param("message", "Test")
                        .with(r -> { r.setRemoteAddr("198.51.100.51"); return r; }))
                .andExpect(status().isBadRequest());

        // 3. Macro-enabled DOCX disguise (contains word/vbaProject.bin)
        ByteArrayOutputStream macroDocx = new ByteArrayOutputStream();
        try (ZipOutputStream zip = new ZipOutputStream(macroDocx)) {
            for (String entry : new String[]{"[Content_Types].xml", "word/document.xml", "word/vbaProject.bin"}) {
                zip.putNextEntry(new ZipEntry(entry));
                zip.write("stub".getBytes(StandardCharsets.UTF_8));
                zip.closeEntry();
            }
        }
        MockMultipartFile macroFile = new MockMultipartFile(
                "resume", "cv.docx",
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                macroDocx.toByteArray());
        mockMvc.perform(multipart("/api/careers/apply")
                        .file(macroFile)
                        .param("name", "Attacker")
                        .param("email", "attacker3@example.com")
                        .param("department", "software")
                        .param("role", "web-dev")
                        .param("message", "Test")
                        .with(r -> { r.setRemoteAddr("198.51.100.52"); return r; }))
                .andExpect(status().isBadRequest());

        // 4. Zip slip entry inside DOCX
        ByteArrayOutputStream zipSlipDocx = new ByteArrayOutputStream();
        try (ZipOutputStream zip = new ZipOutputStream(zipSlipDocx)) {
            for (String entry : new String[]{"[Content_Types].xml", "word/document.xml", "../evil.sh"}) {
                zip.putNextEntry(new ZipEntry(entry));
                zip.write("stub".getBytes(StandardCharsets.UTF_8));
                zip.closeEntry();
            }
        }
        MockMultipartFile zipSlipFile = new MockMultipartFile(
                "resume", "slip.docx",
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                zipSlipDocx.toByteArray());
        mockMvc.perform(multipart("/api/careers/apply")
                        .file(zipSlipFile)
                        .param("name", "Attacker")
                        .param("email", "attacker4@example.com")
                        .param("department", "software")
                        .param("role", "web-dev")
                        .param("message", "Test")
                        .with(r -> { r.setRemoteAddr("198.51.100.53"); return r; }))
                .andExpect(status().isBadRequest());

        assertEquals(0, careerRepository.count());
    }

    @Test
    void careerTamperingIgnoredAndServerEnforcesRoleAndStatus() throws Exception {
        MockMultipartFile validPdf = new MockMultipartFile(
                "resume", "../folder/My\u202EResume?.pdf", "application/pdf", "%PDF-1.4\n".getBytes(StandardCharsets.UTF_8));

        mockMvc.perform(multipart("/api/careers/apply")
                        .file(validPdf)
                        .param("name", "Legit Candidate")
                        .param("email", "candidate@example.com")
                        .param("department", "software")
                        .param("role", "web-dev")
                        .param("roleTitle", "Chief Executive Officer")
                        .param("status", "APPROVED")
                        .param("message", "Genuine cover letter")
                        .with(r -> { r.setRemoteAddr("198.51.100.60"); return r; }))
                .andExpect(status().isCreated());

        CareerApplication saved = careerRepository.findAll().getFirst();
        assertEquals("PENDING", saved.getStatus());
        assertEquals("Web Developer", saved.getRoleTitle());
        assertFalse(saved.getResumeFilename().contains(".."));
        assertFalse(saved.getResumeFilename().contains("\u202E"));
    }
}

