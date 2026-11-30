package com.omoikane.api.admin;

import com.omoikane.api.careers.CareerApplicationSummary;
import com.omoikane.api.careers.CareerApplication;
import com.omoikane.api.common.config.AdminSecretValidator;
import com.omoikane.api.common.dto.InputSanitizer;
import com.omoikane.api.contact.ContactSubmissionRepository;
import com.omoikane.api.contact.ContactSubmissionSummary;
import com.omoikane.api.careers.CareerApplicationRepository;
import com.omoikane.api.email.EmailDeliveryJob;
import com.omoikane.api.email.EmailDeliveryJobRepository;
import com.omoikane.api.email.EmailOutbox;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Secured management endpoints for administrators and managers
 * to review contact form enquiries, job applications, download resumes,
 * and inspect or retry outbox email delivery jobs.
 */
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private static final Logger log = LoggerFactory.getLogger(AdminController.class);
    private static final int DEFAULT_PAGE_SIZE = 50;
    private static final int MAX_PAGE_SIZE = 200;

    private final ContactSubmissionRepository contactRepository;
    private final CareerApplicationRepository careerRepository;
    private final EmailDeliveryJobRepository emailJobRepository;
    private final EmailOutbox emailOutbox;
    private final String adminSecretKey;

    @Autowired
    public AdminController(
            ContactSubmissionRepository contactRepository,
            CareerApplicationRepository careerRepository,
            EmailDeliveryJobRepository emailJobRepository,
            EmailOutbox emailOutbox,
            @Value("${app.admin.secret-key:}") String adminSecretKey) {
        this.contactRepository = contactRepository;
        this.careerRepository = careerRepository;
        this.emailJobRepository = emailJobRepository;
        this.emailOutbox = emailOutbox;
        this.adminSecretKey = adminSecretKey != null ? adminSecretKey.trim() : "";
    }

    public AdminController(
            ContactSubmissionRepository contactRepository,
            CareerApplicationRepository careerRepository,
            String adminSecretKey) {
        this(contactRepository, careerRepository, null, null, adminSecretKey);
    }

    private void authenticate(String headerKey) {
        if (!AdminSecretValidator.isValid(adminSecretKey, headerKey)) {
            log.warn("Unauthorized attempt to access admin endpoint");
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid admin credentials");
        }
    }

    private static void requirePositiveId(Long id) {
        if (id == null || id <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid record ID");
        }
    }

    @PostMapping("/auth/verify")
    public ResponseEntity<Map<String, Object>> verifyKey(
            @RequestHeader(value = "X-Admin-Key", required = false) String headerKey,
            @RequestBody(required = false) Map<String, String> body) {
        String key = headerKey;
        if (key == null && body != null) {
            key = body.get("key");
        }
        authenticate(key);
        return ResponseEntity.ok(Map.of("valid", true, "message", "Admin authentication successful"));
    }

    // ── Contacts ──

    @GetMapping("/contacts")
    public ResponseEntity<List<ContactSubmissionSummary>> getContacts(
            @RequestHeader(value = "X-Admin-Key", required = false) String headerKey,
            @RequestParam(value = "page", required = false) Integer page,
            @RequestParam(value = "size", required = false) Integer size) {
        authenticate(headerKey);
        Pageable pageable = PageRequest.of(
                Math.max(0, page != null ? page : 0),
                Math.clamp(size != null ? size : DEFAULT_PAGE_SIZE, 1, MAX_PAGE_SIZE)
        );
        List<ContactSubmissionSummary> summaries = contactRepository.findAllByOrderByCreatedAtDesc(pageable)
                .stream()
                .map(ContactSubmissionSummary::fromEntity)
                .collect(Collectors.toList());
        return ResponseEntity.ok(summaries);
    }

    @DeleteMapping("/contacts/{id}")
    @Transactional
    public ResponseEntity<Map<String, Object>> deleteContact(
            @PathVariable Long id,
            @RequestHeader(value = "X-Admin-Key", required = false) String headerKey) {
        authenticate(headerKey);
        requirePositiveId(id);
        if (!contactRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Submission not found");
        }
        if (emailJobRepository != null) {
            emailJobRepository.deleteByKindPrefixAndSubmissionId("CONTACT_%", id);
        }
        contactRepository.deleteById(id);
        log.info("Contact submission [id={}] deleted by admin", id);
        return ResponseEntity.ok(Map.of("success", true, "message", "Submission deleted"));
    }

    // ── Careers ──

    @GetMapping("/careers")
    public ResponseEntity<List<CareerApplicationSummary>> getCareers(
            @RequestHeader(value = "X-Admin-Key", required = false) String headerKey,
            @RequestParam(value = "page", required = false) Integer page,
            @RequestParam(value = "size", required = false) Integer size) {
        authenticate(headerKey);
        Pageable pageable = PageRequest.of(
                Math.max(0, page != null ? page : 0),
                Math.clamp(size != null ? size : DEFAULT_PAGE_SIZE, 1, MAX_PAGE_SIZE)
        );
        var rows = careerRepository.findApplicationSummaries(pageable);
        List<CareerApplicationSummary> summaries = rows.stream()
                .map(CareerApplicationSummary::fromProjection)
                .collect(Collectors.toList());
        return ResponseEntity.ok(summaries);
    }

    @GetMapping("/careers/{id}/resume")
    public ResponseEntity<byte[]> downloadResume(
            @PathVariable Long id,
            @RequestHeader(value = "X-Admin-Key", required = false) String headerKey) {
        authenticate(headerKey);
        requirePositiveId(id);

        CareerApplication application = careerRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Application not found"));

        if (application.getResumeData() == null || application.getResumeData().length == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Resume not attached");
        }

        MediaType mediaType;
        try {
            mediaType = MediaType.parseMediaType(application.getResumeContentType());
        } catch (Exception e) {
            mediaType = MediaType.APPLICATION_OCTET_STREAM;
        }

        String rawName = application.getResumeFilename() != null
                ? application.getResumeFilename().replace('\\', '/').replaceAll(".*/", "").replaceAll("[\\r\\n]", "")
                : "resume.pdf";
        String fallbackExt = MediaType.APPLICATION_PDF.equals(mediaType) ? "pdf" : "doc";
        String filename = rawName.isBlank() ? InputSanitizer.sanitizeFilename(null, fallbackExt) : rawName;

        return ResponseEntity.ok()
                .contentType(mediaType)
                .header(HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.attachment().filename(filename).build().toString())
                .header(HttpHeaders.CACHE_CONTROL, "private, no-store, max-age=0")
                .header("X-Content-Type-Options", "nosniff")
                .body(application.getResumeData());
    }

    @DeleteMapping("/careers/{id}")
    @Transactional
    public ResponseEntity<Map<String, Object>> deleteCareer(
            @PathVariable Long id,
            @RequestHeader(value = "X-Admin-Key", required = false) String headerKey) {
        authenticate(headerKey);
        requirePositiveId(id);
        if (!careerRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Application not found");
        }
        if (emailJobRepository != null) {
            emailJobRepository.deleteByKindPrefixAndSubmissionId("CAREER_%", id);
        }
        careerRepository.deleteById(id);
        log.info("Career application [id={}] deleted by admin", id);
        return ResponseEntity.ok(Map.of("success", true, "message", "Application deleted"));
    }

    // ── Outbox Email Jobs ──

    @GetMapping("/email-jobs")
    public ResponseEntity<List<Map<String, Object>>> getPendingOrFailedEmailJobs(
            @RequestHeader(value = "X-Admin-Key", required = false) String headerKey) {
        authenticate(headerKey);
        if (emailJobRepository == null) {
            return ResponseEntity.ok(List.of());
        }
        List<EmailDeliveryJob> jobs = emailJobRepository.findTop50ByStatusInOrderByCreatedAtDescIdDesc(
                List.of("FAILED", "PENDING", "PROCESSING"));
        List<Map<String, Object>> result = jobs.stream()
                .map(job -> Map.<String, Object>of(
                        "id", job.getId(),
                        "kind", job.getKind(),
                        "submissionId", job.getSubmissionId(),
                        "status", job.getStatus(),
                        "attempts", job.getAttempts(),
                        "nextAttemptAt", job.getNextAttemptAt().toString()))
                .collect(Collectors.toList());
        return ResponseEntity.ok(result);
    }

    @PostMapping("/email-jobs/{id}/retry")
    public ResponseEntity<Map<String, Object>> retryFailedEmailJob(
            @PathVariable Long id,
            @RequestHeader(value = "X-Admin-Key", required = false) String headerKey) {
        authenticate(headerKey);
        requirePositiveId(id);
        if (emailOutbox == null || !emailOutbox.retryFailedJob(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Failed email job not found");
        }
        return ResponseEntity.ok(Map.of("success", true, "message", "Email delivery job queued for retry"));
    }
}
