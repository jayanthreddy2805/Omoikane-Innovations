package com.omoikane.api.careers;

import com.omoikane.api.common.dto.InputSanitizer;
import com.omoikane.api.common.dto.PhoneNumbers;
import com.omoikane.api.email.EmailOutbox;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.*;
import java.util.regex.Pattern;

@Service
public class CareerApplicationService {

    private static final Logger log = LoggerFactory.getLogger(CareerApplicationService.class);

    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$");

    private static final Map<String, String> OTHER_ROLE_DEPTS = Map.of(
            "other-software", "software",
            "other-mechanical", "mechanical",
            "other-electronics", "electronics",
            "other-electrical", "electronics"
    );

    // Allowed departments and roles matching frontend ApplyForm.jsx & /careers/*
    private static final Map<String, Map<String, String>> VALID_ROLES_BY_DEPT = new HashMap<>();

    static {
        Map<String, String> software = new HashMap<>();
        software.put("web-dev", "Web Developer");
        software.put("python-dev", "Python Developer");
        software.put("ai-dev", "AI Developer");
        software.put("firmware-eng", "Embedded Firmware");
        software.put("other", "Other");
        VALID_ROLES_BY_DEPT.put("software", software);

        Map<String, String> mechanical = new HashMap<>();
        mechanical.put("mech-design", "3D & 2D Mechanical Design Engineer");
        mechanical.put("mech-assembly", "Mechanical Assembly & Integration Engineer");
        mechanical.put("struct-therm", "Structural & Thermal Analysis Engineer");
        mechanical.put("prod-eng", "Enclosure & Product Design Engineer");
        mechanical.put("other", "Other");
        VALID_ROLES_BY_DEPT.put("mechanical", mechanical);

        Map<String, String> electronics = new HashMap<>();
        electronics.put("hardware-eng", "Hardware Design Engineer");
        electronics.put("pcb-eng", "PCB Design Engineer");
        electronics.put("rf-eng", "RF System Designer");
        electronics.put("test-eng", "Test Engineer");
        electronics.put("prod-eng-elec", "Product Engineer");
        electronics.put("other", "Other");
        VALID_ROLES_BY_DEPT.put("electronics", electronics);
    }

    private final CareerApplicationRepository repository;
    private final EmailOutbox emailOutbox;

    @Autowired
    public CareerApplicationService(CareerApplicationRepository repository, EmailOutbox emailOutbox) {
        this.repository = repository;
        this.emailOutbox = emailOutbox;
    }

    public CareerApplicationService(CareerApplicationRepository repository) {
        this(repository, null);
    }

    @Transactional
    public CareerApplication processApplication(CareerApplicationRequest request) throws IOException {
        NormalizedRoleSelection selection = validateAndNormalizeRequest(request);
        if (request.getWebsite() != null && !request.getWebsite().isBlank()) {
            throw new IllegalArgumentException("Invalid submission.");
        }

        MultipartFile file = request.getResume();
        byte[] resumeBytes = validateAndReadResume(file);

        String roleTitle = resolveRoleTitle(selection.department(), selection.roleId());

        CareerApplication application = new CareerApplication();
        application.setName(request.getName().trim());
        application.setEmail(request.getEmail().trim().toLowerCase(Locale.ROOT));
        String trimmedPhone = request.getPhone() != null ? request.getPhone().trim() : "";
        application.setPhone(trimmedPhone.isEmpty() ? null : trimmedPhone);
        application.setDepartment(selection.department());
        application.setRoleId(selection.roleId());
        application.setRoleTitle(roleTitle);
        application.setMessage(request.getMessage().trim());

        String originalFilename = file.getOriginalFilename();
        String ext = originalFilename.substring(originalFilename.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT);
        application.setResumeFilename(InputSanitizer.sanitizeFilename(originalFilename, ext));
        application.setResumeContentType(switch (ext) {
            case "pdf" -> "application/pdf";
            case "docx" -> "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
            default -> "application/msword";
        });
        application.setResumeData(resumeBytes);
        application.setStatus("PENDING");

        CareerApplication saved = repository.save(application);
        log.info("Career application saved successfully [id={}, roleId={}]", saved.getId(), saved.getRoleId());

        if (emailOutbox != null) emailOutbox.enqueueCareer(saved.getId());

        return saved;
    }

