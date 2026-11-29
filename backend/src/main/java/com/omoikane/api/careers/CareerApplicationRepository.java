package com.omoikane.api.careers;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CareerApplicationRepository extends JpaRepository<CareerApplication, Long> {
    @Query(value = """
        select id, name, email, phone, department, role_id as "roleId", role_title as "roleTitle",
               message, resume_filename as "resumeFilename", resume_content_type as "resumeContentType",
               octet_length(resume_data) as "resumeSize", status, created_at as "createdAt"
          from career_applications order by created_at desc, id desc
        """, nativeQuery = true)
    List<CareerApplicationListItem> findApplicationSummaries();

    @Query(value = """
        select id, name, email, phone, department, role_id as "roleId", role_title as "roleTitle",
               message, resume_filename as "resumeFilename", resume_content_type as "resumeContentType",
               octet_length(resume_data) as "resumeSize", status, created_at as "createdAt"
          from career_applications order by created_at desc, id desc
        """,
        countQuery = "select count(*) from career_applications",
        nativeQuery = true)
    List<CareerApplicationListItem> findApplicationSummaries(Pageable pageable);

    @Query(value = """
        select id, name, email, department, role_id as "roleId", role_title as "roleTitle",
               resume_filename as "resumeFilename"
          from career_applications where id = :id
        """, nativeQuery = true)
    Optional<CareerApplicationMetadataItem> findConfirmationMetadataById(@Param("id") Long id);
}
