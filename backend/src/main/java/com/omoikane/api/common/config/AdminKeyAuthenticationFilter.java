package com.omoikane.api.common.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

/**
 * Authenticates requests targeting {@code /api/admin/**} via the {@code X-Admin-Key}
 * header at the Spring Security filter boundary before authorization checks run.
 */
public class AdminKeyAuthenticationFilter extends OncePerRequestFilter {

    private static final String ADMIN_HEADER = "X-Admin-Key";
    private final String adminSecretKey;

    public AdminKeyAuthenticationFilter(String adminSecretKey) {
        this.adminSecretKey = adminSecretKey != null ? adminSecretKey.trim() : "";
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain)
            throws ServletException, IOException {
        String path = RateLimitFilter.normalizePath(request.getRequestURI());
        if (path.startsWith("/api/admin/") && !"OPTIONS".equalsIgnoreCase(request.getMethod())) {
            String headerKey = request.getHeader(ADMIN_HEADER);
            if (AdminSecretValidator.isValid(adminSecretKey, headerKey)) {
                var auth = new UsernamePasswordAuthenticationToken(
                        "admin",
                        null,
                        List.of(new SimpleGrantedAuthority("ROLE_ADMIN"))
                );
                SecurityContextHolder.getContext().setAuthentication(auth);
            }
        }
        filterChain.doFilter(request, response);
    }
}

