package com.engiunity.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.domain.AuditorAware;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.Optional;

/**
 * JpaAuditingConfig
 *
 * Configures JPA Auditing to automatically populate @LastModifiedBy
 * and @LastModifiedDate fields.
 * It integrates with Spring Security to retrieve the current user's ID for
 * auditing purposes.
 */
@Configuration
@EnableJpaAuditing(auditorAwareRef = "auditorProvider")
public class JpaAuditingConfig {

    @Bean
    public AuditorAware<String> auditorProvider() {
        return new SpringSecurityAuditorAware();
    }

    /**
     * SpringSecurityAuditorAware
     *
     * Implementation of AuditorAware that uses Spring Security's SecurityContext
     * to fetch the currently authenticated user's ID.
     */
    public static class SpringSecurityAuditorAware implements AuditorAware<String> {
        @Override
        public Optional<String> getCurrentAuditor() {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

            if (authentication == null ||
                    !authentication.isAuthenticated() ||
                    authentication instanceof AnonymousAuthenticationToken) {
                return Optional.empty();
            }

            Object principal = authentication.getPrincipal();
            if (principal instanceof Long) {
                return Optional.of(String.valueOf(principal));
            }
            if (principal instanceof com.engiunity.modules.auth.CustomUserDetails userDetails) {
                return Optional.of(String.valueOf(userDetails.getId()));
            }
            // Fallback if principal is not Long (e.g. standard UserDetails)
            return Optional.empty();
        }
    }
}