    private record NormalizedRoleSelection(String department, String roleId) {}

    private NormalizedRoleSelection validateAndNormalizeRequest(CareerApplicationRequest request) {
        if (request == null) {
            throw new IllegalArgumentException("Invalid application request.");
        }
        PhoneNumbers.validateOptional(request.getPhone());
        if ((request.getName() != null && request.getName().length() > 255)
                || (request.getEmail() != null && request.getEmail().length() > 255)
                || (request.getPhone() != null && request.getPhone().length() > 50)
                || (request.getMessage() != null && request.getMessage().length() > 5000)
                || (request.getRoleTitle() != null && request.getRoleTitle().length() > 255)) {
            throw new IllegalArgumentException("Submission exceeds field length limits.");
        }
        InputSanitizer.rejectSingleLineControlChars(request.getName(), "Name");
        InputSanitizer.rejectSingleLineControlChars(request.getEmail(), "Email");
        InputSanitizer.rejectSingleLineControlChars(request.getPhone(), "Phone");
        InputSanitizer.rejectSingleLineControlChars(request.getDepartment(), "Department");
        InputSanitizer.rejectSingleLineControlChars(request.getRole(), "Role");
        InputSanitizer.rejectUnsafeControlChars(request.getMessage(), "Message");

        if (request.getName() == null || request.getName().trim().isEmpty()) {
            throw new IllegalArgumentException("Name is required");
        }
        if (request.getEmail() == null || request.getEmail().trim().isEmpty()) {
            throw new IllegalArgumentException("Email is required");
        }
        if (!EMAIL_PATTERN.matcher(request.getEmail().trim()).matches() || request.getEmail().contains("..")) {
            throw new IllegalArgumentException("Invalid email format");
        }
        if (request.getMessage() == null || request.getMessage().trim().isEmpty()) {
            throw new IllegalArgumentException("Cover letter / message is required");
        }

        String rawRole = request.getRole() != null ? request.getRole().trim().toLowerCase(Locale.ROOT) : "";
        if (rawRole.isEmpty()) {
            throw new IllegalArgumentException("Role is required");
        }

        String dept = normalizeDepartment(request.getDepartment());
        String roleId = rawRole;
        if (OTHER_ROLE_DEPTS.containsKey(rawRole)) {
            String impliedDept = OTHER_ROLE_DEPTS.get(rawRole);
            if (!dept.isEmpty() && !dept.equals(impliedDept)) {
                throw new IllegalArgumentException("Invalid role for department.");
            }
            dept = impliedDept;
            roleId = "other";
        }

        if (!dept.isEmpty()) {
            if (!VALID_ROLES_BY_DEPT.containsKey(dept)) {
                throw new IllegalArgumentException("Invalid department.");
            }
            if (!VALID_ROLES_BY_DEPT.get(dept).containsKey(roleId)) {
                throw new IllegalArgumentException("Invalid role for department.");
            }
            return new NormalizedRoleSelection(dept, roleId);
        }

        String resolvedDept = findDepartmentForRole(roleId);
        if (resolvedDept == null) {
            throw new IllegalArgumentException("Invalid role.");
        }
        return new NormalizedRoleSelection(resolvedDept, roleId);
    }

    static String normalizeDepartment(String rawDepartment) {
        if (rawDepartment == null) return "";
        String dept = rawDepartment.trim().toLowerCase(Locale.ROOT);
        return "electrical".equals(dept) ? "electronics" : dept;
    }

