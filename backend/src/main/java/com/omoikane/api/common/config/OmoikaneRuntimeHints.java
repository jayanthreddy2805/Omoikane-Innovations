package com.omoikane.api.common.config;

import com.omoikane.api.careers.CareerApplication;
import com.omoikane.api.careers.CareerApplicationListItem;
import com.omoikane.api.careers.CareerApplicationMetadataItem;
import com.omoikane.api.careers.CareerApplicationRequest;
import com.omoikane.api.careers.CareerApplicationSummary;
import com.omoikane.api.common.dto.ApiResponse;
import com.omoikane.api.contact.ContactRequest;
import com.omoikane.api.contact.ContactSubmission;
import com.omoikane.api.contact.ContactSubmissionSummary;
import com.omoikane.api.email.EmailDeliveryJob;
import com.omoikane.api.subscription.EmailSubscriber;
import com.omoikane.api.subscription.SubscriptionRequest;
import org.springframework.aop.SpringProxy;
import org.springframework.aot.hint.MemberCategory;
import org.springframework.aot.hint.RuntimeHints;
import org.springframework.aot.hint.RuntimeHintsRegistrar;
import org.springframework.aot.hint.TypeReference;
import org.springframework.core.DecoratingProxy;
import org.springframework.data.projection.TargetAware;

/**
 * Registers reflection, proxy, and classpath resource hints required by GraalVM
 * Native Image builds beyond Spring Boot's default AOT inference.
 */
public class OmoikaneRuntimeHints implements RuntimeHintsRegistrar {

    private static final MemberCategory[] FULL_REFLECTION = {
            MemberCategory.INVOKE_PUBLIC_CONSTRUCTORS,
            MemberCategory.INVOKE_DECLARED_CONSTRUCTORS,
            MemberCategory.INVOKE_PUBLIC_METHODS,
            MemberCategory.INVOKE_DECLARED_METHODS,
            MemberCategory.DECLARED_FIELDS
    };

    @Override
    public void registerHints(RuntimeHints hints, ClassLoader classLoader) {
        // Domain models, DTOs, and projections accessed via Jackson, JPA, or Spring Data.
        for (Class<?> type : new Class<?>[]{
                ApiResponse.class,
                ContactRequest.class,
                ContactSubmission.class,
                ContactSubmissionSummary.class,
                CareerApplicationRequest.class,
                CareerApplication.class,
                CareerApplicationSummary.class,
                CareerApplicationListItem.class,
                CareerApplicationMetadataItem.class,
                SubscriptionRequest.class,
                EmailSubscriber.class,
                EmailSubscriber.Status.class,
                EmailDeliveryJob.class
        }) {
            hints.reflection().registerType(type, FULL_REFLECTION);
        }

        hints.proxies().registerJdkProxy(
                CareerApplicationListItem.class,
                TargetAware.class,
                SpringProxy.class,
                DecoratingProxy.class
        );
        hints.proxies().registerJdkProxy(
                CareerApplicationMetadataItem.class,
                TargetAware.class,
                SpringProxy.class,
                DecoratingProxy.class
        );

        // PostgreSQL JDBC driver and TLS classes instantiated by name when sslmode=verify-full is active.
        for (String pgClass : new String[]{
                "org.postgresql.Driver",
                "org.postgresql.ssl.DefaultJavaSSLFactory",
                "org.postgresql.ssl.PGjdbcHostnameVerifier",
                "org.postgresql.ssl.WrappedFactory"
        }) {
            hints.reflection().registerType(TypeReference.of(pgClass), FULL_REFLECTION);
        }

        // Caffeine dynamically selects internal package-private cache and node factory classes at runtime.
        for (String caffeineClass : new String[]{
                "com.github.benmanes.caffeine.cache.SSMSA",
                "com.github.benmanes.caffeine.cache.SSMS",
                "com.github.benmanes.caffeine.cache.SS",
                "com.github.benmanes.caffeine.cache.PSAMS",
                "com.github.benmanes.caffeine.cache.PSA",
                "com.github.benmanes.caffeine.cache.PS"
        }) {
            hints.reflection().registerType(TypeReference.of(caffeineClass), FULL_REFLECTION);
        }

        hints.resources().registerPattern("db/migration/*.sql");
        hints.resources().registerPattern("db/migration/*");
        hints.resources().registerPattern("static/images/*");
    }
}