    private String findDepartmentForRole(String roleId) {
        for (Map.Entry<String, Map<String, String>> entry : VALID_ROLES_BY_DEPT.entrySet()) {
            if (entry.getValue().containsKey(roleId)) {
                return entry.getKey();
            }
        }
        return null;
    }

    private String resolveRoleTitle(String dept, String roleId) {
        if (dept != null && VALID_ROLES_BY_DEPT.containsKey(dept)) {
            return VALID_ROLES_BY_DEPT.get(dept).get(roleId);
        }
        return roleId;
    }

    private byte[] validateAndReadResume(MultipartFile file) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Resume file is required");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException("File exceeds maximum size of 5 MB.");
        }

        String filename = file.getOriginalFilename();
        int dotIndex = filename != null ? filename.lastIndexOf('.') : -1;
        if (filename == null || filename.indexOf('\0') >= 0 || filename.length() > 255 || dotIndex <= 0) {
            throw new IllegalArgumentException("Resume must have a valid file extension (.pdf, .doc, .docx)");
        }

        String ext = filename.substring(dotIndex + 1).toLowerCase(Locale.ROOT);
        if (!Arrays.asList("pdf", "doc", "docx").contains(ext)) {
            throw new IllegalArgumentException("Please upload a valid PDF or Word document (.pdf, .doc, .docx)");
        }

        byte[] header = new byte[8];
        try (var is = file.getInputStream()) {
            if (is.read(header) < 4) {
                throw new IllegalArgumentException("File is empty or corrupted");
            }
        }
        validateMagicHeader(ext, header);

        byte[] bytes = file.getBytes();
        if (bytes.length < 4) {
            throw new IllegalArgumentException("File is empty or corrupted");
        }

        if ("docx".equals(ext)) {
            boolean contentTypes = false, document = false;
            long expanded = 0;
            int entries = 0;
            try (var zip = new java.util.zip.ZipInputStream(new ByteArrayInputStream(bytes))) {
                java.util.zip.ZipEntry entry;
                byte[] buffer = new byte[8192];
                while ((entry = zip.getNextEntry()) != null) {
                    if (++entries > 1000) throw new IllegalArgumentException("Invalid DOCX archive.");
                    String entryName = entry.getName();
                    if (entryName.contains("..") || entryName.startsWith("/") || entryName.startsWith("\\")) {
                        throw new IllegalArgumentException("Invalid DOCX archive.");
                    }
                    if ("word/vbaProject.bin".equalsIgnoreCase(entryName)) {
                        throw new IllegalArgumentException("Macro-enabled DOCX files are not permitted.");
                    }
                    contentTypes |= "[Content_Types].xml".equals(entryName);
                    document |= "word/document.xml".equals(entryName);
                    int read;
                    while ((read = zip.read(buffer)) != -1) {
                        expanded += read;
                        if (expanded > 20 * 1024 * 1024) throw new IllegalArgumentException("DOCX archive is too large.");
                    }
                }
            } catch (java.util.zip.ZipException exception) {
                throw new IllegalArgumentException("Invalid DOCX archive.");
            }
            if (!contentTypes || !document) throw new IllegalArgumentException("Invalid DOCX document.");
        }
        return bytes;
    }

    private void validateMagicHeader(String ext, byte[] header) {
        if ("pdf".equals(ext)) {
            if (!(header[0] == 0x25 && header[1] == 0x50 && header[2] == 0x44 && header[3] == 0x46)) {
                throw new IllegalArgumentException("Invalid PDF file content");
            }
        } else if ("docx".equals(ext)) {
            if (!(header[0] == 0x50 && header[1] == 0x4B && header[2] == 0x03 && header[3] == 0x04)) {
                throw new IllegalArgumentException("Invalid DOCX file content");
            }
        } else if ("doc".equals(ext)) {
            if (!(header[0] == (byte) 0xD0 && header[1] == (byte) 0xCF && header[2] == 0x11 && header[3] == (byte) 0xE0)) {
                throw new IllegalArgumentException("Invalid DOC file content");
            }
        }
    }
}
